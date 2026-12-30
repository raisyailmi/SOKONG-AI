import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Explorer from "../Explorer";
import s from "../agent.module.css";

export const metadata = { title: "Katalog mitra · Sokong" };

export default function Catalog() {
  return <><Navbar workspace/><main id="utama">
    <p className={s.catalog}><Link href="/dashboard"><ArrowLeft size={17}/> Ruang sponsor</Link>
      Katalog dan latihan mandiri. Persetujuan dua pihak tersedia di ruang sponsor.</p>
    <Explorer/>
  </main></>;
}
