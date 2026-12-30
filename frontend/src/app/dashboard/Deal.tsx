import { useState } from "react";
import { Check, Printer, RotateCcw } from "lucide-react";
import { facilities, labels, rp, time, type Talk, type Facility, type Offer, type RecordData, type Role, type Value, type Decision } from "./api";
import s from "./agent.module.css";

type Props = {
  item: RecordData; role: Role; pending: boolean; demo: boolean;
  act: (action:Decision)=>void; edit: (remaining?:string)=>void;
  siblings: RecordData[]; open: (id:string)=>void;
};

const steps: Record<string,string> = {
  validasi:"Bukti diterima", perbaiki:"Perbaikan bukti", selesai:"Kerja sama selesai",
  split_needs:"Pecah kebutuhan", search_partners:"Periksa kebutuhan", negotiate:"Hitung tawaran", prepare_draft:"Susun pilihan",
  fallback:"Beralih ke aturan", runding:"Rundingkan syarat", pilih:"Ajukan draf", setuju:"Catat persetujuan", revisi:"Tawar ulang",
  tolak:"Hentikan proses", terbit:"Terbitkan kesepakatan", bukti:"Catat bukti",
};

const engine = (mode:string) => mode==="aturan" ? "Aturan lokal, tanpa Gemini" : "Gemini, "+mode;

// Nama fungsi di backend yang dipanggil agen. Langkah manusia tidak punya nama fungsi.
const tools = ["split_needs","search_partners","negotiate","prepare_draft"];

function balance(ratio:number) {
  return ratio<66 ? "Dukungan UMKM melewati 1,5 kali nilai promosi. Kurangi barang atau tunai."
    : ratio>140 ? "Nilai promosi lebih besar daripada dukungan UMKM. Ada ruang meminta dukungan lebih."
    : "Adil. Dukungan UMKM tidak lebih dari 1,5 kali nilai promosi.";
}

function Valuation({value,cash}:{value:Value; cash:number}) {
  return <details className={s.value}>
    <summary>Perkiraan nilai: promosi {rp(value.exposure_total)}, dukungan {rp(value.support_total)}</summary>
    <dl>
      {(Object.entries(value.exposure) as [Facility,number][]).map(([id,n])=>
        <div key={id}><dt>{facilities[id]}</dt><dd>{rp(n)}</dd></div>)}
      <div><dt><strong>UMKM menerima promosi</strong></dt><dd><strong>{rp(value.exposure_total)}</strong></dd></div>
      <div><dt>Tunai</dt><dd>{rp(cash)}</dd></div>
      {value.goods.map(g=><div key={g.item}><dt>{g.item}, {g.qty} × {rp(g.unit)}</dt><dd>{rp(g.amount)}</dd></div>)}
      <div><dt><strong>UMKM memberi dukungan</strong></dt><dd><strong>{rp(value.support_total)}</strong></dd></div>
    </dl>
    <p>{balance(value.ratio)}</p>
    <p>Angka asumsi, bukan harga pasar.</p>
  </details>;
}

function Total({label,offer}:{label:string; offer:Offer}) {
  const value=offer.value;
  return <div className={s.total}>
    <span>{label}<small>{value && value.barter_total>0 ? "Barang "+rp(value.barter_total)+", tunai "+rp(offer.cash) : "Tunai"}</small></span>
    <strong>{rp(value?.support_total ?? offer.cash)}</strong></div>;
}

function Packages({item,siblings,open,pending}:Pick<Props,"item"|"siblings"|"open"|"pending">) {
  const total=siblings.reduce((sum,r)=>sum+(r.offer && r.status!=="ditolak" ? r.offer.value?.support_total ?? r.offer.cash : 0),0);
  return <nav className={s.packages} aria-label="Paket dalam acara ini">
    {siblings.map(r=><button key={r.id} disabled={pending} aria-current={r.id===item.id?"page":undefined}
      onClick={()=>open(r.id)}><strong>{r.group!.name}</strong><small>{labels[r.status]}</small></button>)}
    {total>0 && <p>Total dukungan yang dirundingkan: {rp(total)}</p>}
  </nav>;
}

function Conversation({talk}:{talk:Talk}) {
  return <section className={s.talk}>
    <h2>{talk.agreed?"Hasil tawar-menawar":"Belum ada titik temu dengan "+talk.partner}</h2>
    <p>Simulasi. {engine(talk.mode)}. Pemilik usaha belum dihubungi.</p>
    {talk.note && <p>{talk.note}</p>}
    <ol>{talk.turns.map((t,i)=><li key={i} data-by={t.by}>
      <strong>{t.by==="panitia"?"Agen panitia":"Agen "+talk.partner}</strong>
      <p>{t.message}</p>
      <small>{t.action==="mundur"?"Mundur":(t.action==="terima"?"Sepakat · ":"Usul · ")
        +(t.terms || rp(t.cash ?? 0))+" · "+t.facilities.map(f=>facilities[f]).join(", ")}</small>
    </li>)}</ol>
    {!talk.agreed && <p>Pilih mitra lain, coba lagi, atau ubah kebutuhan.</p>}
  </section>;
}

