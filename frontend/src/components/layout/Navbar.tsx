import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import s from "./Navbar.module.css";

export function Brand() {
  return (
    <Link href="/" className={s.brand} aria-label="Sokong, beranda">
      <svg width="36" height="36" viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <path d="M4 22L17 9Q23 3 29 10L19 20M32 14L19 27Q13 33 7 26L17 16" stroke="currentColor" strokeWidth="7" />
      </svg>
      sokong
    </Link>
  );
}

export default function Navbar({ workspace = false }: { workspace?: boolean }) {
  return (
    <header>
      <a className={s.skip} href="#utama">Ke konten utama</a>
      <nav className={s.nav} aria-label="Utama">
        <Brand />
        {!workspace && <div className={s.links}>
          <a href="#cara-kerja">Cara kerja</a>
          <a href="#manfaat">Manfaat</a>
          <a href="#faq">FAQ</a>
        </div>}
        <Link className={s.open} href={workspace ? "/" : "/dashboard"}>
          {workspace ? "Ke beranda" : "Buka aplikasi"} <ArrowUpRight size={17} />
        </Link>
      </nav>
    </header>
  );
}
