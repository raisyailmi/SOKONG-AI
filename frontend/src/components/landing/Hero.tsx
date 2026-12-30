"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { RotateCw, Store } from "lucide-react";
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
          <h1 id="judul">Cari sponsor UMKM untuk acara kampus</h1>
          <p>Isi kebutuhan acaramu. Agen AI mencari mitra yang cocok dan menyimulasikan tawar-menawarnya sebelum kamu menghubungi UMKM.</p>
          <div className={s.actions}>
            <Link href="/dashboard" className={s.primary}>Cari sponsor</Link>
            <a href="#cara-kerja" className={s.secondary}>Lihat cara kerja</a>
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
