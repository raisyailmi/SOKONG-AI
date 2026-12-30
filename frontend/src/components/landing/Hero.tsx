"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowDown, ArrowUpRight, RotateCw, Store } from "lucide-react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import Coffee from "./Coffee";
import CampusRoute from "./CampusRoute";
import s from "./Hero.module.css";

function Ticket() {
  const [reverse, setReverse] = useState(false);
  return (
    <button type="button" className={s.flip} aria-pressed={reverse}
      aria-label={reverse ? "Balik tiket untuk melihat penawaran" : "Balik tiket untuk melihat imbalan promosi"}
      aria-describedby="tiket" onClick={() => setReverse(!reverse)}>
      <span className={s.foil} id="tiket">
        <span className={s.ticket} aria-hidden={reverse}>
          <span className={s.main}>
            <span className={s.number}>Contoh penawaran</span>
            <strong>Kopi Sudut Kampus</strong>
            <span className={s.cap}>Dukungan hingga</span>
            <b>Rp300.000</b>
            <span className={s.trade}>+ 20 gelas kopi<br/>+ 50 voucer diskon 50%</span>
            <Coffee />
          </span>
          <span className={s.stub} aria-hidden="true"><span>SKG  ·  001</span><i/></span>
        </span>
        <span className={s.ticket + " " + s.reverse} aria-hidden={!reverse}>
          <span className={s.main}>
            <span className={s.number}>Contoh imbalan promosi</span>
            <strong>Kopi Sudut Kampus</strong>
            <Store className={s.store} strokeWidth={1.4} />
            <span className={s.cap}>Panitia menyediakan</span>
            <b>Stan 2 × 2 m</b>
            <span className={s.trade}>+ Penyebutan nama kedai<br/>oleh pembawa acara</span>
          </span>
          <span className={s.stub} aria-hidden="true"><span>SKG  ·  001</span><i/></span>
        </span>
      </span>
      <span className={s.turn}><RotateCw size={17}/>{reverse ? "Lihat penawaran" : "Balik tiket"}</span>
    </button>
  );
}

export default function Hero() {
  const wrap = useRef<HTMLElement>(null);
  const quiet = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: wrap, offset: ["start start", "end start"] });
  const rotate = useTransform(scrollYProgress, [0, 0.75], [-7, 6]);
  const y = useTransform(scrollYProgress, [0, 0.75], [0, 46]);

  return (
    <section ref={wrap} className={s.hero} aria-labelledby="judul">
      <div className={s.inner}>
        <div className={s.copy}>
          <h1 id="judul">Cari sponsor.<br/>Biar AI bantu<br/><em>negosiasi.<svg aria-hidden="true" viewBox="0 0 390 30" preserveAspectRatio="none">
            <path d="M6 23Q164 -4 384 16" stroke="var(--lime)" strokeWidth="13" fill="none"/>
          </svg></em></h1>
          <p>Tukar ruang stan dengan 20 gelas kopi untuk panitia. Simulasikan tawaranmu sebelum menghubungi UMKM di sekitar kampus.</p>
          <div className={s.actions}>
            <Link href="/dashboard" className={s.primary}>Mulai cari sponsor <ArrowUpRight size={20}/></Link>
            <a href="#cara-kerja" className={s.secondary}>Lihat cara kerja <ArrowDown size={17}/></a>
          </div>
        </div>
        <div className={s.display}>
          <motion.div className={s.tilt} style={quiet ? {} : { rotate, y }}>
            <Ticket />
          </motion.div>
        </div>
      </div>
      <CampusRoute category="Minuman"/>
    </section>
  );
}