function Decisions({item,role,pending,act}:Props) {
  const [mode,setMode]=useState<"setuju"|"revisi"|"tolak"|null>(null);
  const offer=item.offer!;
  const max=Math.min(item.brief.target,offer.cap);
  const goods=offer.value?.goods ?? [];
  const ceiling=offer.value?.ceiling;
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
        else act({action:"revisi",cash:Number(data.get("cash")),note,
          ...(goods.length ? {goods:goods.map((_,i)=>Number(data.get("goods"+i)))} : {})});
      }}>
        {mode==="setuju" ? <p>Setujui barter dan tunai {rp(offer.cash)} di atas sebagai {role==="mitra"?"UMKM":"panitia"}? Pastikan jumlah barang sudah dicek.
          Versi ini terkunci setelah kedua pihak setuju.</p> :
          <>
            {mode==="revisi" && <>
              {goods.map((g,i)=><label key={g.item}>{g.item}, {rp(g.unit)} per satuan
                <input type="number" required min={0} max={g.max ?? g.qty} name={"goods"+i} defaultValue={g.qty}/></label>)}
              <label>Tunai
                <input type="number" required min={0} max={max} name="cash" defaultValue={offer.cash}/>
                <small>{ceiling ? "Barang dan tunai paling banyak "+rp(ceiling)+", yaitu 1,5 kali nilai promosi. " : ""}
                  Persetujuan sebelumnya akan dihapus.</small></label>
            </>}
            <label>{mode==="tolak"?"Alasan penolakan":"Alasan perubahan"}
              <input name="note" required maxLength={240} pattern=".*\S.*"/></label>
          </>}
        <div className={s.buttons}><button className={s.dark} type="submit">
          {mode==="setuju"?"Ya, saya setuju":mode==="tolak"?"Tolak dan tutup":"Kirim usulan"}</button>
          <button type="button" onClick={()=>setMode(null)}>Batal</button></div>
      </form> : <div className={s.buttons}>
        {item.approvals.includes(role)?<span>Menunggu pihak lain.</span>:
          <button className={s.dark} onClick={()=>setMode("setuju")}>Setujui v{item.version}</button>}
        <button onClick={()=>setMode("revisi")}>Tawar ulang</button>
        <button className={s.reject} onClick={()=>setMode("tolak")}>Tolak</button>
      </div>}
    </fieldset>}
  </>;
}

function Coverage({offer,confirmed}:{offer:Offer;confirmed:boolean}) {
  if(!offer.demand || !offer.value) return null;
  return <div className={s.coverage}>
    {offer.value.goods.map((g,i)=>{
      const target=offer.demand?.[i] ?? 0;
      if(!target) return null;
      const left=Math.max(0,target-g.qty);
      return <div key={g.item}>
        <div className={s.row}><strong>{g.item}</strong><span>{g.qty} / {target}</span></div>
        <progress aria-label={g.item} value={Math.min(target,g.qty)} max={target}/>
        <small>{confirmed?"Disepakati":"Usulan"} · {left?"Kurang "+left+" unit":"Jumlah tercapai"}</small>
      </div>;
    })}
    <small>Jika jumlah tidak disebutkan, acuan memakai stok contoh.</small>
  </div>;
}

