"use client";

import React, { useState, useEffect } from "react";
import {
  Sparkles,
  CheckCircle2,
  Printer,
  Loader2,
  Search,
  ShieldCheck,
  FileText,
  AlertCircle,
} from "lucide-react";

interface UMKM {
  id: string;
  nama_usaha: string;
  kategori: string;
  jarak_kampus?: string;
  anggaran_tunai_maks: number;
  opsi_barter: string;
  kebutuhan_promosi?: string;
  kecocokan?: string;
}

const FALLBACK_15_UMKM: UMKM[] = [
  {
    id: "umkm-01",
    nama_usaha: "Kopi Sudut Kampus",
    kategori: "Kedai Kopi & Nongkrong",
    jarak_kampus: "200 m dari gerbang utama",
    anggaran_tunai_maks: 300000,
    opsi_barter: "20 gelas kopi + 50 voucer diskon 50%",
    kebutuhan_promosi: "Stan 2x2 meter dan penyebutan oleh MC",
    kecocokan: "96% Cocok",
  },
  {
    id: "umkm-02",
    nama_usaha: "Cetak Kilat Mahasiswa",
    kategori: "Percetakan & Fotokopi",
    jarak_kampus: "150 m dari Fakultas Teknik",
    anggaran_tunai_maks: 150000,
    opsi_barter: "Cetak gratis 3 spanduk utama + 100 sertifikat panitia",
    kebutuhan_promosi: "Logo di spanduk dan unggahan Instagram",
    kecocokan: "94% Cocok",
  },
  {
    id: "umkm-03",
    nama_usaha: "Ayam Geprek Juara Kos",
    kategori: "Kuliner & Katering",
    jarak_kampus: "300 m dari area asrama",
    anggaran_tunai_maks: 250000,
    opsi_barter: "40 kotak nasi ayam geprek untuk konsumsi panitia",
    kebutuhan_promosi: "Penyebutan MC saat jam makan siang",
    kecocokan: "92% Cocok",
  },
  {
    id: "umkm-04",
    nama_usaha: "Wangi Express Laundry",
    kategori: "Jasa Cuci & Setrika",
    jarak_kampus: "400 m dari kompleks kos",
    anggaran_tunai_maks: 200000,
    opsi_barter: "30 voucer cuci gratis 3kg untuk hadiah kuis",
    kebutuhan_promosi: "Logo di layar proyektor dan pembagian voucer",
    kecocokan: "89% Cocok",
  },
  {
    id: "umkm-05",
    nama_usaha: "Ruang Rakit Coworking",
    kategori: "Tempat Belajar & Rapat",
    jarak_kampus: "500 m dari Perpustakaan Pusat",
    anggaran_tunai_maks: 400000,
    opsi_barter: "Gratis pemakaian ruang rapat 10 jam",
    kebutuhan_promosi: "Sesi perkenalan 3 menit dan logo di poster",
    kecocokan: "95% Cocok",
  },
  {
    id: "umkm-06",
    nama_usaha: "Distro Lokal Kita",
    kategori: "Konveksi & Sablon Kaos",
    jarak_kampus: "600 m dari gerbang belakang",
    anggaran_tunai_maks: 350000,
    opsi_barter: "Gratis pembuatan 15 kaos panitia atau tali tanda pengenal",
    kebutuhan_promosi: "Logo di lengan kaos panitia dan penyebutan MC",
    kecocokan: "91% Cocok",
  },
  {
    id: "umkm-07",
    nama_usaha: "Es Teh Segar Kampus",
    kategori: "Minuman Kekinian",
    jarak_kampus: "100 m dari lapangan olahraga",
    anggaran_tunai_maks: 200000,
    opsi_barter: "100 gelas es teh gratis untuk penonton",
    kebutuhan_promosi: "Izin buka stan mini 1,5x1,5 meter di lokasi",
    kecocokan: "90% Cocok",
  },
  {
    id: "umkm-08",
    nama_usaha: "Lensa Kita Studio",
    kategori: "Jasa Foto & Video",
    jarak_kampus: "450 m dari Gedung Rektorat",
    anggaran_tunai_maks: 100000,
    opsi_barter: "Jasa dokumentasi foto 1 hari + 1 video sorotan",
    kebutuhan_promosi: "Tanda air logo di foto dan penyebutan akun resmi",
    kecocokan: "88% Cocok",
  },
  {
    id: "umkm-09",
    nama_usaha: "Toko Roti & Kue Melati",
    kategori: "Toko Roti & Kotak Kudapan",
    jarak_kampus: "250 m dari Fakultas Pertanian",
    anggaran_tunai_maks: 200000,
    opsi_barter: "80 kotak kudapan pagi untuk peserta seminar",
    kebutuhan_promosi: "Stiker merek di setiap kotak kudapan",
    kecocokan: "87% Cocok",
  },
  {
    id: "umkm-10",
    nama_usaha: "Gaya Rapi Barbershop",
    kategori: "Potong Rambut & Perawatan",
    jarak_kampus: "350 m dari Asrama Putra",
    anggaran_tunai_maks: 250000,
    opsi_barter: "25 voucer potong rambut gratis untuk hadiah lomba",
    kebutuhan_promosi: "Pemasangan papan promosi di pintu masuk",
    kecocokan: "83% Cocok",
  },
  {
    id: "umkm-11",
    nama_usaha: "Bengkel Motor Mandiri",
    kategori: "Servis Motor & Ganti Oli",
    jarak_kampus: "700 m dari jalan raya kampus",
    anggaran_tunai_maks: 300000,
    opsi_barter: "20 voucer servis ringan & cek rem gratis",
    kebutuhan_promosi: "Logo di spanduk area parkir acara",
    kecocokan: "81% Cocok",
  },
  {
    id: "umkm-12",
    nama_usaha: "Optik Terang Mahasiswa",
    kategori: "Kacamata & Lensa Kontak",
    jarak_kampus: "550 m dari pusat belanja kampus",
    anggaran_tunai_maks: 450000,
    opsi_barter: "Layanan periksa mata gratis di lokasi + 10 voucer",
    kebutuhan_promosi: "Stan periksa mata gratis 2x2 meter di selasar",
    kecocokan: "86% Cocok",
  },
  {
    id: "umkm-13",
    nama_usaha: "Pustaka & ATK Cerdas",
    kategori: "Toko Buku & Alat Tulis",
    jarak_kampus: "180 m dari gerbang timur",
    anggaran_tunai_maks: 200000,
    opsi_barter: "100 paket pulpen & buku catatan untuk peserta",
    kebutuhan_promosi: "Logo di tas perlengkapan seminar",
    kecocokan: "89% Cocok",
  },
  {
    id: "umkm-14",
    nama_usaha: "Healthy Bowl & Jus Segar",
    kategori: "Makanan Sehat & Jus Buah",
    jarak_kampus: "320 m dari Fakultas Gizi",
    anggaran_tunai_maks: 250000,
    opsi_barter: "35 paket salad & jus buah untuk pembicara",
    kebutuhan_promosi: "Stan dingin 1,5x1,5 meter di area acara",
    kecocokan: "85% Cocok",
  },
  {
    id: "umkm-15",
    nama_usaha: "RentCam & Proyektor Kampus",
    kategori: "Sewa Kamera & Alat Acara",
    jarak_kampus: "400 m dari pusat kegiatan mahasiswa",
    anggaran_tunai_maks: 150000,
    opsi_barter: "Gratis sewa 2 alat komunikasi (HT) & 1 proyektor 2 hari",
    kebutuhan_promosi: "Logo di layar proyektor saat jeda acara",
    kecocokan: "93% Cocok",
  },
];

