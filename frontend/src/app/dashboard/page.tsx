import Navbar from "@/components/layout/Navbar";
import Agent from "./Agent";

export const metadata = { title: "Ruang sponsor · Sokong" };

export default function Dashboard() {
  return <><Navbar workspace/><main id="utama"><Agent/></main></>;
}
