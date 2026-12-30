import { useRef, useState } from "react";
import { ArrowDown, ArrowUpRight, ClipboardCheck, ReceiptText, Users } from "lucide-react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";

type Partner = {
  name: string;
  amount: string;
  barter: string;
  benefit: string;
  id: string;
};

const rupiah = new Intl.NumberFormat("id-ID");
const checks = [
  "Jumlah dan waktu penyerahan sudah jelas",
  "Panitia mampu memenuhi permintaan promosi",
  "Kedua pihak sudah meninjau draf",
];

export default function BarterStory({ sponsor }: { sponsor: Partner }) {
  const [people, setPeople] = useState(200);
  const [done, setDone] = useState<boolean[]>(checks.map(() => false));
  const count = done.filter(Boolean).length;
  const cap = Number(sponsor.amount.replaceAll(".", ""));
  const perHead = rupiah.format(Math.round(cap / people));
  const quiet = useReducedMotion();
  const story = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: story, offset: ["start start", "end end"],
  });
  const angle = useTransform(scrollYProgress, [0, 0.55, 1], [-3, 1.8, 0]);
  const stamp = useTransform(scrollYProgress, [0.67, 0.88], [0, 1]);
  const zoom = useTransform(scrollYProgress, [0.67, 0.88], [1.45, 1]);
  const slide = useTransform(scrollYProgress, [0, 0.24, 0.65], [0, 14, 0]);
  const mark = useTransform(scrollYProgress, [0.21, 0.46, 0.65, 0.8], [0, 1, 1, 0]);
  const budget = useTransform(scrollYProgress, [0.13, 0.31], [1, 0]);

  return (
    <section id="cara-kerja" ref={story} className="sk-story" aria-label="Simulasi barter">
      <div className="page-container sk-chapters">
        <div className="sk-tutorial">
          <section id="hitung">
            <div>
              <p className="sk-kicker"><Users size={18} /> 01 / 03 &nbsp; Simulasi anggaran</p>
              <h2>Berapa per peserta?</h2>
              <p>Geser jumlah peserta untuk menghitung batas dukungan tunai dari {sponsor.name} per orang. Barang dan diskon tidak masuk hitungan.</p>
              <label htmlFor="peserta">Perkiraan peserta <strong>{rupiah.format(people)} orang</strong></label>
              <input id="peserta" type="range" min="50" max="1000" step="25" value={people}
                onChange={(e) => setPeople(e.currentTarget.valueAsNumber)}
                aria-valuetext={people + " peserta"} />
              <output htmlFor="peserta">Rp{sponsor.amount} ÷ {people} ≈ <b>Rp{perHead} per peserta</b></output>
              <a href="#tukar">Lihat syarat barter <ArrowDown size={16} /></a>
            </div>
          </section>
          <section id="tukar">
            <div>
              <p className="sk-kicker"><ReceiptText size={18} /> 02 / 03 &nbsp; Timbal balik</p>
              <h2>Apa yang ditukar?</h2>
              <p>Contoh percakapan dengan {sponsor.name}. Belum ada pesan yang dikirim.</p>
              <blockquote>
                <small>Panitia</small>
                Acara kami dihadiri {people} orang. Dukungan apa yang bisa kami pertimbangkan?
              </blockquote>
              <blockquote>
                <small>{sponsor.name}</small>
                Kami bisa menawarkan {sponsor.barter.toLowerCase()}. Untuk promosinya, kami minta {sponsor.benefit.charAt(0).toLowerCase() + sponsor.benefit.slice(1)}.
              </blockquote>
              <a href="#tinjau">Cek kesiapan panitia <ArrowDown size={16} /></a>
            </div>
          </section>
          <section id="tinjau">
            <div>
              <p className="sk-kicker"><ClipboardCheck size={18} /> 03 / 03 &nbsp; Tinjauan</p>
              <h2>Siap dibahas?</h2>
              <p>Gunakan daftar ini untuk latihan. Centang hanya hal yang sudah kamu periksa. Pilihan di sini tidak mengesahkan kerja sama.</p>
              <fieldset>
                <legend className="sr-only">Latihan meninjau penawaran</legend>
                {checks.map((text, i) => (
                  <label key={text}>
                    <input type="checkbox" checked={done[i]} onChange={() =>
                      setDone((old) => old.map((v, j) => j === i ? !v : v))} />
                    {text}
                  </label>
                ))}
              </fieldset>
              <p role="status" className="sk-status">{count} dari 3 diperiksa · {count === 3 ? "Latihan selesai" : "Masih ada yang perlu dicek"}</p>
              <a href="#mitra">Pilih mitra lain <ArrowUpRight size={18} /></a>
            </div>
          </section>
        </div>
        {/* Read-only duplicate. All information and inputs remain in normal flow on small screens. */}
        <div className="sk-desk" aria-hidden="true">
          <motion.div className="sk-paper" style={quiet ? {} : { rotate: angle, y: slide }}>
            <div className="sk-edge"><strong>sokong</strong><small>SIMULASI / {sponsor.id}</small></div>
            <h3>{sponsor.name}</h3>
            <div className="sk-edge"><span>Batas tunai</span><b>Rp{sponsor.amount}</b></div>
            <div className="sk-edge"><span>Peserta</span><b>{rupiah.format(people)}</b></div>
            <div className="sk-unit">
              <motion.i className="sk-marker" style={{ scaleX: budget }} />
              ≈ Rp{perHead} <span>/ peserta</span>
            </div>
            <div className="sk-terms">
              <motion.i className="sk-marker" style={{ scaleX: mark }} />
              <p><small>MITRA MENAWARKAN</small>{sponsor.barter}</p>
              <p><small>PANITIA MENYEDIAKAN</small>{sponsor.benefit}</p>
            </div>
            <div className="sk-edge">
              <i className="ticket-barcode" />
              <motion.strong className="sk-stamp" style={quiet ? {} : { opacity: stamp, scale: zoom }}>
                DRAF · {count}/3
              </motion.strong>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
