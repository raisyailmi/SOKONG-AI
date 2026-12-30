"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, RefreshCw } from "lucide-react";
import BriefForm from "./BriefForm";
import Deal from "./Deal";
import { labels, request, time, type Brief, type Decision, type HistoryData,
         type Info, type RecordData } from "./api";
import s from "./agent.module.css";

type Session = HistoryData & {key: string};

function message(e: unknown) {
  return e instanceof Error ? e.message : "Permintaan gagal. Coba lagi.";
}

export default function Agent() {
  const [info,setInfo] = useState<Info>();
  const [session,setSession] = useState<Session>();
  const [page,setPage] = useState<"new"|"history"|"case">("new");
  const [selection,setSelection] = useState("");
  const [start,setStart] = useState<Brief>();
  const [error,setError] = useState("");
  const [pending,setPending] = useState(false);
  const [retry,setRetry] = useState(0);
  const item=session?.items.find(r=>r.id===selection);
  const committee=session?.role==="panitia";

  useEffect(()=>{
    let live=true;
    async function connect() {
      try {
        const server=await request<Info>("status");
        const data=server.demo ? await request<HistoryData>("kasus","demo-panitia") : undefined;
        if(!live) return;
        setInfo(server);
        if(data) setSession({...data, key:"demo-panitia"});
      } catch (e) {
        if(live) setError(message(e));
      }
    }
    connect();
    return ()=>{live=false;};
  },[retry]);

  async function run(task:()=>Promise<void>) {
    if (pending) return;
    setError("");setPending(true);
    try {await task();} catch(e) {setError(message(e));} finally {setPending(false);}
  }
  function load(key:string, switchRole=false) {
    return run(async()=>{
      const data=await request<HistoryData>("kasus",key);
      setSession({...data,key});
      if(switchRole || page==="case"){
        setPage(page==="case" && data.items.some(x=>x.id===selection) ? "case":"history");
        if(switchRole) setStart(undefined);
      } else if(!session) setPage(data.role==="panitia"?"new":"history");
    });
  }
  function navigate(next:"new"|"history"|"case",id="",initial?:Brief) {
    setPage(next);setSelection(id);setStart(initial);setError("");
    window.scrollTo({top:0,behavior:"instant"});
  }
  function submit(payload:Brief|Decision) {
    if(!session) return;
    return run(async()=>{
      const fresh="goal" in payload;
      const data=await request<RecordData>(fresh?"kasus":"kasus/"+selection,session.key,
        fresh ? {...payload,request_id:crypto.randomUUID()} : {...payload,rev:item?.rev});
      // Satu pencarian bisa menghasilkan beberapa paket, jadi riwayat dibaca ulang.
      if(fresh && (data.group?.total ?? 1)>1) {
        const latest=await request<HistoryData>("kasus",session.key);
        setSession({...latest,key:session.key});
      } else setSession({...session,items:[data,...session.items.filter(r=>r.id!==data.id)]});
      if(fresh || ("action" in payload && payload.action==="pilih")) navigate("case",data.id);
    });
  }

  return <div className={s.workspace}>
    <div className={s.tabs}>
      <nav aria-label="Ruang sponsor">
        {committee && <button aria-current={page==="new"?"page":undefined} disabled={pending}
          onClick={()=>navigate("new")}>Cari sponsor</button>}
        {session && <button aria-current={page==="history"?"page":undefined} disabled={pending}
          onClick={()=>navigate("history")}>{committee?"Riwayat":"Pengajuan masuk"}</button>}
        <Link href="/dashboard/katalog">Katalog</Link>
      </nav>
      {session && <div className={s.identity}>
        <span>{info?.demo?"Demo sebagai ":""}{committee?"panitia":"UMKM"}</span>
        {info?.demo ? <button disabled={pending} onClick={()=>load(committee?"demo-mitra":"demo-panitia",true)}>
          Buka sebagai {committee?"UMKM":"panitia"}</button>:
          <button disabled={pending} onClick={()=>{setSession(undefined);navigate("new");}}>Keluar</button>}
      </div>}
    </div>
    {error && <div role="alert" className={s.error}>{error}
      {!info && <button onClick={()=>{setError("");setRetry(n=>n+1);}}>Hubungkan ulang</button>}
      {session && <button disabled={pending} onClick={()=>load(session.key)}>Muat ulang</button>}
    </div>}
    {!info && !error && <div role="status" className={s.skeleton}>
      <span className={s.sr}>Memuat ruang sponsor</span><i/><i/><i/><i/></div>}
    {info && !session && <div className={s.login}>
      <h1>Masuk ke ruang sponsor</h1>
      <p>Panitia dan pemilik UMKM menggunakan kode masing-masing untuk meninjau draf yang sama.</p>
      <form onSubmit={e=>{e.preventDefault();load(String(new FormData(e.currentTarget).get("key")).trim());}}>
        <label>Kode akses<input type="password" required name="key" autoComplete="current-password"/>
          <small>Minta kode ke pengelola. Kode dilupakan saat halaman ditutup.</small></label>
        <button disabled={pending} className={s.dark}>Masuk</button>
      </form>
      <Link className={s.demoLink} href="/dashboard/demo">Coba demo tanpa kode →</Link>
    </div>}
    {session && page==="new" && committee && <>
      <h1>Cari sponsor</h1>
      <BriefForm start={start} ai={!!info?.ai} pending={pending} search={submit}/>
    </>}
    {session && page!=="new" && <div className={s.tools}>
      {page==="case" ? <button disabled={pending} onClick={()=>navigate("history")}><ArrowLeft size={16}/> {committee?"Riwayat":"Pengajuan masuk"}</button>
        : <h1>{committee?"Riwayat":"Pengajuan masuk"}</h1>}
      <button disabled={pending} onClick={()=>load(session.key)}><RefreshCw size={15}/> Muat ulang</button>
    </div>}
    {session && page==="history" && <>
      <div className={s.summary}>
        {[
          ["Perlu keputusanmu",session.items.filter(r=>r.status==="menunggu"&&!r.approvals.includes(session.role)).length],
          ["Dalam pelaporan",session.items.filter(r=>r.status==="terbit").length],
          ["Selesai",session.items.filter(r=>r.status==="selesai").length]
        ].map(([title,count])=><div key={title}><strong>{count}</strong>{title}</div>)}
      </div>
      <div className={s.history}>
        {session.items.length===0 && <p>Belum ada pengajuan.</p>}
        {session.items.map(r=><button key={r.id} disabled={pending} onClick={()=>navigate("case",r.id)}>
          <span><strong>{r.brief.event}{committee && r.group && r.group.total>1 ? " · "+r.group.name : ""}</strong>{r.offer?.name || r.brief.goal}</span>
          <span>{r.status==="menunggu" && !r.approvals.includes(session.role) ? <b className={s.badge}>Perlu persetujuanmu</b>
            : labels[r.status]}<small>{time(r.log[r.log.length-1].at)}</small></span>
        </button>)}
      </div>
      {session.items.length===50 && <p className={s.hint}>Hanya 50 pencarian terbaru yang ditampilkan.</p>}
    </>}
    {session && page==="case" && item && <Deal key={item.id} item={item} role={session.role} pending={pending}
      siblings={committee && item.group && item.group.total>1 ? session.items
        .filter(r=>r.group?.id===item.group!.id).sort((a,b)=>a.group!.index-b.group!.index) : []}
      open={id=>navigate("case",id)} demo={!!info?.demo} act={submit}
      edit={remaining=>navigate("new","",remaining && item.offer
         ? {...item.brief,goal:remaining,excluded:[...new Set([...(item.brief.excluded ?? []),item.offer.id])]}
         : {...item.brief,goal:item.group?.goal ?? item.brief.goal})}/>}
    {info?.demo && <p className={s.disclaimer}>Demo dengan data contoh. Tidak ada pesan atau pembayaran yang dikirim.</p>}
  </div>;
}
