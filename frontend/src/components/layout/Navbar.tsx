import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export default function Navbar() {
  return (
    <header className="page-container">
      <nav className="flex h-18 lg:h-20 items-center justify-between border-b border-border">
        <Link
          href="/"
          className="flex items-center gap-2 text-forest"
        >
          <svg
            width="36"
            height="36"
            viewBox="0 0 36 36"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M4 22L17 9Q23 3 29 10L19 20"
              stroke="currentColor"
              strokeWidth="7"
            />

            <path
              d="M32 14L19 27Q13 33 7 26L17 16"
              stroke="currentColor"
              strokeWidth="7"
            />
          </svg>

          <span className="font-display text-[30px] font-extrabold tracking-[-0.07em]">
            sokong
          </span>
        </Link>

        <div className="flex items-center gap-9">
          <a
            href="#mitra"
            className="hidden text-sm font-medium text-muted transition-colors hover:text-forest sm:block"
          >
            Pilihan mitra
          </a>

          <a
            href="#cara-kerja"
            className="flex items-center gap-2 rounded-full bg-forest px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-forest-dark"
          >
            Cara kerja
            <ArrowUpRight size={16} />
          </a>
        </div>
      </nav>
    </header>
  );
}
