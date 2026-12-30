import { useState } from "react";
import { ArrowUpRight, Check, FileText, LoaderCircle } from "lucide-react";
import { facilities, rp, type Brief, type Facility } from "./api";
import s from "./agent.module.css";

const sample: Brief = {
  event:"Festival Inovasi Kampus", location:"Malang", people:200,
  audience:"Mahasiswa, peserta seminar dan panitia", goal:"Butuh konsumsi untuk 40 panitia. Utamakan nasi atau kudapan.",
  target:300000, facilities:["mc","logo","distribusi","sosial"], use_ai:false
};

type Props = {
  start?: Brief; ai: boolean; pending: boolean; search:(data:Brief)=>void;
};

export default function BriefForm({start,ai,pending,search}:Props) {
  const [value,setValue] = useState<Brief>(()=>({...start || sample, use_ai:false}));
  const [people,setPeople] = useState(String(value.people));
  const [fileNotice,setFileNotice] = useState("");
  const change = (patch:Partial<Brief>) => setValue(prev=>({...prev,...patch}));
  return <form className={s.new} onSubmit={e=>{
    e.preventDefault();
    search({...value,people:Number(people)});
  }}>
    <fieldset className={s.fields} disabled={pending}>
      <legend className={s.sr}>Profil acara dan kebutuhan</legend>
      <label className={s.full}>Nama acara
        <input required minLength={3} maxLength={90} value={value.event}
          onChange={e=>change({event:e.target.value})}/></label>
      <label>Lokasi acara<input required minLength={2} maxLength={100} value={value.location}
        onChange={e=>change({location:e.target.value})}/></label>
      <label>Jumlah peserta<input required type="number" min="1" max="100000" value={people}
        onChange={e=>setPeople(e.target.value)}/></label>
      <label className={s.full}>Siapa yang hadir?<input required minLength={2} maxLength={140}
        value={value.audience} onChange={e=>change({audience:e.target.value})}/></label>
      <label className={s.full}>Kebutuhan acara
        <textarea required minLength={3} rows={3} maxLength={800} value={value.goal}
          onChange={e=>change({goal:e.target.value})}/></label>
      <div className={s.full}>
        <label className={s.upload}><FileText size={16}/> Isi dari proposal .txt
          <input type="file" accept=".txt,text/plain" className={s.sr} onChange={async e=>{
            const file=e.currentTarget.files?.[0];
            if (!file) return;
            if (file.size>200000 || !file.name.toLowerCase().endsWith(".txt")) {
              setFileNotice("Pilih berkas TXT hingga 200 KB.");return;
            }
            try {
              const text=(await file.text()).trim();
              if (text) change({goal:text.slice(0,800)});
              setFileNotice(text ? "Periksa teks yang diimpor, maksimal 800 karakter." : "Berkas kosong.");
            } catch {setFileNotice("Berkas tidak dapat dibaca.");}
          }}/></label>
        <small role="status">{fileNotice}</small>
      </div>
      <fieldset className={s.full}><legend>Promosi yang bisa kamu berikan</legend>
        <div className={s.chips}>{(Object.keys(facilities) as Facility[]).map(id=>{
          const on=value.facilities.includes(id);
          return <button type="button" key={id} aria-pressed={on}
            onClick={()=>change({facilities:on ? value.facilities.filter(f=>f!==id) : [...value.facilities,id]})}>
            {on && <Check size={15}/>}{facilities[id]}</button>;
        })}</div>
        <small>Pilihan ini mengikat. Mitra yang meminta fasilitas lain akan disisihkan.</small>
      </fieldset>
    </fieldset>
    <aside className={s.ticket}>
      <p className={s.tag}>Target tunai</p>
      <output htmlFor="target">{rp(value.target)}</output>
      <input id="target" type="range" aria-label="Target tunai" min="100000" max="500000" step="25000"
        disabled={pending} value={value.target} onChange={e=>change({target:e.target.valueAsNumber})}/>
      <div className={s.row}><small>Rp100.000</small><small>Rp500.000</small></div>
      <hr/>
      <div className={s.row}><span>Target per peserta</span>
        <strong>{Number(people)>0?rp(Math.round(value.target/Number(people))):"—"}</strong></div>
      <p>Produk dan voucer dihitung terpisah dari dana tunai.</p>
      {ai ? <label className={s.toggle}><input type="checkbox" checked={value.use_ai} disabled={pending}
        onChange={e=>change({use_ai:e.target.checked})}/>Gunakan Gemini</label> : null}
      <p>{value.use_ai ? "Isian dikirim ke Gemini. Gunakan data contoh tanpa informasi pribadi."
        : "Mode aturan lokal. Pencarian dan perhitungan berjalan tanpa Gemini."}</p>
      <button className={s.lime} disabled={pending} type="submit">
        {pending ? <>Mencari mitra <LoaderCircle className={s.spin} size={19}/></> :
          <>Cari paket sponsor <ArrowUpRight size={19}/></>}</button>
      <small>Hasil disimpan di riwayat. Belum ada draf yang dibagikan ke mitra.</small>
    </aside>
  </form>;
}