export default function SokongPage() {
  const [daftarUmkm, setDaftarUmkm] = useState<UMKM[]>(FALLBACK_15_UMKM);
  const [umkmAktifId, setUmkmAktifId] = useState<string>("umkm-01");
  const [kataKunci, setKataKunci] = useState<string>("");
  const [filterCepat, setFilterCepat] = useState<string>("Semua");

  const [namaAcara, setNamaAcara] = useState<string>(
    "Festival Inovasi Mahasiswa 2027",
  );
  const [peserta, setPeserta] = useState<number>(200);
  const [lokasiAcara, setLokasiAcara] = useState<string>(
    "Auditorium Utama Kampus",
  );
  const [kebutuhanPanitia, setKebutuhanPanitia] = useState<string>(
    "Butuh dukungan minuman segar, cetak spanduk acara, dan hadiah kuis peserta",
  );

  const [statusKoneksi, setStatusKoneksi] = useState<"tersambung" | "cadangan">(
    "cadangan",
  );
  const [sedangNegosiasi, setSedangNegosiasi] = useState<boolean>(false);
  const [pesanStatus, setPesanStatus] = useState<string>("");
  const [hasilNego, setHasilNego] = useState<any>(null);
  const [checklist, setChecklist] = useState<boolean[]>([false, false, false]);
  const [sahDisetujui, setSahDisetujui] = useState<boolean>(false);

  const mitraTerpilih =
    daftarUmkm.find((u) => u.id === umkmAktifId) || daftarUmkm[0];

  useEffect(() => {
    const ambilDataServer = async () => {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL;
      if (!apiUrl) return;

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);

      try {
        const res = await fetch(`${apiUrl}/api/umkm`, {
          signal: controller.signal,
        });
        if (res.ok) {
          const json = await res.json();
          if (Array.isArray(json.data) && json.data.length > 0) {
            setDaftarUmkm(json.data);
            setStatusKoneksi("tersambung");
          }
        }
      } catch {
        setStatusKoneksi("cadangan");
      } finally {
        clearTimeout(timeoutId);
      }
    };

    ambilDataServer();
  }, []);

  const umkmTersaring = daftarUmkm.filter((u) => {
    const cocokTeks =
      u.nama_usaha.toLowerCase().includes(kataKunci.toLowerCase()) ||
      u.kategori.toLowerCase().includes(kataKunci.toLowerCase()) ||
      u.opsi_barter.toLowerCase().includes(kataKunci.toLowerCase());

    if (filterCepat === "Semua") return cocokTeks;
    if (filterCepat === "Minuman")
      return (
        cocokTeks &&
        (u.kategori.toLowerCase().includes("kopi") ||
          u.kategori.toLowerCase().includes("minuman") ||
          u.kategori.toLowerCase().includes("jus"))
      );
    if (filterCepat === "Percetakan")
      return (
        cocokTeks &&
        (u.kategori.toLowerCase().includes("cetak") ||
          u.kategori.toLowerCase().includes("buku") ||
          u.kategori.toLowerCase().includes("konveksi"))
      );
    if (filterCepat === "Konsumsi")
      return (
        cocokTeks &&
        (u.kategori.toLowerCase().includes("kuliner") ||
          u.kategori.toLowerCase().includes("roti") ||
          u.kategori.toLowerCase().includes("sehat"))
      );
    return cocokTeks;
  });

  const jumlahTercentang = checklist.filter(Boolean).length;
  const biayaPerPeserta = Math.round(
    mitraTerpilih.anggaran_tunai_maks / Math.max(1, peserta),
  );

  const jalankanNegosiasiAI = async () => {
    setSedangNegosiasi(true);
    setPesanStatus("");
    setSahDisetujui(false);
    setChecklist([false, false, false]);

    const apiUrl = process.env.NEXT_PUBLIC_API_URL;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000);

    try {
      if (!apiUrl) throw new Error("Alamat server belum diatur");

      const res = await fetch(`${apiUrl}/api/negosiasi`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          nama_acara: namaAcara,
          estimasi_peserta: Number(peserta),
          lokasi_acara: lokasiAcara,
          kebutuhan_panitia: kebutuhanPanitia,
          id_umkm_pilihan: mitraTerpilih.id,
        }),
      });

      if (!res.ok) throw new Error("Server sedang sibuk");
      const data = await res.json();
      setHasilNego(data);
      setStatusKoneksi("tersambung");
    } catch {
      setPesanStatus(
        "Koneksi ke server AI sedang padat, menampilkan simulasi perhitungan otomatis.",
      );
      setHasilNego({
        mitra_terpilih: {
          nama_usaha: mitraTerpilih.nama_usaha,
          skor_cocok: mitraTerpilih.kecocokan || "92% Cocok",
          biaya_per_mahasiswa: `Rp${biayaPerPeserta.toLocaleString("id-ID")} / peserta`,
        },
        riwayat_tawar_menawar: [
          {
            pihak: "Asisten Panitia",
            pesan: `Halo ${mitraTerpilih.nama_usaha}, acara ${namaAcara} kami dihadiri ${peserta} orang di ${lokasiAcara}. Kami membutuhkan dukungan untuk ${kebutuhanPanitia}.`,
          },
          {
            pihak: "Pemilik Usaha",
            pesan: `Kami siap mendukung dana tunai hingga Rp${mitraTerpilih.anggaran_tunai_maks.toLocaleString("id-ID")} ditambah tukar produk (${mitraTerpilih.opsi_barter}). Sebagai gantinya, kami minta ${mitraTerpilih.kebutuhan_promosi || "area stan dan penyebutan MC"}.`,
          },
          {
            pihak: "Asisten Panitia",
            pesan:
              "Penawaran sangat seimbang! Panitia menyanggupi fasilitas promosi tersebut asalkan dukungan diserahkan maksimal H-2 acara.",
          },
          {
            pihak: "Pemilik Usaha",
            pesan: "Sepakat! Silakan tinjau dan sahkan draf kerja sama ini.",
          },
        ],
        catatan_persetujuan_ketua: `Penyesuaian sponsor: Tunai Rp${mitraTerpilih.anggaran_tunai_maks.toLocaleString("id-ID")} + ${mitraTerpilih.opsi_barter} ditukar ${mitraTerpilih.kebutuhan_promosi || "fasilitas promosi lokasi"}.`,
        draf_surat: {
          judul: "SURAT KESEPAKATAN KERJA SAMA SPONSOR LOKAL",
          pihak_pertama: `Panitia ${namaAcara}`,
          pihak_kedua: mitraTerpilih.nama_usaha,
          kewajiban_sponsor: `Menyerahkan dana tunai Rp${mitraTerpilih.anggaran_tunai_maks.toLocaleString("id-ID")} serta ${mitraTerpilih.opsi_barter} maksimal 2 hari sebelum acara.`,
          hak_sponsor: `Mendapatkan ${mitraTerpilih.kebutuhan_promosi || "stan lokasi, logo poster, dan penyebutan MC"}.`,
        },
      });
    } finally {
      clearTimeout(timeoutId);
      setSedangNegosiasi(false);
    }
    const indeksMitra =
      daftarUmkm.findIndex((u) => u.id === mitraTerpilih.id) + 1;
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-slate-900 font-sans selection:bg-orange-100">
      <nav className="bg-white/90 backdrop-blur border-b border-slate-200/80 px-6 py-4 sticky top-0 z-20 print:hidden">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-xl font-black tracking-tight text-slate-900">
              sokong<span className="text-orange-500">.</span>
            </span>
            <span
              className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
                statusKoneksi === "tersambung"
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : "bg-amber-50 text-amber-700 border-amber-200"
              }`}
            >
              {statusKoneksi === "tersambung"
                ? `• Terhubung ke Server AI (${daftarUmkm.length} UMKM)`
                : `• Mode Siaga (${daftarUmkm.length} UMKM)`}
            </span>
          </div>
          <div className="flex items-center gap-5 text-xs font-semibold text-slate-600">
            <a
              href="#pilihan-mitra"
              className="hover:text-orange-600 transition"
            >
              Pilihan mitra
            </a>
            <a href="#simulasi-ai" className="hover:text-orange-600 transition">
              Ruang tawar AI
            </a>
          </div>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-6 py-10 space-y-12">
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start print:hidden">
          <div className="lg:col-span-7 space-y-5">
            <p className="text-xs font-bold uppercase tracking-widest text-orange-600">
              Mitra acara kampus
            </p>
            <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-slate-900 leading-[1.1]">
              Cari sponsor dekat kampus.
            </h1>
            <p className="text-base text-slate-600 leading-relaxed max-w-xl">
              Isi kebutuhan panitia acaramu, pilih salah satu dari{" "}
              <strong className="text-slate-900">
                15 usaha sekitar kampus
              </strong>
              , lalu biarkan asisten otomatis menyusun tawaran tukar produk dan
              draf surat kerja samanya.
            </p>

            <div className="pt-2 space-y-2.5">
              <p className="text-xs font-semibold text-slate-500">
                Acara kamu butuh apa?
              </p>
              <div className="flex flex-wrap gap-2">
                {["Semua", "Minuman", "Percetakan", "Konsumsi"].map((kat) => (
                  <button
                    key={kat}
                    onClick={() => setFilterCepat(kat)}
                    className={`px-4 py-2 rounded-full text-xs font-bold transition cursor-pointer ${
                      filterCepat === kat
                        ? "bg-slate-900 text-white"
                        : "bg-white border border-slate-200 text-slate-700 hover:border-slate-400"
                    }`}
                  >
                    {kat}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-orange-500" />
                  Detail Proposal Acara Kamu
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Nama Acara
                  </label>
                  <input
                    type="text"
                    value={namaAcara}
                    onChange={(e) => setNamaAcara(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900 focus:outline-none focus:border-orange-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Lokasi Acara
                  </label>
                  <input
                    type="text"
                    value={lokasiAcara}
                    onChange={(e) => setLokasiAcara(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900 focus:outline-none focus:border-orange-500"
                  />
                </div>
              </div>
              <div className="text-xs">
                <label className="block font-semibold text-slate-700 mb-1">
                  Kebutuhan Panitia (Contoh: konsumsi, cetak spanduk, hadiah)
                </label>
                <input
                  type="text"
                  value={kebutuhanPanitia}
                  onChange={(e) => setKebutuhanPanitia(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900 focus:outline-none focus:border-orange-500"
                />
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-orange-600 bg-orange-50 px-3 py-1 rounded-full">
                {mitraTerpilih.kecocokan || "94% Cocok"}
              </span>
              <span className="font-mono text-slate-400">
                SKG-2027-{String(indeksMitra).padStart(2, "0")}
              </span>
            </div>

            <div>
              <h2 className="text-2xl font-black text-slate-900">
                {mitraTerpilih.nama_usaha}
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                {mitraTerpilih.kategori} • {mitraTerpilih.jarak_kampus}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100">
              <div>
                <p className="text-[11px] text-slate-500">
                  Dukungan tunai hingga
                </p>
                <p className="text-lg font-black text-slate-900 mt-0.5">
                  Rp {mitraTerpilih.anggaran_tunai_maks.toLocaleString("id-ID")}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-slate-500">Tambahan barter</p>
                <p className="text-xs font-bold text-slate-800 mt-1 leading-snug">
                  {mitraTerpilih.opsi_barter}
                </p>
              </div>
            </div>

            <div className="bg-slate-50 p-3.5 rounded-2xl text-xs text-slate-600">
              <span className="font-bold text-slate-900 block mb-0.5">
                Imbalan promosi yang diminta mitra:
              </span>
              {mitraTerpilih.kebutuhan_promosi ||
                "Area stan promosi dan penyebutan oleh MC"}
            </div>

            <button
              onClick={jalankanNegosiasiAI}
              disabled={sedangNegosiasi}
              className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold text-sm py-3.5 px-5 rounded-2xl shadow-sm flex items-center justify-center gap-2 transition disabled:opacity-60 cursor-pointer"
            >
              {sedangNegosiasi ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Asisten AI Sedang Menawar...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Mulai Negosiasi Otomatis dengan AI
                </>
              )}
            </button>
          </div>
        </section>

        <section id="pilihan-mitra" className="space-y-4 print:hidden">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-black text-slate-900">
                Daftar 15 Usaha Sekitar Kampus ({umkmTersaring.length})
              </h2>
              <p className="text-xs text-slate-500">
                Klik salah satu kartu usaha di bawah untuk memilih mitra
                negosiasi
              </p>
            </div>
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
              <input
                type="text"
                placeholder="Cari kopi, cetak, kaos, konsumsi..."
                value={kataKunci}
                onChange={(e) => setKataKunci(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs bg-white rounded-xl border border-slate-200 focus:outline-none focus:border-orange-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 max-h-[340px] overflow-y-auto pr-1">
            {umkmTersaring.map((u, idx) => {
              const terpilih = u.id === mitraTerpilih.id;
              return (
                <div
                  key={u.id}
                  onClick={() => {
                    setUmkmAktifId(u.id);
                    setHasilNego(null);
                    setSahDisetujui(false);
                  }}
                  className={`p-4 rounded-2xl border transition cursor-pointer ${
                    terpilih
                      ? "bg-orange-50/70 border-orange-500 shadow-sm"
                      : "bg-white border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[11px] font-mono text-slate-400">
                      SKG-{String(idx + 1).padStart(2, "0")}
                    </span>
                    <span className="text-[11px] font-bold text-orange-600">
                      {u.kecocokan || "90% Cocok"}
                    </span>
                  </div>
                  <h3 className="font-bold text-sm text-slate-900">
                    {u.nama_usaha}
                  </h3>
                  <p className="text-[11px] text-slate-500 mb-2">
                    {u.kategori}
                  </p>
                  <p className="text-xs text-slate-700 font-medium line-clamp-1">
                    Tunai Rp{u.anggaran_tunai_maks.toLocaleString("id-ID")} +{" "}
                    {u.opsi_barter}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        <section
          id="simulasi-ai"
          className="grid grid-cols-1 lg:grid-cols-3 gap-6"
        >
          <div className="bg-white p-6 rounded-3xl border border-slate-200 space-y-4 print:hidden">
            <span className="text-xs font-mono font-bold text-orange-600">
              01 / 03 Simulasi anggaran
            </span>
            <h3 className="text-xl font-black text-slate-900">
              Berapa per peserta?
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Geser jumlah peserta untuk menghitung batas dukungan tunai dari{" "}
              <strong>{mitraTerpilih.nama_usaha}</strong> per orang.
            </p>

            <div className="pt-2 space-y-2">
              <div className="flex justify-between text-xs font-bold">
                <span>Perkiraan peserta</span>
                <span className="text-orange-600">{peserta} orang</span>
              </div>
              <input
                type="range"
                min={50}
                max={1500}
                step={50}
                value={peserta}
                onChange={(e) => setPeserta(Number(e.target.value))}
                className="w-full accent-orange-500 cursor-pointer"
              />
            </div>

            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
              <p className="text-xs text-slate-500">
                Hitungan tunai per peserta
              </p>
              <p className="text-lg font-black text-slate-900 mt-1">
                Rp{mitraTerpilih.anggaran_tunai_maks.toLocaleString("id-ID")} ÷{" "}
                {peserta} ≈{" "}
                <span className="text-orange-600">
                  Rp{biayaPerPeserta.toLocaleString("id-ID")}
                </span>
              </p>
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200 space-y-4 print:hidden">
            <span className="text-xs font-mono font-bold text-orange-600">
              02 / 03 Timbal balik AI
            </span>
            <h3 className="text-xl font-black text-slate-900">
              Apa yang ditukar?
            </h3>

            {pesanStatus && (
              <div className="text-[11px] bg-amber-50 text-amber-800 border border-amber-200 p-2.5 rounded-xl flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{pesanStatus}</span>
              </div>
            )}

            {!hasilNego ? (
              <div className="space-y-3 text-xs">
                <div className="p-3.5 rounded-2xl bg-orange-50/70 border border-orange-100">
                  <strong className="block text-slate-900 mb-1">Panitia</strong>
                  Acara kami dihadiri {peserta} orang. Dukungan apa yang bisa
                  kami pertimbangkan?
                </div>
                <div className="p-3.5 rounded-2xl bg-slate-100">
                  <strong className="block text-slate-900 mb-1">
                    {mitraTerpilih.nama_usaha}
                  </strong>
                  Kami bisa menawarkan {mitraTerpilih.opsi_barter}. Untuk
                  promosinya, kami minta{" "}
                  {mitraTerpilih.kebutuhan_promosi ||
                    "stan promosi dan penyebutan MC"}
                  .
                </div>
                <p className="text-[11px] text-slate-400 italic pt-1">
                  Klik tombol &ldquo;Mulai Negosiasi Otomatis dengan AI&rdquo;
                  di atas untuk memulai tawar-menawar langsung.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5 max-h-[320px] overflow-y-auto pr-1 text-xs">
                {hasilNego.riwayat_tawar_menawar.map((chat: any, i: number) => (
                  <div
                    key={i}
                    className={`p-3 rounded-2xl ${
                      chat.pihak === "Asisten Panitia"
                        ? "bg-orange-50 border border-orange-200 mr-3"
                        : "bg-slate-100 ml-3"
                    }`}
                  >
                    <strong className="block text-slate-900 mb-0.5">
                      {chat.pihak}
                    </strong>
                    <p className="text-slate-700 leading-relaxed">
                      {chat.pesan}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200 space-y-4 flex flex-col justify-between">
            <div className="space-y-4">
              <span className="text-xs font-mono font-bold text-orange-600 print:hidden">
                03 / 03 Tinjauan & Pengesahan
              </span>
              <h3 className="text-xl font-black text-slate-900 print:hidden">
                Siap disahkan?
              </h3>

              <div className="space-y-2 text-xs print:hidden">
                {[
                  "Jumlah dan waktu penyerahan sudah jelas",
                  "Panitia mampu memenuhi permintaan promosi",
                  "Ketua panitia sudah meninjau draf",
                ].map((label, idx) => (
                  <label
                    key={idx}
                    className="flex items-center gap-2.5 p-2.5 rounded-xl border border-slate-200 cursor-pointer hover:bg-slate-50"
                  >
                    <input
                      type="checkbox"
                      checked={checklist[idx]}
                      onChange={() => {
                        const baru = [...checklist];
                        baru[idx] = !baru[idx];
                        setChecklist(baru);
                      }}
                      className="accent-orange-500"
                    />
                    <span className="text-slate-700">{label}</span>
                  </label>
                ))}
                <p className="text-[11px] text-slate-500 pt-1">
                  {jumlahTercentang} dari 3 diperiksa •{" "}
                  {jumlahTercentang === 3
                    ? "Siap disahkan Ketua Panitia"
                    : "Centang semua poin untuk mengesahkan"}
                </p>
              </div>

              {hasilNego && (
                <div className="p-4 rounded-2xl border-2 border-slate-800 bg-slate-50/50 space-y-2 text-xs">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                    <span className="font-black text-slate-900">
                      {hasilNego.draf_surat.judul}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                        sahDisetujui
                          ? "bg-emerald-600 text-white"
                          : "bg-slate-800 text-white"
                      }`}
                    >
                      {sahDisetujui ? "SAH" : "DRAF"}
                    </span>
                  </div>
                  <p>
                    <strong>Pihak I:</strong>{" "}
                    {hasilNego.draf_surat.pihak_pertama}
                  </p>
                  <p>
                    <strong>Pihak II:</strong>{" "}
                    {hasilNego.draf_surat.pihak_kedua}
                  </p>
                  <p>
                    <strong>Dukungan:</strong>{" "}
                    {hasilNego.draf_surat.kewajiban_sponsor}
                  </p>
                  <p>
                    <strong>Promosi:</strong> {hasilNego.draf_surat.hak_sponsor}
                  </p>
                </div>
              )}
            </div>

            <div className="space-y-2 pt-2 print:hidden">
              {hasilNego && !sahDisetujui && (
                <button
                  onClick={() => setSahDisetujui(true)}
                  disabled={jumlahTercentang < 3}
                  className="w-full bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 text-white font-bold text-xs py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4 text-orange-400" />
                  {jumlahTercentang < 3
                    ? "Centang 3 Poin di Atas untuk Mengesahkan"
                    : "Sahkan Kesepakatan Ketua Panitia"}
                </button>
              )}

              {sahDisetujui && (
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold py-2 px-3 rounded-xl flex items-center justify-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  Kesepakatan Sah Disetujui
                </div>
              )}

              {hasilNego && (
                <button
                  onClick={() => window.print()}
                  className="w-full border border-slate-300 hover:bg-slate-100 text-slate-800 font-bold text-xs py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 transition cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  Simpan & Cetak Surat Kerja Sama (PDF)
                </button>
              )}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 py-6 px-6 text-center text-xs text-slate-400 print:hidden">
        © 2026 Sokong Tech League • GDGoC IPB
      </footer>
    </div>
  );
}
