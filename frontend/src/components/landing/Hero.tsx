"use client";

import { useRef, useState } from "react";
import BarterStory from "./BarterStory";
import CampusRoute from "./CampusRoute";

import {
    Coffee,
    Printer,
    Utensils,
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

const sponsors = [
    {
        id: "01",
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
        category: "Percetakan",
        icon: Printer,
        name: "Cetak Kilat Mahasiswa",
        location: "150 m dari Fakultas Teknik",
        amount: "150.000",
        barter: "3 spanduk dan 100 sertifikat",
        benefit: "Logo di spanduk dan unggahan Instagram",
    },
    {
        id: "03",
        category: "Konsumsi",
        icon: Utensils,
        name: "Ayam Geprek Juara Kos",
        location: "300 m dari area asrama",
        amount: "250.000",
        barter: "40 nasi kotak untuk panitia",
        benefit: "Penyebutan oleh pembawa acara dan pembagian brosur",
    },
];

export default function Hero() {
    const [selected, setSelected] = useState(0);
    const [expanded, setExpanded] = useState(false);

    const reduceMotion = useReducedMotion();

    const sponsor = sponsors[selected];
    const intro = useRef<HTMLElement>(null);
    const { scrollYProgress } = useScroll({
        target: intro, offset: ["start start", "end start"],
    });
    const tilt = useTransform(scrollYProgress, [0, 0.72], [2.5, -4]);
    const float = useTransform(scrollYProgress, [0, 0.72], [0, -34]);
    const SponsorIcon = sponsor.icon;

    return (
        <>
        <section ref={intro}
            id="mulai"
            className="page-container sk-intro grid items-center gap-7 lg:grid-cols-[1.15fr_1fr] lg:gap-12"
        >
            {/* Left content */}

            <div>
                <div className="mb-7 flex items-center gap-3">
                    <div className="h-px w-9 bg-forest" />

                    <span className="font-mono text-[11px] font-medium tracking-[0.14em] text-forest uppercase">
                        Mitra acara kampus
                    </span>
                </div>

                <h1 className="font-display sk-title leading-[1.07] font-extrabold tracking-[-0.058em] text-forest">
                    Cari sponsor
                    <br />
                    dekat kampus<span className="text-[#81a800]">.</span>
                </h1>

                <p className="mt-5 max-w-[490px] text-[17px] leading-[1.6] text-muted lg:text-lg">
                    Pilih kebutuhan panitia, lihat tawaran usaha sekitar, lalu cek promosi yang mereka minta sebagai gantinya.
                </p>

                <div id="mitra" className="mt-7 scroll-mt-8">
                    <p className="mb-3 text-sm font-semibold text-forest">
                        Acara kamu butuh apa?
                    </p>

                    <div className="sk-options flex flex-wrap gap-2">
                        {sponsors.map((item, index) => {
                            const Icon = item.icon;
                            const isActive = selected === index;

                            return (
                                <button
                                    key={item.id}
                                    type="button"
                                    aria-pressed={isActive}
                                    onClick={() => {
                                        setSelected(index);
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
                                    {item.category}
                                </button>
                            );
                        })}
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
                        key={sponsor.id}
                        initial={
                            reduceMotion
                                ? false
                                : { opacity: 0, y: 18, rotate: -2 }
                        }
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
                                Contoh penawaran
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
                                    <span className="text-2xl text-lime">
                                        Rp
                                    </span>

                                    <span className="text-[clamp(44px,5vw,64px)] leading-none">
                                        {sponsor.amount}
                                    </span>
                                </div>
                            </div>

                            <div className="mt-6 border-t border-white/20 pt-4">
                                <p className="mb-1 text-xs text-white/65">
                                    Tambahan barter
                                </p>

                                <p className="text-base font-medium">
                                    {sponsor.barter}
                                </p>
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
        <BarterStory key={sponsor.id} sponsor={sponsor} />
        </>
    );
}
