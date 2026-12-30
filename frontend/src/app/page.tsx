import Link from "next/link";
import { ArrowUpRight, ArrowUp, Plus, Store, GraduationCap } from "lucide-react";
import Navbar, { Brand } from "@/components/layout/Navbar";
import Hero from "@/components/landing/Hero";
import Walkthrough from "@/components/landing/Walkthrough";
import s from "./page.module.css";

const questions = [
  ["Apa saja yang bisa dibarter?", "Panitia bisa menawarkan stan, logo di materi acara, atau penyebutan nama usaha. Sebagai gantinya, mitra bisa mendukung lewat makanan, cetak spanduk, jasa, atau voucer."],
  ["Apakah Sokong langsung menghubungi UMKM?", "Tidak. Contoh di sini dan simulasi di ruang panitia tidak mengirim pesan ke usaha mana pun. Panitia tetap perlu menghubungi calon mitra dan membahas syaratnya."],
  ["Apakah angka di tiket sudah pasti diterima?", "Angka pada tiket adalah contoh batas dukungan tunai. Nilai akhirnya perlu disepakati kedua pihak. Diskon dan produk dicatat terpisah dari uang tunai."],
  ["Bagaimana cara mencoba tanpa akun?", "Pilih Mulai cari sponsor, cari jenis dukungan, lalu pilih nama usaha. Kamu bisa mencoba hitungan per peserta dan memeriksa syarat promosi menggunakan data contoh."],
];

export default function Home() {
  return (
    <div id="atas">
      <Navbar/>
      <main id="utama">
        <Hero/>
        <Walkthrough/>
        <section className={s.benefits} id="manfaat">
          <h2>Satu acara.<br/><em>Dua pihak diuntungkan.</em></h2>
          <div className={s.columns}>
            <div><GraduationCap size={38} strokeWidth={1.6}/><h3>Untuk panitia</h3>
              <p>Masih kurang 40 nasi kotak? Cari mitra yang punya kapasitas itu, lalu cek apakah timmu bisa memenuhi permintaan promosinya.</p>
            </div>
            <div><Store size={35} strokeWidth={1.6}/><h3>Untuk UMKM</h3>
              <p>Satu stan di acara kampus bisa jadi tempat mengenalkan produk. Sepakati lokasi, waktu promosi, dan bukti yang bisa kamu periksa setelah acara.</p>
            </div>
          </div>
        </section>
        <section id="faq" className={s.faq}>
          <h2>Sering ditanya.</h2>
          <div>{questions.map(([q,a]) => <details key={q}>
            <summary>{q} <Plus size={20}/></summary><p>{a}</p>
          </details>)}</div>
        </section>
        <section className={s.last}>
          <h2>Acara berikutnya,<br/><em>siapa yang menyokong?</em></h2>
          <Link href="/dashboard">Mulai cari sponsor <ArrowUpRight size={20}/></Link>
        </section>
      </main>
      <footer className={s.footer}>
        <Brand/><span>Tech League · GDGoC IPB</span>
        <a href="#atas" aria-label="Kembali ke atas"><ArrowUp size={20}/></a>
      </footer>
    </div>
  );
}
