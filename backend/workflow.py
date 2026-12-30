"""Server-side workflow. No model or browser supplies the acting role or published terms."""
import hmac
import json
import os
import sqlite3
from contextlib import contextmanager
from pathlib import Path
from typing import Literal
from uuid import UUID

from fastapi import APIRouter, Depends, Header, HTTPException, Response
from pydantic import BaseModel, ConfigDict, Field, HttpUrl

if __package__:
    from .agent import Brief, EVIDENCE, trace
    from .negotiation import LABELS, describe, negotiate_deal
    from .packages import make_cases
    from .valuation import BARTER, ceiling, with_terms
else:
    from agent import Brief, EVIDENCE, trace
    from negotiation import LABELS, describe, negotiate_deal
    from packages import make_cases
    from valuation import BARTER, ceiling, with_terms


class Action(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    rev: int = Field(strict=True, ge=1)
    action: Literal["pilih", "setuju", "tolak", "revisi", "bukti", "validasi", "perbaiki"]
    partner_id: str | None = None
    cash: int | None = Field(default=None, strict=True, ge=0, le=500000)
    goods: list[int] | None = Field(default=None, max_length=5)
    note: str = Field(default="", max_length=240)
    index: int | None = Field(default=None, strict=True, ge=0)
    link: HttpUrl | None = None


def demo():
    return os.getenv("SOKONG_DEMO") == "1" and not os.getenv("VERCEL")


def who(authorization: str = Header(default="")):
    if not authorization.startswith("Bearer "):
        raise HTTPException(401, "Masukkan kode akses.")
    supplied = authorization[7:].encode()
    if demo():
        accounts = {"panitia": "demo-panitia", "mitra": "demo-mitra"}
    else:
        try:
            keys = json.loads(os.getenv("SOKONG_UMKM_KEYS", "{}"))
            if not isinstance(keys, dict) or not keys:
                raise ValueError()
            accounts = {"panitia": os.getenv("SOKONG_PANITIA_KEY", "")}
            accounts.update({"mitra:" + uid: secret for uid, secret in keys.items()})
            if any(not isinstance(k, str) or len(k) < 20 for k in accounts.values()):
                raise ValueError()
            if len(set(accounts.values())) != len(accounts):
                raise ValueError()
        except ValueError:
            raise HTTPException(503, "Kode akses panitia dan UMKM belum dikonfigurasi.")
    for identity, key in accounts.items():
        if hmac.compare_digest(key.encode(), supplied):
            return identity
    raise HTTPException(401, "Kode akses tidak dikenal.")


def check_access(case, user):
    if not case or (user != "panitia" and (
        not case["offer"] or user not in ("mitra", "mitra:" + case["offer"]["id"])
    )):
        raise HTTPException(404, "Draf tidak ditemukan.")


def view(case, user):
    check_access(case, user)
    if user == "panitia":
        return case
    return {**case, "group": None, "options": [], "blocked": [],
            "log": [item for item in case["log"] if item["action"] in
                    ("runding", "pilih", "setuju", "revisi", "tolak", "terbit", "bukti", "validasi", "perbaiki", "selesai")]}


@contextmanager
def database():
    url = None if demo() else os.getenv("DATABASE_URL")
    if url:
        import psycopg
        db = psycopg.connect(url, connect_timeout=5, prepare_threshold=None)
    else:
        if os.getenv("VERCEL"):
            raise HTTPException(503, "Atur DATABASE_URL PostgreSQL untuk penyimpanan permanen.")
        filename = "sokong-demo.sqlite3" if demo() else "sokong.sqlite3"
        path = os.getenv("SOKONG_DB") or Path(__file__).with_name(filename)
        db = sqlite3.connect(path, timeout=5)
    try:
        def execute(sql, args=()):
            return db.execute(sql.replace("?", "%s") if url else sql, args)
        execute("""CREATE TABLE IF NOT EXISTS sokong_cases (
            id TEXT PRIMARY KEY, rev INTEGER NOT NULL, partner TEXT,
            data TEXT NOT NULL, changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )""")
        yield execute
        db.commit()
    finally:
        db.close()


def load(sql, uid):
    row = sql("SELECT data FROM sokong_cases WHERE id=?", (str(uid),)).fetchone()
    return json.loads(row[0]) if row else None


def require(ok, message, status=409):
    if not ok:
        raise HTTPException(status, message)


def find_option(case, cmd, user):
    check_access(case, user)
    require(case["rev"] == cmd.rev, "Draf telah berubah. Muat ulang sebelum melanjutkan.")
    require(user == "panitia" and case["status"] == "pilihan", "Pilih dari hasil pencarian.")
    pick = next((p for p in case["options"] if p["id"] == cmd.partner_id), None)
    require(pick, "Mitra belum diperiksa.", 422)
    return pick


def apply_action(case, cmd, user, talk=None):
    check_access(case, user)
    require(case["rev"] == cmd.rev, "Draf telah berubah. Muat ulang sebelum melanjutkan.")
    action = cmd.action
    role = user.split(":")[0]
    offer = case["offer"]
    if action == "pilih":
        pick = find_option(case, cmd, user)
        case["talk"] = talk
        end = talk["turns"][-1]
        if talk["agreed"]:
            extras = [LABELS[f] for f in end["facilities"] if f not in pick["needs"]]
            case.update(version=1, status="menunggu", offer={
                **with_terms(case["brief"], pick, end["facilities"], end["goods"], end["cash"]),
                "return_for": pick["return_for"] + (", ditambah " + ", ".join(extras) if extras else "")})
            trace(case, "runding", f"Agen panitia dan agen {pick['name']} sepakat {end['terms']} "
                  f"setelah {len(talk['turns'])} giliran.")
            trace(case, action, f"Draf v1 untuk {pick['name']} menunggu persetujuan kedua pihak.")
        else:
            who_left = "panitia" if end["by"] == "panitia" else pick["name"]
            trace(case, "runding", f"Belum ada titik temu dengan {pick['name']}. Agen {who_left} mundur.")
    elif action in ("validasi", "perbaiki"):
        require(role == "mitra", "Hanya mitra yang meninjau bukti.", 403)
        require(case["status"] == "terbit", "Kesepakatan belum terbit.")
        require(cmd.index is not None and cmd.index < len(case["evidence"]), "Bukti tidak ditemukan.", 422)
        item = case["evidence"][cmd.index]
        require(item["link"] and item.get("state", "dikirim") == "dikirim", "Bukti belum siap ditinjau.")
        if action == "perbaiki":
            require(cmd.note, "Tulis alasan perbaikan.", 422)
            item.update(state="perbaiki", note=cmd.note)
            trace(case, action, f'Mitra meminta perbaikan {item["label"]}. {cmd.note}')
        else:
            item.update(state="diterima", note="")
            trace(case, action, f'Mitra menerima {item["label"]}.')
            if all(e.get("state") == "diterima" for e in case["evidence"]):
                case["status"] = "selesai"
                trace(case, "selesai", "Semua bukti diterima mitra. Kerja sama selesai.")
    elif action == "bukti":
        require(role == "panitia", "Hanya panitia yang mengirim bukti.", 403)
        require(case["status"] == "terbit", "Draf belum disetujui kedua pihak.")
        require(cmd.link and cmd.link.scheme == "https" and cmd.index is not None
                and cmd.index < len(case["evidence"]), "Pilih kewajiban dan tautan HTTPS.", 422)
        item = case["evidence"][cmd.index]
        require(item.get("state") != "diterima", "Bukti telah disetujui.")
        item.update(link=str(cmd.link), state="dikirim", note="")
        trace(case, action, f"Panitia menyimpan tautan untuk {item['label']}.")
    else:
        require(case["status"] == "menunggu", "Draf sudah ditutup atau belum dipilih.")
        version = case["version"]
        if action == "tolak":
            require(cmd.note, "Isi alasan penolakan.", 422)
            case.update(status="ditolak", approvals=[])
            trace(case, action, f"{role.capitalize()} menolak v{version}: {cmd.note}")
        elif action == "revisi":
            require(cmd.cash is not None and cmd.cash <= min(offer["cap"], case["brief"]["target"]),
                    "Jumlah melewati batas tunai.", 422)
            stock = [qty for _, qty, _ in BARTER.get(offer["id"], [])]
            before = offer.get("goods") or stock
            stock = offer.get("ask") or stock
            goods = before if cmd.goods is None else cmd.goods
            require(len(goods) == len(stock) and all(0 <= q <= top for q, top in zip(goods, stock)),
                    "Jumlah barang melewati kebutuhan atau stok mitra.", 422)
            require(cmd.note and (cmd.cash, goods) != (offer["cash"], before), "Ubah nilai dan tulis alasan.", 422)
            require(cmd.cash or any(goods), "Isi barang atau tunai.", 422)
            revised = with_terms(case["brief"], offer, offer["needs"], goods, cmd.cash)
            require(revised["value"]["support_total"] <= ceiling(case["brief"]["people"], offer["needs"]),
                    "Dukungan UMKM melewati 1,5 kali nilai promosi. Kurangi barang atau tunai.", 422)
            value = revised["value"]
            require(not cmd.cash or value["barter_total"] <= value["exposure_total"],
                    "Nilai barang melebihi promosi. Atur tunai ke nol atau kurangi barang.", 422)
            amounts = f"{describe(offer, before, offer['cash'])} menjadi {describe(offer, goods, cmd.cash)}"
            case.update(offer=revised, approvals=[], version=version + 1)
            trace(case, action, f"{role.capitalize()} mengusulkan v{version+1}, "
                  f"{amounts}. Persetujuan diulang. {cmd.note}")
        elif action == "setuju":
            require(role not in case["approvals"], "Peran ini sudah menyetujui versi tersebut.")
            case["approvals"].append(role)
            trace(case, action, f"{role.capitalize()} menyetujui draf v{version}.")
            if set(case["approvals"]) == {"panitia", "mitra"}:
                case["status"] = "terbit"
                case["evidence"] = [{"label": EVIDENCE[n], "link": None} for n in offer["needs"]]
                trace(case, "terbit", f"Draf v{version} disetujui kedua pihak. Daftar bukti dibuat.")
    case["rev"] += 1


def router_for(catalog):
    router = APIRouter(prefix="/api/agen")

    @router.get("/status")
    def info():
        return {"demo": demo(), "ai": bool(os.getenv("GEMINI_API_KEY")),
                "database": "postgres" if os.getenv("DATABASE_URL") and not demo() else
                ("belum diatur" if os.getenv("VERCEL") else "sqlite")}

    @router.get("/kasus")
    def history(response: Response, user=Depends(who)):
        response.headers["Cache-Control"] = "no-store"
        where, args = "", ()
        if user == "mitra":
            where = " WHERE partner IS NOT NULL"
        elif user != "panitia":
            where, args = " WHERE partner=?", (user.split(":", 1)[1],)
        with database() as sql:
            rows = sql("SELECT data FROM sokong_cases" + where +
                       " ORDER BY changed_at DESC, id DESC LIMIT 50", args).fetchall()
        return {"role": user.split(":")[0], "items": [view(json.loads(row[0]), user) for row in rows]}

    @router.post("/kasus")
    def create(brief: Brief, user=Depends(who)):
        require(user == "panitia", "Hanya panitia dapat membuat pencarian.", 403)
        uid = str(brief.request_id)
        with database() as sql:
            case = load(sql, uid)
        if not case:
            # Don't hold an open database connection while waiting for the model.
            available = catalog
            if not demo():
                enabled = json.loads(os.environ["SOKONG_UMKM_KEYS"])
                available = [p for p in catalog if p["id"] in enabled]
                require(available, "Belum ada kode mitra yang cocok dengan katalog.", 503)
            proposed = make_cases(brief, available)
            with database() as sql:
                for item in proposed:
                    sql("INSERT INTO sokong_cases(id,rev,data) VALUES (?,1,?) ON CONFLICT(id) DO NOTHING",
                        (item["id"], json.dumps(item)))
                case = load(sql, uid)
        # Paket pertama memakai ID permintaan. Teks kebutuhan lengkap disimpan di group.
        original = {**case["brief"], "goal": case.get("group", case["brief"])["goal"]}
        original.setdefault("radius_m", None)
        original.setdefault("excluded", [])
        require(original == brief.model_dump(mode="json"), "ID pencarian sudah digunakan.")
        return case

    @router.post("/kasus/{uid}")
    def act(uid: UUID, cmd: Action, user=Depends(who)):
        talk = None
        if cmd.action == "pilih":
            # Negosiasi memanggil model, jadi dijalankan tanpa menahan koneksi database.
            with database() as sql:
                case = load(sql, uid)
            talk = negotiate_deal(Brief(**case["brief"]) if case else None, find_option(case, cmd, user))
        with database() as sql:
            case = load(sql, uid)
            apply_action(case, cmd, user, talk)
            # Compare-and-swap prevents double publication from stale tabs.
            changed = sql("""UPDATE sokong_cases SET data=?,rev=?,partner=?,changed_at=CURRENT_TIMESTAMP
                             WHERE id=? AND rev=?""",
                          (json.dumps(case), case["rev"], case["offer"] and case["offer"]["id"], str(uid), cmd.rev))
            require(changed.rowcount == 1, "Sudah ada perubahan. Muat ulang draf.")
        return view(case, user)

    return router
