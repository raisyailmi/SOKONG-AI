import Mascot from "@/components/landing/Mascot";
import Link from "next/link";
import { Plus } from "lucide-react";
import Navbar, { Brand } from "@/components/layout/Navbar";
import Hero from "@/components/landing/Hero";
import Walkthrough from "@/components/landing/Walkthrough";
import s from "./page.module.css";

const questions = [
  ["Apa saja yang bisa dibarter?", "Panitia bisa menawarkan stan, logo di materi acara, atau penyebutan nama usaha. Sebagai gantinya, mitra bisa mendukung lewat makanan, cetak spanduk, jasa, atau voucer."],
  ["Apakah Sokong langsung menghubungi UMKM?", "Pencarian tidak mengirim pesan. Saat kamu mengajukan draf, mitra dapat melihatnya di ruang sponsor. Kedua pihak perlu menyetujui versi yang sama."],
  ["Apakah angka di tiket sudah pasti diterima?", "Angka pada tiket adalah contoh batas dukungan tunai. Nilai akhirnya perlu disepakati kedua pihak. Diskon dan produk dicatat terpisah dari uang tunai."],
  ["Bagaimana cara mencoba tanpa akun?", "Pilih Coba demo untuk berlatih tanpa kode akses. Gunakan kode akses dari pengelola untuk mengajukan draf di ruang sponsor."],
];

export default function Home() {
  return (
    <div>
      <Navbar/>
      <main id="utama">
        <Hero/>
        <Walkthrough/>
        <section className={s.benefits} id="manfaat">
          <h2>Manfaat</h2>
          <div className={s.columns}>
            <div><h3>Untuk panitia</h3>
              <p>Dapatkan dana, konsumsi, atau cetakan dari usaha sekitar kampus. Imbalan promosinya jelas sejak awal.</p>
            </div>
            <div><h3>Untuk UMKM</h3>
              <p>Kenalkan produk ke mahasiswa lewat stan, logo, atau sebutan MC. Panitia melampirkan bukti promosinya setelah acara.</p>
            </div>
          </div>
        </section>
        <section id="faq" className={s.faq}>
          <h2>Pertanyaan umum</h2>
          <div>{questions.map(([q,a]) => <details key={q}>
            <summary>{q} <Plus size={20}/></summary><p>{a}</p>
          </details>)}</div>
        </section>
        <section className={s.last}>
          <h2>Coba dengan acaramu</h2>
          <Link href="/dashboard">Cari sponsor</Link>
        </section>
      </main>
      <footer className={s.footer}>
        <Brand/><span>Tech League · GDGoC IPB</span>
      </footer>
      <Mascot/>
    </div>
  );
}
