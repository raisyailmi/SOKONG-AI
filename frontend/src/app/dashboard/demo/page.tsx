"use client";

import { useState } from "react";
import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import { rp } from "../api";
import s from "../agent.module.css";

export default function Demo() {
  const [people,setPeople]=useState(200);
  const [extra,setExtra]=useState(false);
  const [step,setStep]=useState(0);
  const base=people*490;
  const exposure=base+(extra?people*270:0);
  const qty=Math.min(40,Math.floor(exposure*1.5/15000));
  const initial=Math.min(40,Math.floor(base*1.5/15000));
  const reset=()=>{setStep(0);setExtra(false);setPeople(200);};
  return <><Navbar workspace/><main id="utama" className={s.workspace}>
    <div className={s.tabs}><Link href="/dashboard">← Ruang sponsor</Link>
      <button onClick={reset}>Ulangi demo</button></div>
    <h1>Bisakah sponsor menutup konsumsi?</h1>
    <p className={s.meta}>Latihan interaktif dengan tarif contoh. Tanpa Gemini, penyimpanan, atau pengiriman ke mitra.</p>
    <div className={s.spread}>
      <section>
        <h2>Festival kampus · 40 kotak nasi</h2>
        <article className={s.option}>
          <label>Jumlah peserta · <strong>{people}</strong>
            <input className={s.slider} type="range" min={100} max={800} step={25}
              value={people} disabled={step>0} onChange={e=>setPeople(e.target.valueAsNumber)}/></label>
          <h3>Agen panitia</h3>
          <p>Kami menawarkan sebutan MC dan pembagian brosur untuk mendukung konsumsi panitia.</p>
          <h3>Agen Ayam Geprek Juara Kos</h3>
          <p>Kami bisa menyediakan {initial} kotak. Setiap kotak bernilai Rp15.000.</p>
          <label className={s.demoLink}><input type="checkbox" checked={extra} disabled={step>0}
            onChange={e=>setExtra(e.target.checked)}/> Tambahkan logo dan unggahan media sosial</label>
          {extra && <p>Nilai promosi naik {rp(people*270)}. Mitra kini bisa menyediakan {qty} kotak.</p>}
        </article>
      </section>
      <aside className={s.ticket} aria-live="polite">
        <span>{["Usulan awal","Menunggu pemilik UMKM","Disetujui kedua peran"][step]}</span>
        <output>{qty} dari 40 kotak</output>
        <div className={s.row}>Nilai promosi<strong>{rp(exposure)}</strong></div>
        <div className={s.row}>Nilai barter<strong>{rp(qty*15000)}</strong></div>
        <p>Dukungan dibatasi 1,5 kali nilai promosi. Sisa kebutuhan {40-qty} kotak.</p>
        {step<2 ? <button className={s.lime} onClick={()=>setStep(step+1)}>
          Setujui sebagai {step===0?"panitia":"UMKM"}</button> :
          <><strong>Bukti yang perlu disiapkan</strong>
          <p>Rekaman MC dan foto pembagian brosur{extra?", foto logo dan tautan unggahan":""}.</p>
          <button className={s.lime} onClick={reset}>Coba skenario lain</button></>}
        {step===1 && <button className={s.back} onClick={()=>setStep(0)}>Tawar ulang</button>}
      </aside>
    </div>
  </main></>;
}
