# Frontend SOKONG AI

Antarmuka SOKONG AI, dibuat dengan Next.js App Router, React, dan TypeScript. Versi publiknya ada di [sokong-ai.vercel.app](https://sokong-ai.vercel.app). Penjelasan produk, backend, dan deploy ada di [README utama](../README.md).

## Menjalankan

Siapkan Node.js 22 LTS. Jalankan backend lebih dulu sesuai README utama, lalu buka PowerShell di folder ini.

```powershell
npm ci
$env:NEXT_PUBLIC_API_URL = 'http://127.0.0.1:8000'
npm run dev
```

Buka http://localhost:3000. Halaman `/dashboard/demo` bisa dicoba tanpa backend. Supaya alamat API tidak perlu diisi setiap kali, simpan `NEXT_PUBLIC_API_URL=http://127.0.0.1:8000` di `.env.local`. Jangan simpan rahasia di sana karena variabel `NEXT_PUBLIC_` ikut terkirim ke browser.

Sebelum push, jalankan:

```powershell
npm run lint
npm run build
```

## Halaman

| Alamat | Berkas | Isi |
| --- | --- | --- |
| `/` | `src/app/page.tsx` | Beranda, cara kerja, FAQ, dan maskot. |
| `/dashboard` | `src/app/dashboard/Agent.tsx` | Ruang sponsor: pencarian, negosiasi, persetujuan, dan bukti. |
| `/dashboard/demo` | `src/app/dashboard/demo/page.tsx` | Latihan di browser tanpa kode akses. |
| `/dashboard/katalog` | `src/app/dashboard/Explorer.tsx` | Latihan katalog dari versi awal. |

Semua permintaan ruang sponsor ke backend lewat `src/app/dashboard/api.ts`.

## Maskot 3D

Kodenya ada di `src/components/landing/`.

- `Mascot.tsx` menampilkan maskot, tips, dan tombol untuk mengecilkannya.
- `mascotScene.ts` memuat `public/maskot.glb` dengan Three.js dan menggerakkan badan serta sayap.
- `mascotFace.ts` mengatur ekspresi wajah.
- `flight.ts` mengatur jalur terbang saat halaman digulir.

Nama bagian di berkas GLB, seperti `Head`, `Wing.L`, dan `Arm.R`, dipakai langsung oleh kode. Pertahankan nama itu jika modelnya diganti.
