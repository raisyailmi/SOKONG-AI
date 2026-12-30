"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { ArrowRight, CircleHelp, Minimize2, X } from "lucide-react";
import { fly } from "./flight";
import s from "./Mascot.module.css";

const tips = [
  ["judul","Mau cari sponsor?", "Coba ubah jumlah peserta di demo. Lihat berapa kotak nasi yang bisa didukung mitra.", "Coba demo", "/dashboard/demo"],
  ["cara-kerja","Tulis jumlahnya juga", "Misalnya, “40 kotak nasi, 2 spanduk”. Pisahkan dengan koma supaya tiap kebutuhan mendapat paket sendiri.", "Lihat negosiasi", "#negosiasi"],
  ["negosiasi","Tawaran kurang?", "Coba tambahkan promosi yang bisa kamu penuhi, seperti logo di poster atau sebutan MC.", "Lihat persetujuan", "#keputusan"],
  ["keputusan","Cek versi draf", "Setelah ada perubahan, panitia dan UMKM perlu menyetujui versi terbaru bersama.", "Buka ruang sponsor", "/dashboard"],
  ["manfaat","Siapkan bukti promosi", "Simpan foto stan, rekaman MC, atau tautan unggahan agar mitra bisa meninjau hasilnya.", "Baca FAQ", "#faq"],
  ["faq","Belum punya kode?", "Kamu bisa mencoba dua peran di demo. Semua keputusan latihan hanya berlaku di halaman itu.", "Mulai latihan", "/dashboard/demo"]
];

export default function Mascot() {
  const guide=useRef<HTMLElement>(null);
  const canvas=useRef<HTMLCanvasElement>(null);
  const button=useRef<HTMLButtonElement>(null);
  const [open,setOpen]=useState(false);
  const [mini,setMini]=useState(false);
  const [step,setStep]=useState(0);
  const quiet=useReducedMotion();
  useEffect(()=>{
    if(quiet || mini || !canvas.current) return;
    const el=canvas.current;
    const controller=new AbortController();
    import("./mascotScene").then(({mount})=>{
      if(!controller.signal.aborted) return mount(el,controller.signal);
    }).catch(()=>{el.style.backgroundImage="";});
    return ()=>controller.abort();
  },[quiet,mini]);

  useEffect(()=>{
    const sections=tips.map(([id])=>document.getElementById(id));
    function update(){
      let index=0;
      sections.forEach((el,i)=>{if(el && el.getBoundingClientRect().top<innerHeight*.52) index=i;});
      setStep(index);
    }
    update();
    window.addEventListener("scroll",update,{passive:true});
    window.addEventListener("resize",update);
    return ()=>{window.removeEventListener("scroll",update);window.removeEventListener("resize",update);};
  },[]);
  useEffect(()=>{
    if(!guide.current || quiet || open || mini) return;
    return fly(guide.current);
  },[quiet,open,mini]);
  const [,title,body,label,href]=tips[step];
  function close(){setOpen(false);button.current?.focus();}
  return <aside ref={guide} className={s.guide} data-flying={!quiet && !open && !mini}
    data-step={step} aria-label="Panduan Sokong"
    onKeyDown={e=>{if(e.key==="Escape") close();}}
    onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget)) setOpen(false);}}>
    {!quiet && !mini && !open && <svg className={s.trail} aria-hidden="true"><path/></svg>}
    <button ref={button} type="button" className={mini?s.mini:s.bee}
      aria-label={mini?"Tampilkan maskot":open?"Tutup panduan":"Buka panduan Sokong"}
      aria-controls="tips-sokong" aria-expanded={open}
      onClick={()=>{setMini(false);setOpen(!open);}}>
      {mini?<CircleHelp size={23}/>:<>
        <canvas width={320} height={320} ref={canvas} aria-hidden="true" />
        <span>{["Tanya aku","01 · Cari","02 · Tawar","03 · Sepakat","Manfaat","FAQ"][step]}</span>
      </>}
    </button>
    <div hidden={!open} id="tips-sokong" className={s.tip}>
      <button type="button" className={s.close} onClick={close} aria-label="Tutup"><X size={18}/></button>
      <strong>{title}</strong><p>{body}</p>
      <Link href={href} onClick={()=>setOpen(false)}>{label}<ArrowRight size={16}/></Link>
      <button className={s.hide} type="button" onClick={()=>{close();setMini(true);}}>
        <Minimize2 size={14}/> Kecilkan maskot
      </button>
    </div>
  </aside>;
}
