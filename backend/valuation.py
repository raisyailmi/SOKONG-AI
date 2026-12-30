"""Perkiraan nilai eksposur dan barter. Semua tarif di berkas ini ASUMSI untuk simulasi.
Ganti dengan harga survei tim sebelum dipakai sebagai dasar kesepakatan nyata."""

# Bagian peserta yang terpapar (persen) dan nilai satu kontak dalam rupiah.
EXPOSURE = {
    "stan": (25, 2000), "mc": (80, 300), "logo": (60, 200), "sosial": (100, 150),
    "distribusi": (50, 500), "presentasi": (70, 600), "banner": (60, 200),
}

# Rincian barter tiap profil contoh: nama barang, jumlah, harga satuan.
BARTER = {
    "umkm-01": [("Voucher diskon kopi", 50, 5000), ("Cup kopi", 20, 10000)],
    "umkm-02": [("Spanduk", 3, 60000), ("Sertifikat", 100, 2500)],
    "umkm-03": [("Box nasi ayam", 40, 15000)],
    "umkm-04": [("Voucher cuci 3 kg", 30, 18000)],
    "umkm-05": [("Jam ruang rapat", 10, 30000)],
    "umkm-06": [("Kaos panitia", 15, 50000)],
    "umkm-07": [("Cup es teh", 100, 3000)],
    "umkm-08": [("Paket foto dan video", 1, 500000)],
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


def valuate(people, offer):
    """Membandingkan yang diterima UMKM (eksposur) dengan yang diberikannya (tunai + barter)."""
    gain = exposure(people, offer["needs"])
    goods = [{"item": item, "qty": qty, "unit": unit, "amount": qty * unit}
             for item, qty, unit in BARTER.get(offer["id"], [])]
    barter = sum(g["amount"] for g in goods)
    support = offer["cash"] + barter
    return {"exposure": gain, "exposure_total": sum(gain.values()), "goods": goods,
            "barter_total": barter, "support_total": support,
            "ratio": round(100 * sum(gain.values()) / support)}
