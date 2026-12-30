import { useState } from "react";
import { ArrowUpRight, Check, Printer, RotateCcw, ShieldCheck } from "lucide-react";
import { facilities, labels, rp, time, type Talk, type RecordData, type Role, type Decision } from "./api";
import s from "./agent.module.css";

type Props = {
  item: RecordData; role: Role; pending: boolean; demo: boolean;
  act: (action:Decision)=>void; edit: ()=>void;
};

const steps: Record<string,string> = {
  search_partners:"Periksa kebutuhan", negotiate:"Hitung tawaran", prepare_draft:"Susun pilihan",
  fallback:"Beralih ke aturan", runding:"Rundingkan syarat", pilih:"Ajukan draf", setuju:"Catat persetujuan", revisi:"Tawar ulang",
  tolak:"Hentikan proses", terbit:"Terbitkan kesepakatan", bukti:"Catat bukti",
};

function Conversation({talk}:{talk:Talk}) {
  return <section className={s.talk}>
    <p className={s.tag}>{talk.mode==="aturan"?"Simulasi · aturan lokal":"Gemini · "+talk.mode}</p>
    <h2>{talk.agreed?"Hasil tawar-menawar":"Belum ada titik temu dengan "+talk.partner}</h2>
    <p>Kedua pihak diwakili agen AI atau aturan simulasi. Pemilik usaha belum dihubungi.</p>
    {talk.note && <p>{talk.note}</p>}
    <ol>{talk.turns.map((t,i)=><li key={i} data-by={t.by}>
      <strong>{t.by==="panitia"?"Agen panitia":"Agen "+talk.partner}</strong>
      <p>{t.message}</p>
      <small>{t.action==="mundur"?"Mundur":(t.action==="terima"?"Sepakat · ":"Usul · ")
        +rp(t.cash ?? 0)+" · "+t.facilities.map(f=>facilities[f]).join(", ")}</small>
    </li>)}</ol>
    {!talk.agreed && <p>Pilih mitra lain, coba lagi, atau ubah kebutuhan.</p>}
  </section>;
}

function Decisions({item,role,pending,act}:Props) {
  const [mode,setMode]=useState<"setuju"|"revisi"|"tolak"|null>(null);
  const offer=item.offer!;
  const max=Math.min(item.brief.target,offer.cap);
  return <>
    <div className={s.votes}>{(["panitia","mitra"] as Role[]).map(who=>
      <div key={who}><span>{who==="panitia"?"Ketua panitia":"Pemilik UMKM"}</span>
        {item.approvals.includes(who)?<strong><Check size={16}/> Setuju v{item.version}</strong>:<span>Menunggu</span>}
      </div>)}</div>
    {item.status==="menunggu" && <fieldset disabled={pending} className={s.controls}>
      {mode ? <form key={mode} className={s.decision} onSubmit={e=>{
        e.preventDefault();
        const data=new FormData(e.currentTarget);
        const note=String(data.get("note")??"").trim();
        if (mode==="setuju") act({action:"setuju"});
        else if(mode==="tolak") act({action:"tolak",note});
        else act({action:"revisi",cash:Number(data.get("cash")),note});
      }}>
        {mode==="setuju" ? <p>Setujui v{item.version} sebagai {role} untuk {rp(offer.cash)} dan barter di atas?
          Setelah kedua pihak menyetujui, versi ini terkunci.</p> :
          <>
            {mode==="revisi" && <label>Usulan tunai · maksimal {rp(max)}
              <input type="number" required min={100000} max={max} name="cash" defaultValue={offer.cash}/>
              <small>Perubahan menghapus persetujuan versi lama.</small></label>}
            <label>{mode==="tolak"?"Alasan penolakan · menutup draf":"Alasan perubahan"}
              <input name="note" required maxLength={240} pattern=".*\S.*"/></label>
          </>}
        <div className={s.buttons}><button className={s.dark} type="submit">
          {mode==="setuju"?"Ya, saya setuju":mode==="tolak"?"Tolak dan tutup":"Kirim usulan"}</button>
          <button type="button" onClick={()=>setMode(null)}>Batal</button></div>
      </form> : <div className={s.buttons}>
        {item.approvals.includes(role)?<span>Menunggu pihak lain.</span>:
          <button className={s.dark} onClick={()=>setMode("setuju")}><ShieldCheck size={18}/> Setujui v{item.version}</button>}
        {max>100000 && <button onClick={()=>setMode("revisi")}>Tawar ulang</button>}
        <button className={s.reject} onClick={()=>setMode("tolak")}>Tolak</button>
      </div>}
    </fieldset>}
  </>;
}

