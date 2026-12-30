"use client";

import { useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUpRight,
  ClipboardCheck,
  Loader2,
  Printer,
  ReceiptText,
  Sparkles,
  Users,
} from "lucide-react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";

type Partner = {
  name: string;
  amount: string;
  barter: string;
  benefit: string;
  id: string;
  rawId?: string;
};

type ChatTurn = {
  pihak: string;
  pesan: string;
};

const rupiah = new Intl.NumberFormat("id-ID");
const checks = [
  "Jumlah dan waktu penyerahan sudah jelas",
  "Panitia mampu memenuhi permintaan promosi",
  "Kedua pihak sudah meninjau draf",
];

export default function BarterStory({ sponsor }: { sponsor: Partner }) {
  const [people, setPeople] = useState(200);
  const [eventName, setEventName] = useState("Festival Inovasi Mahasiswa 2027");
  const [proposalDraft, setProposalDraft] = useState(
    "Tema: Inovasi Teknologi & Kewirausahaan Kampus. Target: Mahasiswa & umum. Kebutuhan: Dukungan dana operasional, konsumsi panitia, dan voucer hadiah peserta.",
  );
  const [proposalFileName, setProposalFileName] = useState<string>("");

  const [done, setDone] = useState<boolean[]>(checks.map(() => false));
  const [isNegotiating, setIsNegotiating] = useState(false);
  const [aiDialog, setAiDialog] = useState<ChatTurn[] | null>(null);
  const [aiNote, setAiNote] = useState<string>("");

  const count = done.filter(Boolean).length;
  const cap = Number(sponsor.amount.replaceAll(".", ""));
  const perHead = rupiah.format(Math.round(cap / people));
  const quiet = useReducedMotion();
  const story = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: story,
    offset: ["start start", "end end"],
  });
  const angle = useTransform(scrollYProgress, [0, 0.55, 1], [-3, 1.8, 0]);
  const stamp = useTransform(scrollYProgress, [0.67, 0.88], [0, 1]);
  const zoom = useTransform(scrollYProgress, [0.67, 0.88], [1.45, 1]);
  const slide = useTransform(scrollYProgress, [0, 0.24, 0.65], [0, 14, 0]);
  const mark = useTransform(
    scrollYProgress,
    [0.21, 0.46, 0.65, 0.8],
    [0, 1, 1, 0],
  );
  const budget = useTransform(scrollYProgress, [0.13, 0.31], [1, 0]);

  const handleNegotiateAI = async () => {
    setIsNegotiating(true);
    setAiNote("");

    const apiUrl = process.env.NEXT_PUBLIC_API_URL;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);

    try {
      if (!apiUrl) throw new Error("API URL belum tersedia");

      const res = await fetch(`${apiUrl}/api/negosiasi`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          nama_acara: eventName,
          estimasi_peserta: people,
          lokasi_acara: "Lingkungan Kampus",
          kebutuhan_panitia: proposalFileName
            ? `${proposalDraft} (Lampiran dokumen proposal: ${proposalFileName})`
            : proposalDraft,
          id_umkm_pilihan: sponsor.rawId || `umkm-${sponsor.id}`,
        }),
      });

      if (!res.ok) throw new Error("Server sedang sibuk");
      const json = await res.json();
      if (Array.isArray(json.riwayat_tawar_menawar)) {
        setAiDialog(json.riwayat_tawar_menawar);
        setAiNote(json.sumber === "contoh" ? "Latihan dengan data contoh, tanpa Gemini." : (json.catatan_persetujuan_ketua || ""));
      }
    } catch {
      setAiDialog([
        {
          pihak: "Asisten Panitia",
          pesan: `Halo ${sponsor.name}, acara ${eventName} kami dihadiri ${rupiah.format(people)} orang. Kami membutuhkan ${proposalDraft.toLowerCase()}.`,
        },
        {
          pihak: sponsor.name,
          pesan: `Kami siap mendukung dana tunai hingga Rp${sponsor.amount} ditambah ${sponsor.barter.toLowerCase()}. Sebagai gantinya, kami minta ${sponsor.benefit.charAt(0).toLowerCase() + sponsor.benefit.slice(1)}.`,
        },
        {
          pihak: "Asisten Panitia",
          pesan:
            "Penawaran sangat seimbang! Panitia menyanggupi fasilitas promosi tersebut jika dukungan diserahkan maksimal H-2 acara.",
        },
        {
          pihak: sponsor.name,
          pesan:
            "Sepakat! Silakan tinjau draf kesepakatan di bagian selanjutnya.",
        },
      ]);
      setAiNote("Server tidak tersedia. Ini contoh lokal tanpa Gemini.");
    } finally {
      clearTimeout(timer);
      setIsNegotiating(false);
    }
  };

  return (
    <>
      <section
        id="cara-kerja"
        ref={story}
        className="sk-story print:hidden"
        aria-label="Simulasi barter"
      >
        <div className="page-container sk-chapters">
          <div className="sk-tutorial">
            <section id="hitung">
              <div>
                <p className="sk-kicker">
                  <Users size={18} /> 01 / 03 &nbsp; Simulasi anggaran
                </p>
                <h2>Berapa per peserta?</h2>
                <p>
                  Geser jumlah peserta untuk menghitung batas dukungan tunai
                  dari {sponsor.name} per orang. Barang dan diskon tidak masuk
                  hitungan.
                </p>
                <label htmlFor="peserta">
                  Perkiraan peserta{" "}
                  <strong>{rupiah.format(people)} orang</strong>
                </label>
                <input
                  id="peserta"
                  type="range"
                  min="50"
                  max="1000"
                  step="25"
                  value={people}
                  onChange={(e) => setPeople(e.currentTarget.valueAsNumber)}
                  aria-valuetext={people + " peserta"}
                />
                <output htmlFor="peserta">
                  Rp{sponsor.amount} ÷ {people} ≈ <b>Rp{perHead} per peserta</b>
                </output>
                <a href="#tukar">
                  Lihat syarat barter <ArrowDown size={16} />
                </a>
              </div>
            </section>

            <section id="tukar">
              <div>
                <p className="sk-kicker">
                  <ReceiptText size={18} /> 02 / 03 &nbsp; Timbal balik
                </p>
                <h2>Apa yang ditukar?</h2>
                <p>
                  {aiDialog
                    ? `Simulasi dengan ${sponsor.name} untuk acara ${eventName}.`
                    : `Latihan mandiri. Sesuaikan profil acara untuk melihat contoh percakapan dengan ${sponsor.name}.`}
                </p>

                <div className="mt-4 space-y-2.5">
                  <input
                    type="text"
                    value={eventName}
                    onChange={(e) => setEventName(e.target.value)}
                    placeholder="Nama acara kampus"
                    aria-label="Nama acara kampus"
                    className="w-full rounded-xl border border-border bg-white/90 px-3.5 py-2.5 text-sm font-medium text-forest focus:border-lime focus:outline-none"
                  />

                  <textarea
                    rows={3}
                    value={proposalDraft}
                    onChange={(e) => setProposalDraft(e.target.value)}
                    placeholder="Penjelasan singkat acara & kebutuhan panitia..."
                    aria-label="Penjelasan singkat acara"
                    className="w-full rounded-xl border border-border bg-white/90 px-3.5 py-2.5 text-sm leading-relaxed text-forest focus:border-lime focus:outline-none"
                  />

                  <label className="flex cursor-pointer items-center justify-between rounded-xl border border-dashed border-white/35 bg-white/10 px-3.5 py-2.5 text-xs text-white/90 transition-colors hover:border-lime hover:bg-white/15">
                    <span className="truncate pr-2">
                      {proposalFileName
                        ? `Berkas dipilih: ${proposalFileName}`
                        : "TXT dibaca otomatis. PDF / Word hanya nama berkas."}
                    </span>
                    <span className="shrink-0 rounded-full bg-lime px-3 py-1 font-semibold text-forest-dark">
                      {proposalFileName ? "Ganti file" : "Pilih file"}
                    </span>
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx,.txt"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          setProposalFileName(file.name);
                          if (
                            file.type === "text/plain" ||
                            file.name.endsWith(".txt")
                          ) {
                            const reader = new FileReader();
                            reader.onload = (ev) => {
                              const text = String(
                                ev.target?.result || "",
                              ).slice(0, 800);
                              if (text.trim()) setProposalDraft(text.trim());
                            };
                            reader.readAsText(file);
                          }
                        }
                      }}
                    />
                  </label>

                  <button
                    type="button"
                    onClick={handleNegotiateAI}
                    disabled={isNegotiating}
                    className="mt-1 flex items-center gap-2 rounded-full bg-lime px-5 py-3 text-sm font-semibold text-forest-dark transition-transform hover:scale-[1.01] disabled:opacity-60"
                  >
                    {isNegotiating ? (
                      <>
                        <Loader2 size={16} className="animate-spin" />
                        Asisten sedang menawar...
                      </>
                    ) : (
                      <>
                        <Sparkles size={16} />
                        {aiDialog
                          ? "Ulangi simulasi"
                          : "Lihat simulasi"}
                      </>
                    )}
                  </button>
                </div>

                {!aiDialog ? (
                  <>
                    <blockquote>
                      <small>Panitia</small>
                      Acara kami dihadiri {people} orang. Dukungan apa yang bisa
                      kami pertimbangkan?
                    </blockquote>
                    <blockquote>
                      <small>{sponsor.name}</small>
                      Kami bisa menawarkan {sponsor.barter.toLowerCase()}. Untuk
                      promosinya, kami minta{" "}
                      {sponsor.benefit.charAt(0).toLowerCase() +
                        sponsor.benefit.slice(1)}
                      .
                    </blockquote>
                  </>
                ) : (
                  <div className="mt-4 space-y-2">
                    {aiDialog.map((turn, idx) => (
                      <blockquote key={idx}>
                        <small>{turn.pihak}</small>
                        {turn.pesan}
                      </blockquote>
                    ))}
                    {aiNote && <p className="text-xs text-white/90">{aiNote}</p>}
                  </div>
                )}

                <a href="#tinjau">
                  Cek kesiapan panitia <ArrowDown size={16} />
                </a>
              </div>
            </section>

            <section id="tinjau">
              <div>
                <p className="sk-kicker">
                  <ClipboardCheck size={18} /> 03 / 03 &nbsp; Tinjauan
                </p>
                <h2>Siap dibahas?</h2>
                <p>
                  Centang setiap poin yang sudah diperiksa oleh panitia sebelum
                  mencetak contoh surat. Persetujuan kedua pihak dilakukan di ruang sponsor.
                </p>
                <fieldset>
                  <legend className="sr-only">Meninjau penawaran</legend>
                  {checks.map((text, i) => (
                    <label key={text}>
                      <input
                        type="checkbox"
                        checked={done[i]}
                        onChange={() =>
                          setDone((old) =>
                            old.map((v, j) => (j === i ? !v : v)),
                          )
                        }
                      />
                      {text}
                    </label>
                  ))}
                </fieldset>
                <p role="status" className="sk-status">
                  {count} dari 3 diperiksa ·{" "}
                  {count === 3
                    ? "Contoh siap dicetak"
                    : "Masih ada yang perlu dicek"}
                </p>

                {count === 3 && (
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="mt-4 flex items-center gap-2 rounded-full border border-lime bg-lime px-5 py-3 text-sm font-semibold text-forest-dark transition-transform hover:scale-[1.01]"
                  >
                    <Printer size={16} />
                    Cetak / Simpan Draf Surat (PDF)
                  </button>
                )}

                <a href="#mitra">
                  Pilih mitra lain <ArrowUpRight size={18} />
                </a>
              </div>
            </section>
          </div>

          {/* Read-only duplicate paper preview */}
          <div className="sk-desk" aria-hidden="true">
            <motion.div
              className="sk-paper"
              style={quiet ? {} : { rotate: angle, y: slide }}
            >
              <div className="sk-edge">
                <strong>sokong</strong>
                <small>
                  {count === 3 ? "CONTOH DRAF" : "SIMULASI"} /{" "}
                  {sponsor.id}
                </small>
              </div>
              <h3>{sponsor.name}</h3>
              <div className="sk-edge">
                <span>Acara</span>
                <b>{eventName}</b>
              </div>
              <div className="sk-edge">
                <span>Batas tunai</span>
                <b>Rp{sponsor.amount}</b>
              </div>
              <div className="sk-edge">
                <span>Peserta</span>
                <b>{rupiah.format(people)}</b>
              </div>
              <div className="sk-unit">
                <motion.i className="sk-marker" style={{ scaleX: budget }} />≈
                Rp{perHead} <span>/ peserta</span>
              </div>
              <div className="sk-terms">
                <motion.i className="sk-marker" style={{ scaleX: mark }} />
                <p>
                  <small>MITRA MENAWARKAN</small>
                  {sponsor.barter}
                </p>
                <p>
                  <small>PANITIA MENYEDIAKAN</small>
                  {sponsor.benefit}
                </p>
              </div>
              <div className="sk-edge">
                <i className="ticket-barcode" />
                <motion.strong
                  className="sk-stamp"
                  style={quiet ? {} : { opacity: stamp, scale: zoom }}
                >
                  {count === 3 ? "CONTOH · 3/3" : `DRAF · ${count}/3`}
                </motion.strong>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Lembar Surat Resmi Khusus Mode Cetak PDF (1 Halaman Bersih) */}
      {count === 3 && (
        <div id="surat-cetak-resmi" className="hidden print:block">
          <div className="mx-auto max-w-2xl border-2 border-slate-900 p-10 font-sans text-slate-900">
            <div className="flex items-start justify-between border-b-2 border-slate-900 pb-4">
              <div>
                <p className="text-xs font-bold tracking-widest uppercase text-slate-500">
                  Sokong · Platform Kemitraan Acara Kampus
                </p>
                <h1 className="mt-1 text-xl font-extrabold uppercase tracking-tight">
                  Contoh draf kerja sama · Belum disetujui
                </h1>
              </div>
              <span className="border border-slate-900 px-3 py-1 font-mono text-xs font-bold">
                NO: SKG-2027-{sponsor.id}
              </span>
            </div>

            <p className="mt-6 text-sm leading-relaxed">
              Simulasi berikut menggambarkan rencana dukungan kegiatan
              kemahasiswaan antara kedua belah pihak dengan rincian sebagai
              berikut:
            </p>

            <table className="mt-5 w-full border-collapse text-sm">
              <tbody>
                <tr className="border-b border-slate-300">
                  <td className="w-44 py-2.5 font-semibold text-slate-600">
                    Nama Acara
                  </td>
                  <td className="py-2.5 font-bold">{eventName}</td>
                </tr>
                <tr className="border-b border-slate-300">
                  <td className="py-2.5 font-semibold text-slate-600">
                    Estimasi Peserta
                  </td>
                  <td className="py-2.5">{rupiah.format(people)} orang</td>
                </tr>
                <tr className="border-b border-slate-300">
                  <td className="py-2.5 font-semibold text-slate-600">
                    Pihak I (Panitia)
                  </td>
                  <td className="py-2.5">Panitia Pelaksana {eventName}</td>
                </tr>
                <tr className="border-b border-slate-300">
                  <td className="py-2.5 font-semibold text-slate-600">
                    Pihak II (Mitra UMKM)
                  </td>
                  <td className="py-2.5 font-bold">{sponsor.name}</td>
                </tr>
              </tbody>
            </table>

            <div className="mt-6 space-y-4 text-sm">
              <div className="rounded-lg border border-slate-300 bg-slate-50 p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Pasal 1 · Kewajiban Mitra Sponsor (Pihak II)
                </p>
                <p className="mt-1.5 leading-relaxed">
                  Memberikan dukungan dana tunai sebesar{" "}
                  <strong>Rp{sponsor.amount}</strong> (setara Rp{perHead}
                  /peserta) serta dukungan barter berupa{" "}
                  <strong>{sponsor.barter}</strong> paling lambat H-2 sebelum
                  pelaksanaan acara.
                </p>
              </div>

              <div className="rounded-lg border border-slate-300 bg-slate-50 p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Pasal 2 · Hak Promosi & Fasilitas (Kewajiban Pihak I)
                </p>
                <p className="mt-1.5 leading-relaxed">
                  Panitia pelaksana wajib menyediakan fasilitas promosi dan
                  publikasi berupa: <strong>{sponsor.benefit}</strong> selama
                  rangkaian acara berlangsung.
                </p>
              </div>
            </div>

            <div className="mt-10 grid grid-cols-2 gap-8 text-center text-sm">
              <div>
                <p className="font-semibold">Pihak Pertama,</p>
                <p className="text-xs text-slate-500">Ketua Pelaksana Acara</p>
                <div className="mx-auto mt-16 w-44 border-b border-slate-900" />
                <p className="mt-1 text-xs font-medium">
                  ( ........................................ )
                </p>
              </div>
              <div>
                <p className="font-semibold">Pihak Kedua,</p>
                <p className="text-xs text-slate-500">
                  Perwakilan {sponsor.name}
                </p>
                <div className="mx-auto mt-16 w-44 border-b border-slate-900" />
                <p className="mt-1 text-xs font-medium">
                  ( ........................................ )
                </p>
              </div>
            </div>

            <p className="mt-8 border-t border-slate-200 pt-3 text-center font-mono text-[10px] text-slate-400">
              Latihan mandiri Sokong · Hanya simulasi 3/3
              poin kesiapan panitia
            </p>
          </div>
        </div>
      )}
    </>
  );
}
