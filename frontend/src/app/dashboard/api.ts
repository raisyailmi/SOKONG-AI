export const facilities = {
  stan: "Stan", mc: "Sebutan MC", logo: "Logo / stiker", sosial: "Media sosial",
  distribusi: "Bagi brosur / voucer", presentasi: "Presentasi", banner: "X-banner",
};

export const labels = {
  selesai: "Kerja sama selesai", pilihan: "Pilih mitra", kosong: "Belum cocok", menunggu: "Menunggu persetujuan",
  ditolak: "Ditolak", terbit: "Disetujui kedua pihak",
};

export type Facility = keyof typeof facilities;
export type Role = "panitia" | "mitra";
export type Info = { demo: boolean; ai: boolean; database: string };
export type Brief = {
  event: string; location: string; audience: string; goal: string; target: number;
  excluded?: string[]; radius_m?: number | null; people: number; facilities: Facility[]; use_ai: boolean;
};
export type Value = {
  exposure: Partial<Record<Facility, number>>; exposure_total: number;
  goods: {item: string; qty: number; unit: number; amount: number; max?: number}[];
  barter_total: number; support_total: number; ratio: number; ceiling?: number;
};
export type Group = { id: string; index: number; total: number; name: string; goal: string };
export type Offer = {
  id: string; name: string; cap: number; cash: number; per_person: number; gap: number;
  demand?: number[]; distance?: string; barter: string; return_for: string; needs: Facility[]; hits: string[]; audience_hits: string[];
  value?: Value;
};
export type Turn = {
  by: Role; action: "usul" | "terima" | "mundur"; cash: number | null; terms?: string;
  facilities: Facility[]; message: string;
};
export type Talk = { partner: string; agreed: boolean; mode: string; note?: string | null; turns: Turn[] };
export type RecordData = {
  id: string; rev: number; version: number; mode: string; status: keyof typeof labels;
  brief: Brief; options: Offer[]; blocked: {name: string; missing: Facility[]}[];
  offer: Offer | null; talk?: Talk; group?: Group; exposure?: Partial<Record<Facility, number>>; approvals: Role[]; evidence: {state?: "dikirim"|"diterima"|"perbaiki"; note?: string; label: string; link: string | null}[];
  log: {at: string; action: string; summary: string}[];
};
export type HistoryData = { role: Role; items: RecordData[] };
export type Decision =
  | {action: "pilih"; partner_id: string}
  | {action: "setuju"}
  | {action: "tolak"; note: string}
  | {action: "revisi"; cash: number; goods?: number[]; note: string}
  | {action: "validasi"|"perbaiki"; index: number; note?: string}
  | {action: "bukti"; index: number; link: string};

export const rp = (n: number) => "Rp" + n.toLocaleString("id-ID");
export const time = (s: string) => new Date(s).toLocaleString("id-ID", {
  day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jakarta",
}) + " WIB";

export async function request<T>(path: string, key = "", body?: object): Promise<T> {
  let base = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "");
  if (!base && ["localhost","127.0.0.1"].includes(location.hostname)) base = "http://127.0.0.1:8000";
  if (!base) throw new Error("NEXT_PUBLIC_API_URL belum diatur. Hubungi pengelola.");
  let res;
  try {
    res = await fetch(base + "/api/agen/" + path, {
      method: body ? "POST" : "GET", cache: "no-store", signal: AbortSignal.timeout(60000),
      headers: { ...(key ? {Authorization: "Bearer " + key} : {}),
                 ...(body ? {"Content-Type": "application/json"} : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error("Server belum merespons. Cek koneksi, lalu muat ulang riwayat sebelum mencoba lagi.");
  }
  const json = await res.json().catch(() => null);
  if (!res.ok || !json) {
    throw new Error(typeof json?.detail === "string" ? json.detail :
      res.status === 422 ? "Periksa isian, nominal, dan tautan yang digunakan." : "Server gagal memproses permintaan.");
  }
  return json as T;
}
