"""Integration tests. No network, production credentials or real data are needed."""
import json
import os
import tempfile
import unittest
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from unittest.mock import MagicMock, patch
from uuid import uuid4

from fastapi.testclient import TestClient
from main import app, DATA_UMKM
from agent import Brief, generate, make_case
from negotiation import negotiate_deal
from packages import check_split, split_rules
from valuation import BARTER, ceiling, exposure, fair_terms, limit, wanted

ADMIN = "a" * 28
KEYS = {p["id"]: p["id"] + "b" * 24 for p in DATA_UMKM}


def auth(key):
    return {"Authorization": "Bearer " + key}


def brief(**overrides):
    return {"request_id": str(uuid4()), "goal": "Butuh konsumsi untuk seminar",
            "event": "Festival Kampus", "people": 200, "target": 350000, "location": "Malang",
            "audience": "mahasiswa seminar", "facilities": ["stan", "mc", "logo", "sosial", "distribusi"],
            **overrides}


class Flow(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        env = patch.dict(os.environ, {"SOKONG_DB": str(Path(temp.name)/"test.sqlite3"),
            "SOKONG_PANITIA_KEY": ADMIN, "SOKONG_UMKM_KEYS": json.dumps(KEYS),
            "GEMINI_API_KEY": "", "SOKONG_DEMO": "0", "DATABASE_URL": "", "VERCEL": ""})
        env.start()
        self.addCleanup(env.stop)
        self.client = TestClient(app)
        self.addCleanup(self.client.close)
        self.url = "/api/agen/kasus"

    def create(self, **kw):
        r = self.client.post(self.url, json=brief(**kw), headers=auth(ADMIN))
        self.assertEqual(r.status_code, 200, r.text)
        return r.json()

    def act(self, case, action, key=ADMIN, status=200, **kw):
        r = self.client.post(self.url + "/" + case["id"], headers=auth(key),
                             json={"rev": case["rev"], "action": action, **kw})
        self.assertEqual(r.status_code, status, r.text)
        return r.json()

    def choose(self):
        case = self.create(goal="20 gelas kopi", people=100)
        self.assertEqual(case["options"][0]["id"], "umkm-01")
        return self.act(case, "pilih", partner_id="umkm-01")

    def test_precise_quantities(self):
        self.assertEqual(wanted("10 cup kopi dan 5 voucher", "umkm-01"), [10, 5])
        self.assertEqual(wanted("20 cup kopi tanpa voucher", "umkm-01"), [20, 0])
        self.assertEqual(wanted("2 HT dan 1 proyektor", "umkm-15"), [2, 1])
        self.assertEqual(len(split_rules("40 kotak nasi, 20 gelas kopi")), 2)
        with self.assertRaises(ValueError):
            check_split("40 nasi, 2 spanduk", [{"name":"Nasi", "goal":"2 nasi"},
                        {"name":"Cetak", "goal":"40 spanduk"}])

    def test_short_product_and_radius(self):
        self.create(goal="40 nasi, HT")
        cases = self.client.get(self.url, headers=auth(ADMIN)).json()["items"]
        ht = next(c for c in cases if "HT" in c["brief"]["goal"])
        self.assertEqual(self.act(ht, "pilih", partner_id="umkm-15")["status"], "menunggu")
        self.assertFalse(self.create(goal="20 kopi", radius_m=150)["options"])
        self.assertTrue(self.create(goal="20 kopi", radius_m=200)["options"])

    def test_remaining_and_revision(self):
        case = self.create(goal="100 kotak nasi", people=200, facilities=["mc","distribusi","logo","sosial"])
        deal = self.act(case, "pilih", partner_id="umkm-03")
        self.assertEqual(deal["offer"]["demand"], [100])
        self.assertEqual(deal["offer"]["goods"], [15])
        self.act(deal, "revisi", goods=[12], cash=30000, note="Tes", status=422)
        self.assertFalse(self.create(goal="85 kotak nasi", excluded=["umkm-03"])["options"])
        case = self.create(goal="10 kopi tanpa voucher")
        deal = self.act(case, "pilih", partner_id="umkm-01")
        self.act(deal, "revisi", goods=[10,1], cash=0, note="Tes", status=422)

    def test_review_and_finish(self):
        key = KEYS["umkm-01"]
        c = self.act(self.act(self.choose(), "setuju"), "setuju", key)
        c = self.act(c, "bukti", index=0, link="https://example.org/1")
        self.act(c, "validasi", index=0, status=403)
        c = self.act(c, "perbaiki", key, index=0, note="Logo buram")
        self.act(c, "validasi", key, index=0, status=409)
        for i in range(len(c["evidence"])):
            c = self.act(c, "bukti", index=i, link="https://example.org/2")
            c = self.act(c, "validasi", key, index=i)
            self.act(c, "bukti", index=i, link="https://example.org/3", status=409)
        self.assertEqual(c["status"], "selesai")

    def test_all_partners_and_caps(self):
        available = ["stan","mc","logo","sosial","distribusi","presentasi","banner"]
        for p, query in zip(DATA_UMKM, "kopi spanduk ayam laundry coworking kaos teh dokumentasi roti rambut motor kacamata pulpen salad proyektor".split(), strict=True):
            plan = self.create(goal="Butuh " + query, facilities=available, target=500000)
            self.assertEqual(plan["options"][0]["id"], p["id"])
            self.assertLessEqual(plan["options"][0]["cash"], p["anggaran_tunai_maks"])
            value = plan["options"][0]["value"]
            self.assertLessEqual(value["support_total"], value["ceiling"])

    def test_provisioned_merchants_and_local_isolation(self):
        with patch.dict(os.environ, {"SOKONG_UMKM_KEYS": json.dumps({"umkm-01":KEYS["umkm-01"]})}):
            self.assertEqual(self.create(goal="40 kotak nasi")["status"], "kosong")
        with patch.dict(os.environ, {"SOKONG_DEMO":"1", "DATABASE_URL":"unused"}):
            c = self.client.post(self.url,json=brief(goal="kopi"),headers=auth("demo-panitia"))
            self.assertEqual(c.status_code,200)
            self.assertEqual(self.client.get("/api/agen/status").json()["database"],"sqlite")
        with patch.dict(os.environ, {"VERCEL":"1","SOKONG_DEMO":"1"}):
            self.assertEqual(self.client.get(self.url,headers=auth("demo-panitia")).status_code,401)
            self.assertEqual(self.client.get(self.url,headers=auth(ADMIN)).status_code,503)

    def test_no_stall_and_unknown_goal(self):
        case = self.create(goal="kopi", facilities=["mc"])
        self.assertEqual(case["status"], "kosong")
        self.assertIn("stan", case["blocked"][0]["missing"])
        self.assertEqual(self.create(goal="mikroskop")["options"], [])
        choices = self.create(facilities=["mc","distribusi"])
        self.assertEqual(choices["options"][0]["id"], "umkm-03")
        self.act(choices, "pilih", partner_id="umkm-01", status=422)

    def test_identity_and_validation(self):
        self.assertEqual(self.client.get(self.url).status_code, 401)
        self.assertEqual(self.client.post(self.url, json=brief(), headers=auth(KEYS["umkm-01"])).status_code,403)
        self.assertEqual(self.client.post(self.url, json=brief(people=0), headers=auth(ADMIN)).status_code,422)
        case = self.choose()
        self.act(case,"setuju",KEYS["umkm-02"],404)
        self.act(case,"setuju",role="mitra",status=422)
        self.assertFalse(self.client.get(self.url,headers=auth(KEYS["umkm-02"])).json()["items"])
        self.act(case,"revisi",cash=310000,note="Naik",status=422)
        self.act(case,"bukti",index=0,link="https://example.org",status=409)

    def test_publication_version_and_reload(self):
        key = KEYS["umkm-01"]
        first = self.choose()
        approved = self.act(first, "setuju")
        self.assertEqual(approved["status"], "menunggu")
        self.act(approved, "setuju", status=409)
        revision = self.act(approved, "revisi", key, cash=0, goods=[10, 0], note="Stok akhir")
        self.assertEqual(revision["approvals"], [])
        self.assertEqual(revision["version"], 2)
        self.act(approved, "setuju", key, status=409)
        one = self.act(revision, "setuju", key)
        self.assertEqual(one["status"], "menunggu")
        done = self.act(one, "setuju")
        self.assertEqual(done["status"], "terbit")
        self.assertEqual(done["offer"]["barter"], "10 Cup kopi (dari 20)")
        self.assertEqual(len(done["evidence"]), len(first["offer"]["needs"]))
        self.act(one, "setuju", status=409)
        self.act(done, "tolak", note="Terlambat",status=409)
        self.act(done, "bukti", index=0, link="http://example.org", status=422)
        self.act(done, "bukti", index=0, link="https://example.org/test")
        loaded = self.client.get(self.url,headers=auth(key)).json()["items"][0]
        self.assertEqual(loaded["evidence"][0]["link"], "https://example.org/test")
        self.assertEqual(len([t for t in loaded["log"] if t["action"] == "terbit"]), 1)

    def test_two_way_rules(self):
        case = self.choose()
        turns = case["talk"]["turns"]
        self.assertEqual([t["by"] for t in turns], ["panitia", "mitra", "panitia", "mitra", "panitia"])
        self.assertEqual(turns[-1]["action"], "terima")
        # Stan dan MC untuk 100 peserta bernilai Rp74.000, jadi mitra memberi paling banyak Rp111.000.
        self.assertEqual([t["goods"][0] for t in turns], [20, 11, 20, 18, 18])
        # 20 cup tidak terjangkau, sehingga semua promosi tambahan ditawarkan dan tunai tidak diminta.
        self.assertEqual({t["cash"] for t in turns}, {0})
        self.assertEqual(set(case["offer"]["needs"]), {"stan", "mc", "logo", "sosial", "distribusi"})
        self.assertIn("brosur", case["offer"]["return_for"])
        self.assertEqual(case["approvals"], [])

    def test_cash_only_when_fair(self):
        # Kasus dari dashboard: promosi Rp98.000 tidak boleh lagi dibalas Rp850.000.
        goods, cash = fair_terms(200, "umkm-03", ["mc", "distribusi"], [40], 175000)
        self.assertEqual((goods, cash), ([9], 0))
        # Dua spanduk bernilai di bawah promosinya, jadi sisa ruang boleh berupa tunai.
        self.assertEqual(fair_terms(500, "umkm-02", ["logo", "sosial"], [2, 0], 105000), ([2, 0], 80000))
        deal = self.act(self.create(goal="cetak 2 spanduk", people=500), "pilih", partner_id="umkm-02")
        self.assertEqual(deal["offer"]["goods"], [2, 0])
        self.assertGreater(deal["offer"]["cash"], 80000)

    def test_wanted(self):
        self.assertEqual(wanted("40 kotak nasi untuk konsumsi", "umkm-03"), [40])
        self.assertEqual(wanted("25 nasi", "umkm-03"), [25])
        self.assertEqual(wanted("900 nasi", "umkm-03"), [40])
        self.assertEqual(wanted("cetak 3 spanduk", "umkm-02"), [3, 0])
        self.assertEqual(wanted("cetak", "umkm-02"), [3, 100])
        self.assertEqual(wanted("20 gelas kopi", "umkm-01"), [20, 0])
        self.assertEqual(wanted("20 voucher hadiah", "umkm-04"), [20])
        self.assertEqual(wanted("konsumsi untuk 10 panitia", "umkm-03"), [40])

    def test_human_revision_stays_fair(self):
        case = self.choose()
        self.assertEqual(case["offer"]["value"]["ceiling"], 189000)
        self.act(case, "revisi", cash=0, goods=[19, 0], note="Naik", status=422)
        self.act(case, "revisi", cash=0, goods=[0, 0], note="Kosong", status=422)
        self.act(case, "revisi", cash=0, goods=[21, 0], note="Stok", status=422)
        self.act(case, "revisi", cash=0, goods=[18], note="Panjang", status=422)
        self.act(case, "revisi", cash=0, goods=[18, 0], note="Sama", status=422)
        swapped = self.act(case, "revisi", cash=100000, goods=[8, 0], note="Sebagian tunai")
        self.assertEqual(swapped["offer"]["value"]["support_total"], 180000)

    def test_valuation(self):
        self.assertEqual(exposure(500, ["mc", "distribusi"]), {"mc": 120000, "distribusi": 125000})
        self.assertEqual(set(BARTER), {p["id"] for p in DATA_UMKM})
        case = self.choose()
        value = case["offer"]["value"]
        self.assertEqual((value["barter_total"], value["support_total"]), (180000, 180000))
        self.assertEqual(set(value["exposure"]), set(case["offer"]["needs"]))
        revised = self.act(case, "revisi", cash=0, goods=[5, 0], note="Turun")
        self.assertEqual(revised["offer"]["value"]["support_total"], 50000)

    def test_split_rules(self):
        self.assertEqual(split_rules("40 kotak nasi untuk konsumsi panitia, cetak 2 spanduk dan 10 hadiah doorprize"),
            [("Konsumsi", "40 kotak nasi untuk konsumsi panitia"), ("Percetakan", "cetak 2 spanduk"),
             ("Hadiah", "10 hadiah doorprize")])
        for whole in ("Butuh konsumsi untuk 40 panitia. Utamakan nasi atau kudapan.", "meja dan kursi",
                      "nasi untuk panitia dan pembicara"):
            self.assertEqual([goal for _, goal in split_rules(whole)], [whole])
        self.assertEqual(len(split_rules("nasi, spanduk, doorprize, kaos dan foto")), 3)
        goal = "40 nasi dan 2 spanduk"
        good = [{"name": "Konsumsi", "goal": "40 nasi"}, {"name": "Cetak", "goal": "2 spanduk"}]
        self.assertEqual(len(check_split(goal, good)), 2)
        for bad in ([good[0]], [good[0], {"name": "Cetak", "goal": "3 spanduk"}],
                    good + [{"name": "Foto", "goal": "foto"}], [], None):
            with self.assertRaises(ValueError):
                check_split(goal, bad)

    def test_packages_are_independent(self):
        every = ["stan", "mc", "logo", "sosial", "distribusi"]
        payload = brief(goal="40 kotak nasi, cetak spanduk", facilities=every)
        for _ in range(2):  # Permintaan ulang tidak menggandakan paket.
            r = self.client.post(self.url, json=payload, headers=auth(ADMIN))
            self.assertEqual(r.status_code, 200, r.text)
        items = self.client.get(self.url, headers=auth(ADMIN)).json()["items"]
        packs = sorted(items, key=lambda c: c["group"]["index"])
        self.assertEqual([c["group"]["name"] for c in packs], ["Konsumsi", "Percetakan"])
        self.assertEqual(packs[0]["id"], payload["request_id"])
        ids = [o["id"] for c in packs for o in c["options"]]
        self.assertEqual(len(ids), len(set(ids)))
        food = self.act(packs[0], "pilih", partner_id="umkm-03")
        self.act(packs[1], "pilih", partner_id="umkm-02")
        self.act(food, "tolak", KEYS["umkm-03"], note="Stok habis")
        # Penolakan satu paket tidak mengubah paket lain, dan tiap mitra hanya melihat paketnya.
        seen = self.client.get(self.url, headers=auth(KEYS["umkm-02"])).json()["items"]
        self.assertEqual([(c["status"], c["offer"]["id"]) for c in seen], [("menunggu", "umkm-02")])

    def scripted(self, *moves):
        """Menjalankan negosiasi dengan jawaban model tiruan, lalu mengembalikan hasil dan isi permintaan."""
        from google.genai import types
        option = self.create(goal="20 gelas kopi", people=100)["options"][0]
        seen, answers = [], iter(moves)
        def respond(**kw):
            seen.append(json.loads(kw["contents"]))
            part = types.Part.from_function_call(name="respond", args={"message": "Halo", **next(answers)})
            return types.GenerateContentResponse(candidates=[
                types.Candidate(content=types.Content(role="model", parts=[part]))])
        with patch.dict(os.environ, {"GEMINI_API_KEY": "fake"}), patch("google.genai.Client") as mock:
            mock.return_value.models.generate_content.side_effect = respond
            return negotiate_deal(Brief(**brief(use_ai=True, people=100)), option), seen

    def test_two_way_gemini(self):
        def offer(cups, cash=0, facilities=("stan", "mc")):
            return {"action": "usul", "cash": cash, "jumlah_1": cups, "facilities": list(facilities)}
        talk, seen = self.scripted(offer(20), offer(15), offer(11), {"action": "terima"})  # 15 di atas batas.
        self.assertNotEqual(talk["mode"], "aturan")
        self.assertTrue(talk["agreed"])
        self.assertEqual(talk["turns"][-1]["goods"], [11, 0])
        self.assertIn("usulan_sebelumnya_ditolak_sistem", seen[2])
        self.assertNotIn("dukungan_terbesar", json.dumps(seen[0]))
        self.assertNotIn("target_tunai", json.dumps(seen[1]))
        talk, _ = self.scripted(offer(20), {"action": "mundur"})
        self.assertFalse(talk["agreed"])
        # Pembuka harus sesuai kebutuhan, dan tunai ditolak bila barang sudah melebihi nilai promosi.
        talk, _ = self.scripted(offer(5), offer(20), {"action": "mundur"})
        self.assertEqual(talk["turns"][0]["goods"], [20, 0])
        # Dua usulan tidak sah berturut-turut mengulang seluruh negosiasi dengan aturan.
        for bad in (offer(20, 350000), offer(20, facilities=("stan", "mc", "banner"))):
            talk, _ = self.scripted(bad, bad)
            self.assertEqual(talk["mode"], "aturan")

    def test_busy_server_retried_once(self):
        from google.genai.errors import ClientError, ServerError
        busy = ServerError(503, {"error": {"message": "sibuk"}})
        client = MagicMock()
        call = client.models.generate_content
        with patch("agent.time.sleep"):
            call.side_effect = [busy, "ok"]
            self.assertEqual(generate(client, float("inf"), model="x"), "ok")
            for error, stop_at, calls in ((busy, float("inf"), 2), (busy, 0, 1),
                                          (ClientError(400, {"error": {}}), float("inf"), 1)):
                call.reset_mock()
                call.side_effect = error
                with self.assertRaises(type(error)):
                    generate(client, stop_at, model="x")
                self.assertEqual(call.call_count, calls)

    def test_no_deal_keeps_options(self):
        case = self.create(goal="20 gelas kopi")
        failed = {"partner": "Kopi", "agreed": False, "mode": "aturan", "turns": [
            {"by": "mitra", "action": "mundur", "cash": None, "goods": [], "terms": "", "facilities": [], "message": "Maaf"}]}
        with patch("workflow.negotiate_deal", return_value=failed):
            stuck = self.act(case, "pilih", partner_id="umkm-01")
        self.assertEqual((stuck["status"], stuck["offer"]), ("pilihan", None))
        self.assertFalse(self.client.get(self.url, headers=auth(KEYS["umkm-01"])).json()["items"])
        self.assertEqual(self.act(stuck, "pilih", partner_id="umkm-01")["status"], "menunggu")

    def test_every_partner_stays_in_limits(self):
        every = ["stan", "mc", "logo", "sosial", "distribusi", "presentasi", "banner"]
        for p, query in zip(DATA_UMKM, "kopi spanduk ayam laundry coworking kaos teh dokumentasi roti rambut motor kacamata pulpen salad proyektor".split(), strict=True):
            case = self.create(goal="Butuh " + query, facilities=every, target=500000)
            offer = self.act(case, "pilih", partner_id=p["id"])["offer"]
            needs = case["options"][0]["needs"]
            self.assertLessEqual(offer["cash"], limit(p["anggaran_tunai_maks"], needs, offer["needs"]))
            self.assertLessEqual(offer["value"]["support_total"], ceiling(200, offer["needs"]))
            self.assertGreater(offer["value"]["support_total"], 0)

    def test_concurrent_approval(self):
        case = self.act(self.choose(),"setuju")
        def vote(_):
            return self.client.post(self.url+"/"+case["id"], headers=auth(KEYS["umkm-01"]),
                json={"action":"setuju", "rev":case["rev"]}).status_code
        with ThreadPoolExecutor(max_workers=2) as workers:
            self.assertEqual(sorted(workers.map(vote, range(2))), [200,409])

    def test_reject_and_idempotency(self):
        refuse = self.act(self.choose(), "tolak", KEYS["umkm-01"],note="Stok habis")
        self.act(refuse,"setuju",status=409)
        b = brief(use_ai=True)
        for _ in range(2):
            r = self.client.post(self.url,json=b,headers=auth(ADMIN)).json()
            self.assertEqual(r["mode"], "aturan")
            self.assertEqual(r["log"][0]["action"], "fallback")
        self.assertEqual(len(self.client.get(self.url,headers=auth(ADMIN)).json()["items"]),2)

    def test_gemini_tool_calls_offline(self):
        from google.genai import types
        inputs = brief(use_ai=True)
        answers = iter([("search_partners",{"keywords":"konsumsi"}),
            ("negotiate",{}),("negotiate",{}),("prepare_draft",{})])
        def respond(**kwargs):
            name, args = next(answers)
            if name == "negotiate":
                data = kwargs["contents"][-1].parts[0].function_response.response
                args["ids"] = [data["remaining"][0]["id"]]
                if data["offers"]:
                    self.assertEqual(len(kwargs["config"].tools[0].function_declarations), 2)
            if name == "prepare_draft":
                data = kwargs["contents"][-1].parts[0].function_response.response
                args["partner_id"] = data["offers"][-1]["id"]
            self.assertIn(name, [tool.name for tool in kwargs["config"].tools[0].function_declarations])
            part = types.Part.from_function_call(name=name, args=args)
            return types.GenerateContentResponse(candidates=[
                types.Candidate(content=types.Content(role="model", parts=[part]))])
        with patch.dict(os.environ,{"GEMINI_API_KEY":"fake"}), patch("google.genai.Client") as mock:
            mock.return_value.models.generate_content.side_effect = respond
            plan = make_case(Brief(**inputs),DATA_UMKM)
            self.assertNotEqual(plan["mode"],"aturan")
            self.assertEqual([t["action"] for t in plan["log"]],
                             ["search_partners", "negotiate", "negotiate", "prepare_draft"])
            mock.return_value.models.generate_content.side_effect = ValueError()
            plan = make_case(Brief(**inputs),DATA_UMKM)
            self.assertEqual(plan["mode"],"aturan")
            self.assertEqual(plan["log"][0]["action"], "fallback")


if __name__ == "__main__":
    unittest.main()