export default function Deal(props:Props) {
  const {item,act,pending,role,edit,demo,siblings,open}=props;
  const o=item.offer;
  const event=item.brief;
  const confirmed=item.status==="terbit" || item.status==="selesai";
  const remaining=o?.value?.goods.flatMap((g,i)=>{
    const missing=(o.demand?.[i] ?? 0)-g.qty;
    return missing>0 ? [missing+" "+g.item] : [];
  }).join(", ");
  const worth=Object.values(item.exposure ?? {}).reduce((a,b)=>a+b,0);
  return <div className={s.spread}>
    <div>
      {siblings.length>1 && <Packages item={item} siblings={siblings} open={open} pending={pending}/>}
      <h1>{event.event}</h1>
      <p className={s.meta}>{event.location} · {event.people.toLocaleString("id-ID")} peserta · target {rp(event.target)}</p>
      <p className={s.goal}>{event.goal}</p>
      {!o && worth>0 && <p className={s.hint}>Semua promosimu diperkirakan bernilai {rp(worth)}.</p>}
      {!o ? <>
        {item.talk && <Conversation talk={item.talk}/>}
        <div className={s.row}><h2>{item.options.length? "Mitra yang cocok":"Belum ada mitra yang cocok"}</h2>
          <button onClick={()=>edit()} className={s.edit}><RotateCcw size={15}/> Ubah kebutuhan</button></div>
        {item.options.length>1 && <div className={s.compare}>
          <table><caption>Perbandingan tawaran awal</caption>
            <thead><tr><th>Mitra</th><th>Tunai</th><th>Barter</th></tr></thead>
            <tbody>{item.options.map(p=><tr key={p.id}>
              <td>{p.name}</td><td>{rp(p.cash)}</td><td>{rp(p.value?.barter_total ?? 0)}</td>
            </tr>)}</tbody>
          </table>
        </div>}
        {item.options.length>0 && <p className={s.hint}>Setelah agen sepakat, pilihan terkunci dan mitra itu bisa melihat data acaramu.</p>}
        {item.options.length===0 && <p>Coba jelaskan produk yang kamu cari atau periksa fasilitas yang tersedia.</p>}
        {item.options.map((p,i)=><article className={s.option} key={p.id}>
          <h3>{p.name} {i===0 && item.options.length>1 && <span className={s.badge}>Disarankan</span>}</h3>
          {p.distance && <small>{p.distance} · data contoh</small>}
          <p>Cocok untuk {[...p.hits,...p.audience_hits].join(", ")}</p>
          <dl><dt>Barter</dt><dd>{p.barter}</dd><dt>Imbalan</dt><dd>{p.return_for}</dd></dl>
          <Coverage offer={p} confirmed={false}/>
          {p.value && <Valuation value={p.value} cash={p.cash}/>}
          <Total label="Perkiraan sebelum tawar-menawar" offer={p}/>
          <button className={s.dark} disabled={pending} onClick={()=>act({action:"pilih",partner_id:p.id})}>
            {pending?"Agen sedang berunding…":"Rundingkan dengan mitra"}</button>
        </article>)}
        {item.blocked.length>0 && <section className={s.blocked}><h3>Butuh promosi lain</h3>
          {item.blocked.map(p=><p key={p.name}>{p.name} meminta {p.missing.map(id=>facilities[id]).join(", ")}.</p>)}
        </section>}
      </> : <>
        <article className={s.option}>
          <h2>{o.name}</h2>
          <p>{confirmed?"Kesepakatan":"Draf"}{demo?" uji coba":""} v{item.version}, nomor {item.id.slice(0,8).toUpperCase()}. {labels[item.status]}.</p>
          <dl><dt>Barter</dt><dd>{o.barter}</dd><dt>Imbalan</dt><dd>{o.return_for}</dd></dl>
          <Coverage offer={o} confirmed={confirmed}/>
          {confirmed && role==="panitia" && remaining && <button className={s.edit}
            onClick={()=>edit(remaining)}>Cari mitra lain untuk sisa kebutuhan →</button>}
          {o.value && <Valuation value={o.value} cash={o.cash}/>}
          <Total label="Nilai dukungan UMKM" offer={o}/>
          {item.status==="ditolak"?<p>Alasannya ada di Jejak aktivitas.</p>:
            <Decisions {...props} key={role+item.rev}/>}
        </article>
        {item.talk && <Conversation talk={item.talk}/>}
        {confirmed && <>
          <button type="button" className={s.dark} onClick={()=>window.print()}><Printer size={17}/> Cetak / simpan PDF</button>
          <section className={s.proof}><h2>Bukti promosi</h2>
            <strong>{item.evidence.filter(e=>e.state==="diterima").length} dari {item.evidence.length} diterima</strong>
            <p>Tautan harus HTTPS dan bisa dibuka kedua pihak. Isinya tidak diperiksa sistem.</p>
            {item.evidence.map((proof,i)=><div key={proof.label}>
              <strong>{proof.label}</strong>
              {proof.link && <a target="_blank" rel="noopener noreferrer" href={proof.link}>Buka bukti</a>}
              {proof.state==="perbaiki" && <p>Perlu perbaikan · {proof.note}</p>}
              {proof.state==="diterima" ? <span className={s.badge}>Diterima</span> :
              role==="panitia" ? <form onSubmit={e=>{
                e.preventDefault();
                act({action:"bukti",index:i,link:String(new FormData(e.currentTarget).get("link"))});
              }}><input required name="link" type="url" pattern="https://.+" defaultValue={proof.link || ""}
                 aria-label={proof.label} placeholder="https://…"/>
                 <button className={s.dark} disabled={pending}>Simpan</button></form>:
                 !proof.link || proof.state==="perbaiki" ? <p>Menunggu bukti dari panitia.</p> :
                  <form onSubmit={e=>{
                    e.preventDefault();
                    act({action:"perbaiki", index:i, note:String(new FormData(e.currentTarget).get("note"))});
                  }}>
                    <button type="button" disabled={pending} className={s.dark}
                      onClick={()=>act({action:"validasi", index:i})}>Terima bukti</button>
                    <input name="note" aria-label={"Alasan perbaikan "+proof.label} required maxLength={240} placeholder="Alasan perbaikan"/>
                    <button type="submit" disabled={pending} className={s.edit}>Minta perbaikan</button>
                  </form>}
            </div>)}
          </section>
        </>}
      </>}
    </div>
    <aside className={s.ledger}>
      <h2>Jejak aktivitas</h2>
      <p>{engine(item.mode)}</p>
      <ol>{item.log.map((entry,i)=><li key={i}>
        <h3>{steps[entry.action] || entry.action}</h3>
        <p>{entry.summary}</p>
        <time dateTime={entry.at}>{time(entry.at)}</time>
        {tools.includes(entry.action) && <code>{entry.action}</code>}
      </li>)}</ol>
    </aside>
  </div>;
}
