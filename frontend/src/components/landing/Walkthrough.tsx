"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { ArrowDown, ArrowUpRight, Check, Coffee, FileText, Printer, Utensils, Clock3 } from "lucide-react";
import s from "./Walkthrough.module.css";

const chapters = [
  {
    id: "cara-kerja", label: "Cari sponsor",
    title: "Satu acara, banyak pintu.",
    text: "Panitia butuh 20 gelas kopi. Mengirim proposal ke setiap usaha di sekitar kampus makan waktu, apalagi kalau belum tahu apa yang bisa ditukar.",
  },
  {
    id: "kebutuhan", label: "Pilih mitra",
    title: "Mulai dari yang dibutuhkan.",
    text: "Cari usaha yang menawarkan minuman, lalu bandingkan dukungan dan promosi yang diminta. Untuk acara ini, kedai kopi punya paket yang pas.",
  },
  {
    id: "negosiasi", label: "Simulasi negosiasi",
    title: "Apa imbalannya?",
    text: "AI menyimulasikan tawar-menawar sebelum kamu menghubungi mitra. Misalnya, apakah 20 gelas kopi dan 50 voucer sepadan dengan ruang untuk satu stan?",
  },
  {
    id: "keputusan", label: "Tinjau bersama",
    title: "Keputusan ada di tanganmu.",
    text: "Periksa lagi nilai tunai, jumlah produk dan janji promosi. Bahas drafnya dengan pemilik usaha sebelum menyetujui apa pun.",
  },
];

function Scene({ index }: { index: number }) {
  if (index === 0) return (
    <div className={s.pile}>
      {[0, 1, 2].map(n => <div key={n} aria-hidden={n !== 2} className={s.letter}>
        <FileText size={31} strokeWidth={1.5} />
        <small>Panitia festival kampus</small>
        <strong>Proposal kerja sama</strong>
        <i/><i/><i/>
        <span><Clock3 size={15}/> Menunggu balasan</span>
      </div>)}
    </div>
  );
  if (index === 1) return (
    <div className={s.match}>
      <small>Kebutuhan · 20 gelas kopi</small>
      <div><Printer/> Cetak Kilat Mahasiswa</div>
      <div><Coffee/> Kopi Sudut Kampus <Check/></div>
      <div><Utensils/> Ayam Geprek Juara Kos</div>
    </div>
  );
  if (index === 2) return (
    <div className={s.messages}>
      <div><small>Panitia</small>Bisa bantu 20 gelas kopi untuk panitia?</div>
      <div><small>Kopi Sudut Kampus</small>Bisa. Kami juga punya 50 voucer. Ada ruang untuk stan 2 × 2 meter?</div>
      <div><small>Panitia</small>Ada. Nama kedai juga bisa kami sebut saat pembukaan.</div>
    </div>
  );
  return (
    <div className={s.draft}>
      <small>Contoh draf · SKG 001</small>
      <b>Festival Kampus ×<br/> Kopi Sudut Kampus</b>
      <p>20 gelas kopi dan 50 voucer diskon 50%</p>
      <p>Stan 2 × 2 m dan promosi saat pembukaan</p>
      <strong>Untuk ditinjau</strong>
    </div>
  );
}

export default function Walkthrough() {
  const wrap = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const quiet = useReducedMotion();

  useEffect(() => {
    const items = Array.from(wrap.current?.querySelectorAll("section") ?? []);
    const wide = matchMedia("(min-width: 901px) and (min-height: 620px)");
    // Read positions once per frame. Anchor links, reverse scrolling and rapid jumps all work.
    let frame = 0;
    function measure() {
      frame = 0;
      if (!wide.matches || quiet) return;
      const center = window.innerHeight / 2;
      const active = items.findIndex(item => item.getBoundingClientRect().bottom > center);
      setStep(active < 0 ? items.length - 1 : active);
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(measure);
    }
    measure();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(frame);
    };
  }, [quiet]);

  return (
    <div className={s.story} ref={wrap}>
      <div className={s.inner}>
        <div>
          {chapters.map(({id, label, title, text}, i) => (
            <section key={id} id={id} className={s.chapter}>
              <div>
                <small>0{i+1} / 04 &nbsp; {label}</small>
                <h2>{title}</h2>
                <p>{text}</p>
                <div className={s.inline}><Scene index={i} /></div>
                {i + 1 < chapters.length
                  ? <a href={"#" + chapters[i+1].id}>{chapters[i+1].label} <ArrowDown size={16}/></a>
                  : <Link href="/dashboard">Coba sendiri <ArrowUpRight size={17}/></Link>}
              </div>
            </section>
          ))}
        </div>
        <div className={s.stage}>
          <div className={s.visual}>
            <AnimatePresence initial={false} mode="wait">
              <motion.div className={s.layer} key={step}
                initial={{opacity:0, y:36, rotate:3}}
                animate={{opacity:1, y:0, rotate:0}}
                exit={{opacity:0, y:-30, rotate:-3}}
                transition={{duration:quiet ? 0 : .25, ease:"easeOut"}}>
                <Scene index={step}/>
              </motion.div>
            </AnimatePresence>
          </div>
          <div className={s.progress} aria-hidden="true">
            {chapters.map((part, i) => <i data-past={step >= i} key={part.id}/>)}
          </div>
        </div>
      </div>
    </div>
  );
}
