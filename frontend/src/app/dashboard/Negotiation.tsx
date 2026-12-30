import { useRef, useState, type FormEvent } from "react";
import { X, ArrowUpRight } from "lucide-react";
import s from "./dashboard.module.css";

type Result = {
  mitra_terpilih: { nama_usaha: string };
  paket_hemat: { nama_paket: string; nilai_setara: string; rincian: string }[];
  riwayat_tawar_menawar: { pihak: string; pesan: string }[];
  draf_surat: { kewajiban_sponsor: string; hak_sponsor: string };
  daftar_bukti_promosi: string[];
};

export default function Negotiation({base,id,name}: {base:string;id:string;name:string}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const request = useRef<AbortController | null>(null);
  const [result, setResult] = useState<Result>();
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (request.current) return;
    const fields = new FormData(event.currentTarget);
    const abort = new AbortController();
    request.current = abort;
    const timer = setTimeout(() => abort.abort(), 60000);
    setBusy(true);
    setError(false);
    try {
      const response = await fetch(base + "/api/negosiasi", {
        method:"POST", headers:{"Content-Type":"application/json"}, signal:abort.signal,
        body:JSON.stringify({...Object.fromEntries(fields), estimasi_peserta:Number(fields.get("estimasi_peserta")), id_umkm_pilihan:id}),
      });
      if (!response.ok) throw new Error();
      const data: Result = await response.json();
      if (data.mitra_terpilih.nama_usaha !== name ||
        !data.paket_hemat.every(p=>[p.nama_paket,p.nilai_setara,p.rincian].every(v=>typeof v==="string")) ||
        !data.riwayat_tawar_menawar.every(p=>typeof p.pihak==="string" && typeof p.pesan==="string") ||
        !data.daftar_bukti_promosi.every(v=>typeof v==="string") ||
        typeof data.draf_surat.hak_sponsor!=="string" || typeof data.draf_surat.kewajiban_sponsor!=="string") throw new Error();
      if (request.current === abort) setResult(data);
    } catch {
      if (request.current === abort) setError(true);
    } finally {
      clearTimeout(timer);
      if (request.current === abort) { request.current=null; setBusy(false); }
    }
  }

  return <>
    <button onClick={()=>dialog.current?.showModal()}>Simulasikan negosiasi <ArrowUpRight size={17}/></button>
    <dialog className={s.dialog} ref={dialog} aria-labelledby="judul-dialog" onClose={()=>{
      request.current?.abort();request.current=null;setBusy(false);setError(false);
    }}>
      <div><h2 id="judul-dialog">{name}</h2>
        <button aria-label="Tutup" onClick={()=>dialog.current?.close()}><X/></button>
      </div>
      <p>Simulasi dari server dapat memakai contoh cadangan. Tidak ada pesan yang dikirim ke UMKM.</p>
      <form hidden={!!result} onSubmit={submit}>
        <label>Nama acara<input name="nama_acara" required maxLength={90} pattern=".*\S.*" /></label>
        <label>Jumlah peserta<input name="estimasi_peserta" type="number" min="1" max="100000" defaultValue="200" required/></label>
        <label>Lokasi<input name="lokasi_acara" required maxLength={120} pattern=".*\S.*" /></label>
        <label>Kebutuhan panitia<input name="kebutuhan_panitia" required maxLength={350} pattern=".*\S.*" /></label>
        <p>Gunakan data contoh. Formulir akan diproses oleh server tim dan dapat diteruskan ke Gemini.</p>
        {error && <p role="alert">Simulasi gagal. Cek koneksi atau coba lagi.</p>}
        <button disabled={busy}>{busy ? "Menyusun paket…" : "Jalankan simulasi"}</button>
      </form>
      {result && <section>
        {result.paket_hemat.map((p,i)=><p key={i}><b>{p.nama_paket} · {p.nilai_setara}</b><br/>{p.rincian}</p>)}
        <h3>Contoh percakapan</h3>
        {result.riwayat_tawar_menawar.map((p,i)=><p key={i}><b>{p.pihak}</b> {p.pesan}</p>)}
        <h3>Draf untuk ditinjau</h3>
        <p>{result.draf_surat.kewajiban_sponsor}</p><p>{result.draf_surat.hak_sponsor}</p>
        <h3>Bukti promosi</h3>
        <ul>{result.daftar_bukti_promosi.map((v,i)=><li key={i}>{v}</li>)}</ul>
        <button onClick={()=>{setResult(undefined);dialog.current?.scrollTo(0,0)}}>Ubah data acara</button>
      </section>}
    </dialog>
  </>;
}
