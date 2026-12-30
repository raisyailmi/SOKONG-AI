"use client";

import { useRef, useState, useEffect } from "react";
import BarterStory from "./BarterStory";
import CampusRoute from "./CampusRoute";

import {
  Coffee,
  Printer,
  Utensils,
  Store,
  ArrowRight,
  MapPin,
  ChevronUp,
} from "lucide-react";

import {
  motion,
  AnimatePresence,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";

export type Partner = {
  id: string;
  rawId: string;
  category: string;
  icon: any;
  name: string;
  location: string;
  amount: string;
  barter: string;
  benefit: string;
};

const defaultSponsors: Partner[] = [
  {
    id: "01",
    rawId: "umkm-01",
    category: "Minuman",
    icon: Coffee,
    name: "Kopi Sudut Kampus",
    location: "200 m dari gerbang utama",
    amount: "300.000",
    barter: "20 gelas kopi + 50 voucer diskon 50%",
    benefit: "Stan 2×2 meter dan penyebutan oleh MC",
  },
  {
    id: "02",
    rawId: "umkm-02",
    category: "Percetakan",
    icon: Printer,
    name: "Cetak Kilat Mahasiswa",
    location: "150 m dari Fakultas Teknik",
    amount: "150.000",
    barter: "3 spanduk utama + 100 sertifikat panitia",
    benefit: "Logo di spanduk dan unggahan Instagram",
  },
  {
    id: "03",
    rawId: "umkm-03",
    category: "Konsumsi",
    icon: Utensils,
    name: "Ayam Geprek Juara Kos",
    location: "300 m dari area asrama",
    amount: "250.000",
    barter: "40 kotak nasi ayam geprek untuk panitia",
    benefit: "Penyebutan MC saat jam makan siang",
  },
  {
    id: "04",
    rawId: "umkm-04",
    category: "Jasa & Lainnya",
    icon: Store,
    name: "Wangi Express Laundry",
    location: "400 m dari kompleks kos",
    amount: "200.000",
    barter: "30 voucer cuci gratis 3kg untuk hadiah kuis",
    benefit: "Logo di layar proyektor dan pembagian voucer",
  },
  {
    id: "05",
    rawId: "umkm-05",
    category: "Jasa & Lainnya",
    icon: Store,
    name: "Ruang Rakit Coworking",
    location: "500 m dari Perpustakaan Pusat",
    amount: "400.000",
    barter: "Gratis pemakaian ruang rapat 10 jam",
    benefit: "Sesi perkenalan 3 menit dan logo di poster",
  },
  {
    id: "06",
    rawId: "umkm-06",
    category: "Percetakan",
    icon: Printer,
    name: "Distro Lokal Kita",
    location: "600 m dari gerbang belakang",
    amount: "350.000",
    barter: "Gratis pembuatan 15 kaos panitia atau tali ID card",
    benefit: "Logo di lengan kaos panitia dan penyebutan MC",
  },
  {
    id: "07",
    rawId: "umkm-07",
    category: "Minuman",
    icon: Coffee,
    name: "Es Teh Segar Kampus",
    location: "100 m dari lapangan olahraga",
    amount: "200.000",
    barter: "100 gelas es teh gratis untuk penonton",
    benefit: "Izin buka stan mini 1,5×1,5 meter di lokasi",
  },
  {
    id: "08",
    rawId: "umkm-08",
    category: "Jasa & Lainnya",
    icon: Store,
    name: "Lensa Kita Studio",
    location: "450 m dari Gedung Rektorat",
    amount: "100.000",
    barter: "Jasa dokumentasi foto 1 hari + 1 video sorotan",
    benefit: "Tanda air logo di foto dan penyebutan akun resmi",
  },
  {
    id: "09",
    rawId: "umkm-09",
    category: "Konsumsi",
    icon: Utensils,
    name: "Toko Roti & Kue Melati",
    location: "250 m dari Fakultas Pertanian",
    amount: "200.000",
    barter: "80 kotak kudapan pagi untuk peserta seminar",
    benefit: "Stiker merek di setiap kotak kudapan",
  },
  {
    id: "10",
    rawId: "umkm-10",
    category: "Jasa & Lainnya",
    icon: Store,
    name: "Gaya Rapi Barbershop",
    location: "350 m dari Asrama Putra",
    amount: "250.000",
    barter: "25 voucer potong rambut gratis untuk hadiah lomba",
    benefit: "Pemasangan papan promosi di pintu masuk",
  },
  {
    id: "11",
    rawId: "umkm-11",
    category: "Jasa & Lainnya",
    icon: Store,
    name: "Bengkel Motor Mandiri",
    location: "700 m dari jalan raya kampus",
    amount: "300.000",
    barter: "20 voucer servis ringan & cek rem gratis",
    benefit: "Logo di spanduk area parkir acara",
  },
  {
    id: "12",
    rawId: "umkm-12",
    category: "Jasa & Lainnya",
    icon: Store,
    name: "Optik Terang Mahasiswa",
    location: "550 m dari pusat belanja kampus",
    amount: "450.000",
    barter: "Layanan periksa mata gratis di lokasi + 10 voucer",
    benefit: "Stan periksa mata gratis 2×2 meter di selasar",
  },
  {
    id: "13",
    rawId: "umkm-13",
    category: "Percetakan",
    icon: Printer,
    name: "Pustaka & ATK Cerdas",
    location: "180 m dari gerbang timur",
    amount: "200.000",
    barter: "100 paket pulpen & buku catatan untuk peserta",
    benefit: "Logo di tas perlengkapan seminar",
  },
  {
    id: "14",
    rawId: "umkm-14",
    category: "Konsumsi",
    icon: Utensils,
    name: "Healthy Bowl & Jus Segar",
    location: "320 m dari Fakultas Gizi",
    amount: "250.000",
    barter: "35 paket salad & jus buah untuk pembicara",
    benefit: "Stan dingin 1,5×1,5 meter di area acara",
  },
  {
    id: "15",
    rawId: "umkm-15",
    category: "Jasa & Lainnya",
    icon: Store,
    name: "RentCam & Proyektor Kampus",
    location: "400 m dari pusat kegiatan mahasiswa",
    amount: "150.000",
    barter: "Gratis sewa 2 alat komunikasi (HT) & 1 proyektor 2 hari",
    benefit: "Logo di layar proyektor saat jeda acara",
  },
];

function mapKategori(kategoriAsli: string): { label: string; icon: any } {
  const k = kategoriAsli.toLowerCase();
  if (k.includes("kopi") || k.includes("minuman") || k.includes("jus")) {
    return { label: "Minuman", icon: Coffee };
  }
  if (k.includes("cetak") || k.includes("buku") || k.includes("konveksi")) {
    return { label: "Percetakan", icon: Printer };
  }
  if (k.includes("kuliner") || k.includes("roti") || k.includes("sehat")) {
    return { label: "Konsumsi", icon: Utensils };
  }
  return { label: "Jasa & Lainnya", icon: Store };
}

export default function Hero() {
  const [allSponsors, setAllSponsors] = useState<Partner[]>(defaultSponsors);
  const [activeCategory, setActiveCategory] = useState<string>("Semua");
  const [selectedRawId, setSelectedRawId] = useState<string>("umkm-01");
  const [expanded, setExpanded] = useState(false);

  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL;
    if (!apiUrl) return;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);

    fetch(`${apiUrl}/api/umkm`, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (json && Array.isArray(json.data) && json.data.length > 0) {
          const mapped: Partner[] = json.data.map((u: any, idx: number) => {
            const { label, icon } = mapKategori(u.kategori || "");
            return {
              id: String(idx + 1).padStart(2, "0"),
              rawId: u.id || `umkm-${idx + 1}`,
              category: label,
              icon,
              name: u.nama_usaha,
              location: u.jarak_kampus || "Area sekitar kampus",
              amount: Number(u.anggaran_tunai_maks || 0).toLocaleString(
                "id-ID",
              ),
              barter: u.opsi_barter || "",
              benefit:
                u.kebutuhan_promosi || "Stan promosi dan penyebutan oleh MC",
            };
          });
          setAllSponsors(mapped);
        }
      })
      .catch(() => {})
      .finally(() => clearTimeout(timer));

    return () => clearTimeout(timer);
  }, []);

  const filteredSponsors =
    activeCategory === "Semua"
      ? allSponsors
      : allSponsors.filter((item) => item.category === activeCategory);

  const sponsor =
    filteredSponsors.find((s) => s.rawId === selectedRawId) ||
    filteredSponsors[0] ||
    allSponsors[0];

  const intro = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: intro,
    offset: ["start start", "end start"],
  });
  const tilt = useTransform(scrollYProgress, [0, 0.72], [2.5, -4]);
  const float = useTransform(scrollYProgress, [0, 0.72], [0, -34]);
  const SponsorIcon = sponsor.icon;

  const categoryButtons = [
    { label: "Semua", icon: Store },
    { label: "Minuman", icon: Coffee },
    { label: "Percetakan", icon: Printer },
    { label: "Konsumsi", icon: Utensils },
    { label: "Jasa & Lainnya", icon: Store },
  ];

  return (
    <>
      <section
        ref={intro}
        id="mulai"
        className="page-container sk-intro grid items-center gap-7 lg:grid-cols-[1.15fr_1fr] lg:gap-12"
      >
        {/* Left content */}
        <div>
          <div className="mb-7 flex items-center gap-3">
            <div className="h-px w-9 bg-forest" />

            <span className="font-mono text-[11px] font-medium tracking-[0.14em] text-forest uppercase">
              Mitra acara kampus · {allSponsors.length} UMKM aktif
            </span>
          </div>

          <h1 className="font-display sk-title leading-[1.07] font-extrabold tracking-[-0.058em] text-forest">
            Cari sponsor
            <br />
            dekat kampus<span className="text-[#81a800]">.</span>
          </h1>

          <p className="mt-5 max-w-[490px] text-[17px] leading-[1.6] text-muted lg:text-lg">
            Pilih kebutuhan panitia, lihat tawaran usaha sekitar, lalu cek
            promosi yang mereka minta sebagai gantinya.
          </p>

          <div id="mitra" className="mt-7 scroll-mt-8">
            <p className="mb-3 text-sm font-semibold text-forest">
              Acara kamu butuh apa?
            </p>

            <div className="sk-options flex flex-wrap gap-2">
              {categoryButtons.map((cat) => {
                const Icon = cat.icon;
                const isActive = activeCategory === cat.label;

                return (
                  <button
                    key={cat.label}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => {
                      setActiveCategory(cat.label);
                      const firstInCat =
                        cat.label === "Semua"
                          ? allSponsors[0]
                          : allSponsors.find((s) => s.category === cat.label);
                      if (firstInCat) setSelectedRawId(firstInCat.rawId);
                      setExpanded(false);
                    }}
                    className={
                      "flex items-center gap-2 rounded-full border px-4 py-3 text-sm font-medium transition-colors duration-200 " +
                      (isActive
                        ? "border-lime bg-lime text-forest-dark"
                        : "border-border text-forest hover:border-forest")
                    }
                  >
                    <Icon size={17} strokeWidth={1.8} />
                    {cat.label}
                  </button>
                );
              })}
            </div>

            {/* Daftar pilihan mitra di kategori aktif */}
            <div className="mt-4">
              <p className="mb-2 font-mono text-[11px] tracking-[0.08em] text-muted uppercase">
                Pilih mitra ({filteredSponsors.length} usaha):
              </p>
              <div className="flex flex-wrap gap-1.5">
                {filteredSponsors.map((item) => {
                  const isChosen = item.rawId === sponsor.rawId;
                  return (
                    <button
                      key={item.rawId}
                      type="button"
                      onClick={() => {
                        setSelectedRawId(item.rawId);
                        setExpanded(false);
                      }}
                      className={
                        "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors " +
                        (isChosen
                          ? "border-forest bg-forest text-white"
                          : "border-border bg-white/70 text-muted hover:border-forest hover:text-forest")
                      }
                    >
                      {item.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <a href="#cara-kerja" className="sk-next">
              Coba simulasi barter <ArrowRight size={18} aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Interactive voucher */}
        <motion.div
          className="sk-ticket relative mx-auto w-full max-w-[420px] py-2"
          style={reduceMotion ? {} : { rotate: tilt, y: float }}
          aria-live="polite"
        >
          <AnimatePresence initial={false} mode="wait">
            <motion.article
              key={sponsor.rawId}
              initial={reduceMotion ? false : { opacity: 0, y: 18, rotate: -2 }}
              animate={{
                opacity: 1,
                y: 0,
                rotate: 0,
              }}
              exit={
                reduceMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: -14, rotate: 5 }
              }
              transition={{
                duration: reduceMotion ? 0 : 0.35,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="overflow-hidden rounded-[18px] bg-forest text-white shadow-[0_24px_45px_-24px_rgba(18,60,50,0.4)]"
            >
              {/* Voucher header */}
              <div className="flex items-center justify-between bg-lime px-6 py-4 text-forest-dark sm:px-9">
                <span className="font-display text-xl font-extrabold tracking-[-0.07em]">
                  sokong
                </span>

                <span className="font-mono text-[10px] tracking-[0.15em] uppercase">
                  Penawaran mitra
                </span>
              </div>

              {/* Voucher body */}
              <div className="px-6 pt-6 pb-7 sm:px-9">
                <div className="flex items-start justify-between gap-5">
                  <div>
                    <h2 className="font-display text-2xl leading-tight font-bold tracking-[-0.045em]">
                      {sponsor.name}
                    </h2>

                    <div className="mt-2 flex items-center gap-1.5 text-xs text-white/70">
                      <MapPin size={13} />
                      {sponsor.location}
                    </div>
                  </div>

                  <SponsorIcon
                    size={42}
                    strokeWidth={1.4}
                    className="shrink-0 text-lime"
                  />
                </div>

                <div className="mt-6">
                  <p className="mb-2 text-sm text-white/70">
                    Dukungan tunai hingga
                  </p>

                  <div className="flex items-baseline gap-2 font-display font-bold tracking-[-0.06em]">
                    <span className="text-2xl text-lime">Rp</span>

                    <span className="text-[clamp(44px,5vw,64px)] leading-none">
                      {sponsor.amount}
                    </span>
                  </div>
                </div>

                <div className="mt-6 border-t border-white/20 pt-4">
                  <p className="mb-1 text-xs text-white/65">Tambahan barter</p>

                  <p className="text-base font-medium">{sponsor.barter}</p>
                </div>

                <AnimatePresence>
                  {expanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{
                        duration: reduceMotion ? 0 : 0.25,
                      }}
                      className="overflow-hidden"
                    >
                      <div className="pt-6">
                        <p className="mb-1 text-xs text-white/65">
                          Imbalan promosi untuk mitra
                        </p>

                        <p className="text-base font-medium">
                          {sponsor.benefit}
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Perforated section */}
              <div className="ticket-divider" />

              <div className="flex items-center justify-between gap-4 px-6 py-4 sm:px-9">
                <div>
                  <div
                    className="ticket-barcode w-20 text-white/80 sm:w-24"
                    aria-hidden="true"
                  />

                  <span className="mt-1 block font-mono text-[9px] tracking-[0.18em] text-white/60">
                    SKG–2027–{sponsor.id}
                  </span>
                </div>

                <button
                  type="button"
                  aria-expanded={expanded}
                  onClick={() => setExpanded(!expanded)}
                  className="flex min-h-11 items-center gap-2 text-sm font-medium text-lime hover:underline"
                >
                  {expanded ? (
                    <>
                      Tutup detail
                      <ChevronUp size={17} />
                    </>
                  ) : (
                    <>
                      Lihat imbalan
                      <ArrowRight size={17} />
                    </>
                  )}
                </button>
              </div>
            </motion.article>
          </AnimatePresence>
        </motion.div>
      </section>
      <CampusRoute category={sponsor.category} />
      <BarterStory key={sponsor.rawId} sponsor={sponsor} />
    </>
  );
}
