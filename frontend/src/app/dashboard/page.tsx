import Navbar from "@/components/layout/Navbar";
import Explorer from "./Explorer";

export const metadata = { title: "Cari mitra · Sokong" };

export default function Dashboard() {
  return <><Navbar workspace/><main id="utama"><Explorer/></main></>;
}
