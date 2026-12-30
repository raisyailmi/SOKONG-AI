"use client";

import { useState, useEffect, useRef } from "react";
import { Search, ArrowDown, ArrowRight, MapPin, ArrowUpRight } from "lucide-react";
import BarterStory from "@/components/landing/BarterStory";
import examples from "./mitra.json";
import Negotiation from "./Negotiation";
import s from "./dashboard.module.css";

const api = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "");
type Partner = (typeof examples)[number];

function category(partner: Partner) {
  const kind = partner.kategori.toLowerCase();
  if (/cetak|fotokopi|buku|konveksi/.test(kind)) return "Percetakan";
  if (/\b(kopi|minuman|jus|teh)\b/.test(kind)) return "Minuman";
  if (/kuliner|roti|makanan|sehat/.test(kind)) return "Konsumsi";
  return "Jasa & lainnya";
}

function valid(p: Partner) {
  return p && [p.nama_usaha, p.id, p.kategori, p.jarak_kampus, p.opsi_barter, p.kebutuhan_promosi].every(v => typeof v === "string")
    && Number.isFinite(p.anggaran_tunai_maks) && p.anggaran_tunai_maks >= 0;
}

export default function Explorer() {
  const [catalog, setCatalog] = useState<Partner[]>(examples);
  const [source, setSource] = useState(api ? "loading" : "local");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("Semua");
  const [selection, setSelection] = useState("");
  const detail = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!api) return;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    let active = true;
    async function load() {
      try {
        const response = await fetch(api + "/api/umkm", { signal: controller.signal });
        if (!response.ok) throw new Error();
        const { data } = await response.json();
        if (!Array.isArray(data) || !data.every(valid)) throw new Error();
        if (active) {
          setCatalog(data);
          setSource("server");
        }
      } catch {
        if (active) setSource("offline");
      } finally { clearTimeout(timer); }
    }
    load();
    return () => { active = false; controller.abort(); clearTimeout(timer); };
  }, []);

  const search = query.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  const results = catalog.filter(p => (filter === "Semua" || category(p) === filter) &&
    (" " + [p.nama_usaha, p.kategori, p.opsi_barter].join(" ").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ")).includes(" " + search));
  const current = results.find(p => p.id === selection) ?? results[0];
  const amount = current?.anggaran_tunai_maks.toLocaleString("id-ID");

  return <>
    <section className={s.workspace} id="mitra" aria-labelledby="cari">
      <p className={s.label}>Ruang panitia</p>
      <h1 id="cari">Cari mitra acara.</h1>
      <div className={s.filters}>
        <label><Search size={20}/><input type="search" placeholder="Cari usaha, produk, atau jasa" aria-label="Cari usaha, produk, atau jasa"
          value={query} onChange={e=>setQuery(e.target.value)} /></label>
        <select aria-label="Kategori" value={filter} onChange={e=>setFilter(e.target.value)}>
          {["Semua","Minuman","Percetakan","Konsumsi","Jasa & lainnya"].map(v =>
            <option key={v} value={v}>{v === "Semua" ? "Semua kategori" : v}</option>)}
        </select>
        <span role="status">{results.length} mitra · {source === "server" ? "Data server" :
          source === "loading" ? "Memuat server…" : source === "offline" ? "Server tidak tersedia, pakai contoh" : "Data contoh"}</span>
      </div>
      {current ? <div className={s.split}>
        <div className={s.list} role="group" aria-label="Hasil pencarian">
          {results.map(p => <button key={p.id} aria-pressed={p.id === current.id}
            onClick={() => {
              setSelection(p.id);
              if (matchMedia("(max-width: 760px)").matches) {
                detail.current?.focus({preventScroll:true});
                detail.current?.scrollIntoView({block:"start"});
              }
            }}>
            <span>{p.nama_usaha}<small>{p.kategori}</small></span><ArrowRight size={18}/>
          </button>)}
        </div>
        <article className={s.details} ref={detail} tabIndex={-1}>
          <p className={s.label}>Potensi dukungan</p>
          <h2>{current.nama_usaha}</h2>
          <span className={s.place}><MapPin size={16}/>{current.jarak_kampus}</span>
          <dl>
            <dt>Batas tunai</dt><dd>Rp{amount}</dd>
            <dt>Barter</dt><dd>{current.opsi_barter}</dd>
            <dt>Imbalan promosi</dt><dd>{current.kebutuhan_promosi}</dd>
          </dl>
          <div className={s.actions}>
            {api && source === "server" && <Negotiation key={current.id} base={api} id={current.id} name={current.nama_usaha}/>}
            <a href="#hitung">Coba hitung per peserta <ArrowDown size={16}/></a>
            <a href="#tukar">Proposal &amp; draf surat <ArrowDown size={16}/></a>
            <a className={s.back} href="#mitra">Kembali ke daftar <ArrowUpRight size={16}/></a>
          </div>
        </article>
      </div> : <div className={s.empty}>
        <p>{catalog.length ? "Tidak ada mitra yang sesuai dengan pencarianmu." : "Belum ada mitra di server."}</p>
        {catalog.length > 0 && <button onClick={()=>{setQuery("");setFilter("Semua");}}>Tampilkan semua mitra</button>}
      </div>}
    </section>
    {current && <BarterStory key={current.id} sponsor={{
      id: current.id.replace(/^umkm-/, ""),
      rawId: current.id,
      name: current.nama_usaha,
      amount,
      barter: current.opsi_barter,
      benefit: current.kebutuhan_promosi,
    }}/>}
  </>;
}
