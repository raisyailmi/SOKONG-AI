import json
import os
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import List
from dotenv import load_dotenv

if __package__:
    from .workflow import router_for
else:
    from workflow import router_for

load_dotenv()

import psycopg

DATABASE_URL = os.getenv("DATABASE_URL")


def init_neon_db():
    if not DATABASE_URL:
        return
    try:
        with psycopg.connect(DATABASE_URL) as conn:
            with conn.cursor() as cur:
                cur.execute(
                    """
                    CREATE TABLE IF NOT EXISTS riwayat_negosiasi (
                        id SERIAL PRIMARY KEY,
                        nama_acara VARCHAR(255),
                        nama_umkm VARCHAR(255),
                        ringkasan TEXT,
                        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                    );
                    """
                )
            conn.commit()
    except Exception as e:
        print("DB init warning:", e)


init_neon_db()

app = FastAPI(title="Server SOKONG AI")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in os.getenv("FRONTEND_ORIGINS",
        "http://localhost:3000,http://127.0.0.1:3000").split(",") if o.strip()],
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
with open(os.path.join(BASE_DIR, "umkm_data.json"), "r", encoding="utf-8") as f:
    DATA_UMKM = json.load(f)

app.include_router(router_for(DATA_UMKM))

class RequestNegosiasi(BaseModel):
    nama_acara: str
    estimasi_peserta: int = Field(ge=1, le=100000)
    lokasi_acara: str
    kebutuhan_panitia: str = Field(max_length=2000)
    id_umkm_pilihan: str

class PesanObrolan(BaseModel):
    pihak: str = Field(description="Hanya isi dengan 'Asisten Panitia' atau 'Pemilik Usaha'")
    pesan: str = Field(description="Kalimat tawar-menawar yang sopan dan mudah dipahami orang awam")

class PaketHemat(BaseModel):
    nama_paket: str
    nilai_setara: str
    rincian: str

class DrafSurat(BaseModel):
    judul: str
    pihak_pertama: str
    pihak_kedua: str
    kewajiban_sponsor: str
    hak_sponsor: str

class HasilNegosiasiAI(BaseModel):
    skor_cocok: str = Field(description="Contoh: 94% Cocok")
    biaya_per_mahasiswa: str = Field(description="Contoh: Rp500 / peserta")
    paket_hemat: List[PaketHemat]
    riwayat_tawar_menawar: List[PesanObrolan]
    catatan_persetujuan_ketua: str
    draf_surat: DrafSurat
    daftar_bukti_promosi: List[str]

@app.get("/")
def cek_server():
    return {"status": "Server SOKONG AI aktif dan siap melayani"}

@app.get("/api/umkm")
def ambil_daftar_umkm():
    return {"data": DATA_UMKM}

