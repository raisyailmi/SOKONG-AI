import Navbar from "@/components/layout/Navbar";
import Hero from "@/components/landing/Hero";

export default function Home() {
  return (
    <>
      <Navbar />

      <main>
        <Hero />
      </main>

      <footer className="page-container flex flex-wrap gap-3 items-center justify-between border-t border-border py-7 text-sm text-muted">
        <span>© 2026 Sokong</span>
        <span>Tech League · GDGoC IPB</span>
      </footer>
    </>
  );
}
