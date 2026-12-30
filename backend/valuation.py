"""Perkiraan nilai eksposur dan barter. Semua tarif di berkas ini ASUMSI untuk simulasi.
Paket dianggap adil bila dukungan UMKM paling banyak 1,5 kali nilai promosi yang diterimanya.
Ganti dengan harga survei tim sebelum dipakai sebagai dasar kesepakatan nyata."""
import re

FAIR_PERCENT = 150
CASH_STEP = 5000

# Bagian peserta yang terpapar (persen) dan nilai satu kontak dalam rupiah.
EXPOSURE = {
    "stan": (25, 2000), "mc": (80, 300), "logo": (60, 200), "sosial": (100, 150),
    "distribusi": (50, 500), "presentasi": (70, 600), "banner": (60, 200),
}

# Rincian barter tiap profil contoh: nama barang, jumlah, harga satuan.
BARTER = {
    "umkm-01": [("Cup kopi", 20, 10000), ("Voucher diskon kopi", 50, 5000)],
    "umkm-02": [("Spanduk", 3, 60000), ("Sertifikat", 100, 2500)],
    "umkm-03": [("Box nasi ayam", 40, 15000)],
    "umkm-04": [("Voucher cuci 3 kg", 30, 18000)],
    "umkm-05": [("Jam ruang rapat", 10, 30000)],
    "umkm-06": [("Kaos panitia", 15, 50000)],
    "umkm-07": [("Cup es teh", 100, 3000)],
    "umkm-08": [("Jam dokumentasi foto", 8, 50000), ("Video highlight", 1, 100000)],
    "umkm-09": [("Kotak snack", 80, 7000)],
    "umkm-10": [("Voucher potong rambut", 25, 20000)],
    "umkm-11": [("Voucher servis ringan", 20, 35000)],
    "umkm-12": [("Voucher kacamata", 10, 50000)],
    "umkm-13": [("Paket pulpen dan buku", 100, 5000)],
    "umkm-14": [("Paket salad dan jus", 35, 20000)],
    "umkm-15": [("HT per hari", 4, 25000), ("Proyektor per hari", 2, 100000)],
}


def exposure(people, facilities):
    """Rupiah per promosi: peserta x jangkauan x nilai kontak."""
    return {f: people * EXPOSURE[f][0] * EXPOSURE[f][1] // 100 for f in EXPOSURE if f in facilities}


def limit(cap, needs, facilities):
    """Kebijakan simulasi: 70% batas tunai untuk promosi wajib, +15% per promosi tambahan."""
    share = min(100, 70 + 15 * len(set(facilities) - set(needs)))
    return cap * share // 100 // CASH_STEP * CASH_STEP


def wanted(goal, partner_id):
    """Jumlah tiap barang yang diminta. Barang yang tidak disebut diabaikan bila ada yang disebut."""
    text = goal.lower()
    said = set(re.findall(r"[a-z]+", text))
    generic = {"per", "hari", "jam", "paket", "box", "cup", "kotak", "dan", "kg"}
    stock = BARTER.get(partner_id, [])
    names = [set(re.findall(r"[a-z]+", item.lower())) - generic for item, _, _ in stock]
    hits = [bool(n & said) for n in names]
    if not said & {"voucher", "voucer", "hadiah", "doorprize"}:
        goods_hit = [h and "voucher" not in n for h, n in zip(hits, names)]
        hits = goods_hit if any(goods_hit) else hits
    result = []
    for (item, qty, _), name, hit in zip(stock, names, hits):
        if any(hits) and not hit:
            result.append(0)
            continue
        # "40 kotak nasi" membatasi jumlah. Satuan waktu tidak dibaca karena angkanya bisa berarti unit.
        found = None if "per hari" in item or item.startswith("Jam") else next(
            (m for w in sorted(name) if (m := re.search(r"(\d+)\s+(?:[a-z]+\s+){0,2}" + w, text))), None)
        result.append(min(qty, int(found[1])) if found else qty)
    return result


def barter_value(partner_id, goods):
    return sum(q * unit for q, (_, _, unit) in zip(goods, BARTER.get(partner_id, [])))


def ceiling(people, facilities):
    return sum(exposure(people, facilities).values()) * FAIR_PERCENT // 100


def fair_terms(people, partner_id, facilities, ask, cash_limit):
    """Penawaran terbesar yang masih adil. Barang didahulukan. Tunai hanya bila barang tidak melebihi promosi."""
    left, goods = ceiling(people, facilities), []
    for want, (_, _, unit) in zip(ask, BARTER.get(partner_id, [])):
        goods.append(min(want, left // unit))
        left -= goods[-1] * unit
    room = left if barter_value(partner_id, goods) <= sum(exposure(people, facilities).values()) else 0
    return goods, min(cash_limit, room) // CASH_STEP * CASH_STEP


def barter_text(partner_id, goods, ask=None):
    parts = []
    for i, (q, (item, _, _)) in enumerate(zip(goods, BARTER.get(partner_id, []))):
        short = ask and q < ask[i]
        if q or short:
            parts.append(f"{q} {item}" + (f" (dari {ask[i]})" if short else ""))
    return ", ".join(parts) or "Tanpa barang"


def valuate(people, offer):
    """Membandingkan yang diterima UMKM (eksposur) dengan yang diberikannya (tunai + barter)."""
    gain = exposure(people, offer["needs"])
    stock = BARTER.get(offer["id"], [])
    amounts = offer.get("goods") or [qty for _, qty, _ in stock]  # Draf lama belum menyimpan jumlah.
    goods = [{"item": item, "qty": q, "unit": unit, "amount": q * unit, "max": top}
             for q, (item, top, unit) in zip(amounts, stock)]
    barter = sum(g["amount"] for g in goods)
    support = offer["cash"] + barter
    return {"exposure": gain, "exposure_total": sum(gain.values()), "goods": goods,
            "barter_total": barter, "support_total": support, "ceiling": ceiling(people, offer["needs"]),
            "ratio": round(100 * sum(gain.values()) / support) if support else 0}


def with_terms(brief, offer, facilities, goods, cash):
    """Salinan penawaran dengan jumlah barang dan tunai baru. Semua angka turunan dihitung ulang di sini."""
    result = {**offer, "needs": facilities, "goods": goods, "cash": cash,
              "per_person": round(cash / brief["people"]), "gap": brief["target"] - cash,
              "barter": barter_text(offer["id"], goods, offer.get("ask"))}
    result["value"] = valuate(brief["people"], result)
    return result