@app.post("/api/negosiasi")
def jalankan_negosiasi(req: RequestNegosiasi):
    umkm = next((u for u in DATA_UMKM if u["id"] == req.id_umkm_pilihan), None)
    if umkm is None:
        raise HTTPException(404, "Mitra tidak ditemukan")

    instruksi = f"""
    Kamu adalah sistem broker sponsor acara kampus bernama SOKONG.
    Tugasmu menyusun paket sponsor hemat dan mensimulasikan obrolan tawar-menawar 4 putaran antara 'Asisten Panitia' dan 'Pemilik Usaha'.
    Gunakan bahasa Indonesia sehari-hari yang hangat, sopan, namun tegas. DILARANG menggunakan istilah teknis IT atau bahasa Inggris yang rumit.

    Profil Acara:
    - Nama Acara: {req.nama_acara}
    - Perkiraan Peserta: {req.estimasi_peserta} mahasiswa
    - Lokasi: {req.lokasi_acara}
    - Kebutuhan Panitia: {req.kebutuhan_panitia}

    Profil UMKM Mitra:
    - Nama Usaha: {umkm['nama_usaha']} ({umkm['kategori']})
    - Anggaran Tunai Maksimal: Rp{umkm['anggaran_tunai_maks']:,}
    - Opsi Barter Barang/Voucher: {umkm['opsi_barter']}
    - Target Pembeli: {umkm['target_audiens']}
    - Permintaan Promosi: {umkm['kebutuhan_promosi']}

    Aturan Negosiasi:
    1. Buat 1-2 paket sponsor hemat yang menggabungkan dana tunai dan barter barang/voucher sesuai kemampuan UMKM.
    2. Simulasikan 4 balasan obrolan tawar-menawar hingga mencapai kata sepakat yang adil bagi kedua pihak.
    3. Tulis catatan singkat untuk meminta persetujuan Ketua Panitia terkait perubahan nilai tunai/barter.
    4. Susun draf surat kesepakatan singkat dan 3 poin daftar bukti promosi yang wajib difoto/direkam panitia setelah acara.
    """

    # Coba beberapa model Gemini secara berurutan jika salah satu sedang sibuk
    daftar_model = []
    # The public catalogue stays a sandbox. Paid model calls require access to the agent.
    if os.getenv("ENABLE_LEGACY_AI") == "1" and os.getenv("GEMINI_API_KEY"):
        from google import genai
        client = genai.Client(api_key=os.environ["GEMINI_API_KEY"])
        daftar_model = [os.getenv("GEMINI_MODEL") or "gemini-2.5-flash-lite"]
    for nama_model in daftar_model:
        try:
            response = client.models.generate_content(
                model=nama_model,
                contents=instruksi,
                config={
                    "response_mime_type": "application/json",
                    "response_schema": HasilNegosiasiAI,
                    "temperature": 0.4,
                },
            )
            hasil = json.loads(response.text)
            hasil["mitra_terpilih"] = {
                "nama_usaha": umkm["nama_usaha"],
                "skor_cocok": hasil.pop("skor_cocok"),
                "biaya_per_mahasiswa": hasil.pop("biaya_per_mahasiswa"),
            }
            hasil["status"] = "simulasi"
            hasil["sumber"] = "gemini"
            return hasil
        except Exception:
            continue

    # Cadangan otomatis jika seluruh server AI sedang padat
    peserta_aman = max(1, req.estimasi_peserta)
    biaya_per_orang = round(umkm["anggaran_tunai_maks"] / peserta_aman)
    return {
        "status": "simulasi",
        "sumber": "contoh",
        "mitra_terpilih": {
            "nama_usaha": umkm["nama_usaha"],
            "skor_cocok": umkm.get("kecocokan", "92% Cocok"),
            "biaya_per_mahasiswa": f"Rp{biaya_per_orang:,} / peserta",
        },
        "paket_hemat": [
            {
                "nama_paket": "Paket Kolaborasi Tunai & Barter Lokal",
                "nilai_setara": f"Rp{umkm['anggaran_tunai_maks']:,} tunai + barter",
                "rincian": f"Dana tunai Rp{umkm['anggaran_tunai_maks']:,} ditambah {umkm['opsi_barter']}",
            }
        ],
        "riwayat_tawar_menawar": [
            {
                "pihak": "Asisten Panitia",
                "pesan": f"Halo {umkm['nama_usaha']}, acara {req.nama_acara} kami dihadiri sekitar {peserta_aman} mahasiswa di {req.lokasi_acara}. Kami menawarkan paket sponsor mikro untuk membantu kebutuhan {req.kebutuhan_panitia}.",
            },
            {
                "pihak": "Pemilik Usaha",
                "pesan": f"Halo panitia! Anggaran tunai kami maksimal Rp{umkm['anggaran_tunai_maks']:,}. Bagaimana jika kekurangannya kami bantu lewat {umkm['opsi_barter']}, ditukar fasilitas {umkm['kebutuhan_promosi']}?",
            },
            {
                "pihak": "Asisten Panitia",
                "pesan": "Skema barter tersebut sangat membantu panitia! Kami setuju asalkan dukungan diserahkan maksimal H-2 acara.",
            },
            {
                "pihak": "Pemilik Usaha",
                "pesan": "Siap, sepakat! Silakan terbitkan draf surat kerja samanya untuk disetujui ketua panitia.",
            },
        ],
        "catatan_persetujuan_ketua": f"Dana tunai disesuaikan menjadi Rp{umkm['anggaran_tunai_maks']:,} ditambah barter ({umkm['opsi_barter']}) dengan imbalan {umkm['kebutuhan_promosi']}. Apakah Ketua Panitia menyetujui?",
        "draf_surat": {
            "judul": "SURAT KESEPAKATAN KERJA SAMA SPONSOR MIKRO",
            "pihak_pertama": f"Panitia {req.nama_acara}",
            "pihak_kedua": umkm["nama_usaha"],
            "kewajiban_sponsor": f"Menyerahkan dana tunai Rp{umkm['anggaran_tunai_maks']:,} serta {umkm['opsi_barter']} maksimal H-2 acara.",
            "hak_sponsor": f"Mendapatkan fasilitas {umkm['kebutuhan_promosi']}, logo di poster utama acara, dan penyebutan oleh MC.",
        },
        "daftar_bukti_promosi": [
            f"Foto dokumentasi {umkm['kebutuhan_promosi']} yang terlaksana di {req.lokasi_acara}",
            "Rekaman video singkat saat pembawa acara (MC) menyebutkan nama usaha",
            "Foto bukti penyerahan atau penukaran produk/voucher kepada peserta",
        ],
    }