export default function Deal(props:Props) {
  const {item,act,pending,role,edit,demo}=props;
  const o=item.offer;
  const event=item.brief;
  return <div className={s.spread}>
    <div>
      <p className={s.tag}>{labels[item.status]} {o && "· v"+item.version}</p>
      <h1>{event.event}</h1>
      <p className={s.meta}>{event.location} · {event.people.toLocaleString("id-ID")} peserta · Target {rp(event.target)}</p>
      <p className={s.goal}>{event.goal}</p>
      {!o ? <>
        {item.talk && <Conversation talk={item.talk}/>}
        <div className={s.row}><h2>{item.options.length? "Paket yang cocok":"Belum ada paket yang cocok"}</h2>
          <button onClick={edit} className={s.edit}><RotateCcw size={15}/> Ubah kebutuhan</button></div>
        {item.options.length===0 && <p>Coba jelaskan produk yang kamu cari atau periksa fasilitas yang tersedia.</p>}
        {item.options.map((p,i)=><article className={s.option} key={p.id}>
          <small className={s.tag}>{i===0?"Rekomendasi utama":"Alternatif 0"+i}</small>
          <h3>{p.name}</h3>
          <p>Cocok untuk {p.hits.join(", ")}{p.audience_hits.length>0?" · Audiens: "+p.audience_hits.join(", "):""}</p>
          <div className={s.amount}>{rp(p.cash)} <small>≈ {rp(p.per_person)} / peserta</small></div>
          <p>{p.gap>0 ? "Di bawah target "+rp(p.gap)+" karena batas tunai mitra." : "Target tunai masih dalam batas mitra."} Angka ini batas atas sebelum tawar-menawar.</p>
          <dl><dt>Barter</dt><dd>{p.barter}</dd><dt>Imbalan</dt><dd>{p.return_for}</dd></dl>
          <button className={s.dark} disabled={pending} onClick={()=>act({action:"pilih",partner_id:p.id})}>
            {pending?"Agen sedang berunding…":<>Rundingkan dengan mitra <ArrowUpRight size={17}/></>}</button>
        </article>)}
        {item.options.length>0 && <p className={s.hint}>Agen panitia dan agen mitra akan menawar syarat. Setelah sepakat, pilihan terkunci. Data acara dan draf akan tampil di ruang mitra terpilih. Cek jumlah barang bersama mitra sebelum setuju.</p>}
        {item.blocked.length>0 && <section className={s.blocked}><h3>Fasilitas yang belum tersedia</h3>
          {item.blocked.map(p=><p key={p.name}>{p.name} membutuhkan {p.missing.map(id=>facilities[id]).join(", ")}.</p>)}
        </section>}
      </> : <>
        <article className={s.option}>
          <small className={s.tag}>{demo?"Uji coba · ":""}{item.status==="terbit"?"Kesepakatan":"Draf"} · {item.id.slice(0,8).toUpperCase()}</small>
          <h2>{o.name}</h2>
          <div className={s.amount}>{rp(o.cash)} <small>≈ {rp(o.per_person)} / peserta</small></div>
          <dl><dt>Barter</dt><dd>{o.barter}</dd><dt>Imbalan</dt><dd>{o.return_for}</dd></dl>
          {item.status==="ditolak"?<p>Draf ditutup. Lihat alasannya di riwayat aktivitas.</p>:
            <Decisions {...props} key={item.rev}/>}
        </article>
        {item.talk && <Conversation talk={item.talk}/>}
        {item.status==="terbit" && <>
          <button type="button" className={s.dark} onClick={()=>window.print()}><Printer size={17}/> Cetak / simpan PDF</button>
          <section className={s.proof}><h2>Bukti promosi</h2>
            <p>Bagikan tautan HTTPS yang dapat diakses oleh mitra. Tautan hanya dicatat, isinya belum diverifikasi.</p>
            {item.evidence.map((proof,i)=><div key={proof.label}>
              <strong>{proof.label}</strong>
              {proof.link && <a target="_blank" rel="noopener noreferrer" href={proof.link}>Buka bukti ↗</a>}
              {role==="panitia" ? <form onSubmit={e=>{
                e.preventDefault();
                act({action:"bukti",index:i,link:String(new FormData(e.currentTarget).get("link"))});
              }}><input required name="link" type="url" pattern="https://.+" defaultValue={proof.link || ""}
                 aria-label={proof.label} placeholder="https://…"/>
                 <button className={s.dark} disabled={pending}>Simpan</button></form>:
                 !proof.link && <p>Menunggu tautan dari panitia.</p>}
            </div>)}
          </section>
        </>}
      </>}
    </div>
    <aside className={s.ledger}>
      <p className={s.tag}>{item.mode==="aturan"?"Simulasi · aturan lokal":"Gemini · "+item.mode}</p>
      <h2>Jejak aktivitas</h2>
      <ol>{item.log.map((entry,i)=><li key={i}>
        <time dateTime={entry.at}>{time(entry.at)}</time>
        <h3>{steps[entry.action] || entry.action}</h3>
        <p>{entry.summary}</p><code>{entry.action}</code>
      </li>)}</ol>
    </aside>
  </div>;
}
