# SOKONG AI

SOKONG membantu koordinator sponsor acara kampus mencari mitra UMKM. Panitia menyebutkan kebutuhan, target tunai, dan fasilitas promosi yang sanggup diberikan. Sistem menyiapkan pilihan, lalu panitia dan UMKM meninjau draf yang sama.

Contoh kerja untuk Tech League GDGoC IPB. Gunakan data fiktif. Penerbitan di aplikasi hanya mencatat hasil uji. Tidak ada pembayaran, pengiriman pesan ke luar aplikasi, verifikasi identitas, atau tanda tangan digital.

## Coba versi publik

| Halaman | Isi |
| --- | --- |
| [sokong-ai.vercel.app](https://sokong-ai.vercel.app) | Beranda dan penjelasan cara kerja. |
| [Demo latihan](https://sokong-ai.vercel.app/dashboard/demo) | Bisa langsung dicoba tanpa kode akses. Memakai tarif contoh, tanpa Gemini. |
| [Ruang sponsor](https://sokong-ai.vercel.app/dashboard) | Pencarian mitra, negosiasi agen, persetujuan, dan bukti. Perlu kode akses dari tim. |
| [Dokumentasi API](https://sokong-backend.vercel.app/docs) | Daftar endpoint FastAPI. |

## Fitur dan batas kendali

- `/` memuat pengantar dengan tiket dua sisi, ilustrasi, dan maskot lebah 3D. Maskot terbang mengikuti posisi gulir, berganti ekspresi di tiap bagian, dan menampilkan tips saat diklik. Maskot bisa dikecilkan. Jika perangkat meminta gerak dikurangi atau WebGL gagal dimuat, yang tampil adalah gambar diam.
- `/dashboard/demo` adalah latihan di browser tanpa kode akses. Ubah jumlah peserta, tawarkan promosi tambahan, lalu coba kedua persetujuan. Latihan memakai tarif contoh untuk nasi ayam, tanpa Gemini atau penyimpanan.
- `/dashboard` memuat formulir acara, target Rp100.000 sampai Rp500.000, rekomendasi hingga tiga mitra, riwayat dan peran terpisah.
- Kebutuhan dipecah menjadi maksimal tiga paket mikro, misalnya konsumsi dan percetakan. Target Rp100.000 sampai Rp500.000 berlaku per paket. Tiap paket punya mitra, negosiasi, persetujuan, dan bukti sendiri.
- Valuasi membandingkan perkiraan nilai promosi (peserta × jangkauan × nilai kontak) dengan tunai dan barter. Semua tarifnya asumsi simulasi di `backend/valuation.py`. Ganti dengan hasil survei tim.
- Dukungan UMKM (tunai dan barter) dibatasi paling banyak 1,5 kali nilai promosi yang diterimanya. Agen mendahulukan barang, meminta tunai hanya bila nilai barang belum melebihi nilai promosi, dan menambah promosi atau mengurangi jumlah barang supaya seimbang. Batas ini juga berlaku saat manusia menawar ulang.
- Panitia memilih satu mitra per paket. Kedua pihak boleh menolak, mengubah nominal dalam batas paket, atau menyetujui. Revisi membatalkan semua suara versi lama.
- Setelah kedua persetujuan, aplikasi mengunci syarat, membuka cetak PDF dan membuat daftar bukti menurut promosi. Panitia menambahkan tautan HTTPS. Mitra dapat membukanya. Mitra meninjau secara manual, meminta perbaikan dengan alasan, atau menerima setiap bukti. Bukti yang diterima terkunci. Setelah semua diterima, status berubah menjadi selesai. Sistem tidak memeriksa isi tautan.
- `/dashboard/katalog` adalah latihan mandiri dari versi awal. Centang dan hasil cetaknya tidak dapat menerbitkan kesepakatan. Formulir agen bisa mengimpor hingga 800 karakter dari berkas TXT. Salin ringkasan PDF atau Word secara manual.

## Menjalankan di Windows

Siapkan Git, Node.js 22 LTS dengan npm, Python 3.12 dan dua terminal PowerShell di akar repositori. Koneksi internet diperlukan saat memasang dependensi dan memuat font Google untuk build awal. Kunci Gemini opsional.

Terminal pertama menjalankan API dan tes dengan database sementara untuk tes.

```powershell
Set-Location backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m unittest -v
$env:SOKONG_DEMO = '1'
.\.venv\Scripts\python.exe -m uvicorn main:app --host 127.0.0.1 --port 8000
```

Terminal kedua menjalankan antarmuka. Jika dependensi frontend sudah sesuai lockfile, lewati langkah npm ci.

```powershell
Set-Location frontend
npm ci
$env:NEXT_PUBLIC_API_URL = 'http://127.0.0.1:8000'
npm run dev
```

Buka [ruang sponsor](http://localhost:3000/dashboard) dan [dokumentasi FastAPI](http://127.0.0.1:8000/docs). Jika port berbeda, sesuaikan kedua alamat API dan asal frontend. Hentikan server dengan Ctrl+C. Jalankan `npm run lint` dan `npm run build` di folder frontend untuk pemeriksaan produksi.

## Skenario latihan dua menit

1. Gunakan contoh festival dengan 200 peserta, target Rp300.000, kebutuhan konsumsi dan fasilitas MC serta pembagian brosur. Biarkan Gemini nonaktif untuk mengikuti contoh ini persis.
2. Cari paket. Baca hasil penyaringan dan jejak tindakan. Pilih Ayam Geprek Juara Kos. Paket awalnya 9 box nasi karena promosi wajib hanya bernilai Rp98.000. Klik **Rundingkan dengan mitra**. Agen panitia menambah logo dan media sosial, lalu kedua agen sepakat di 15 box nasi senilai Rp225.000.
3. Baca percakapan tawar-menawar, lalu setujui sebagai panitia. Pastikan status masih menunggu dan belum muncul tombol cetak.
4. Pilih **Buka sebagai UMKM**. Tawar ulang menjadi 12 box dan tulis alasan. Kedua suara kembali kosong. Setujui v2 sebagai UMKM, pindah ke panitia dan setujui v2 yang sama.
5. Periksa jumlah 12 box, empat bukti promosi dan tombol cetak. Muat ulang halaman dan buka **Riwayat**. Draf masih tersimpan.
6. Buat pencarian lain untuk kopi tanpa stan. Hasil menjelaskan fasilitas yang kurang. Aktifkan stan dan MC, lalu cari lagi. Untuk mencoba penolakan, gunakan draf baru.

## Uji pemenuhan dan pelaporan

1. Gunakan 200 peserta, MC, pembagian brosur, logo, dan media sosial. Ketik “100 kotak nasi, cetak 2 spanduk”. Matikan Gemini agar hasil bisa diulang.
2. Pilih paket nasi. Stok contoh 40 kotak membatasi penawaran. Setelah negosiasi kedua agen, dukungan menjadi 15 dari 100 kotak. Target tanpa jumlah eksplisit memakai stok contoh sebagai acuan.
3. Setujui sebagai kedua pihak. Panitia dapat mencari sisa 85 kotak dengan mitra lain. Pencarian ini berdiri sendiri dan mengecualikan mitra sebelumnya. Jika tidak ada penyedia lain, hasil kosong. Periksa kembali anggaran dan fasilitas sebelum mengirim.
4. Simpan satu tautan HTTPS sebagai panitia. Sebagai UMKM, minta perbaikan disertai alasan. Kirim ulang sebagai panitia, kemudian terima sebagai UMKM. Ulangi untuk seluruh bukti sampai status selesai.

## Teknologi dan arsitektur

Next.js App Router, React, TypeScript, Tailwind CSS, CSS Modules, Motion dan Three.js (maskot 3D) berkomunikasi dengan FastAPI dan Pydantic. Penyimpanan menggunakan SQLite lokal atau PostgreSQL dengan psycopg. Katalog uji ada di `backend/umkm_data.json`. Konfigurasi promosi wajib untuk setiap ID ada di `PROFILES` dalam `backend/agent.py`.

| Berkas | Yang perlu dipahami tim |
| --- | --- |
| `frontend/src/app/dashboard/BriefForm.tsx` | Mengambil profil acara, batas, dan persetujuan penggunaan Gemini. |
| `frontend/src/app/dashboard/Agent.tsx` dan `api.ts` | Menangani sesi, permintaan API, daftar kasus dan pergantian tampilan. |
| `frontend/src/app/dashboard/Deal.tsx` | Menampilkan rincian paket, tugas manusia, jejak tindakan dan bukti. |
| `frontend/src/components/landing/Mascot.tsx` | Menampilkan maskot dan tips. `mascotScene.ts` memuat `public/maskot.glb` dengan Three.js, `mascotFace.ts` mengatur ekspresi, dan `flight.ts` mengatur jalur terbang. |
| `backend/main.py` | Memuat data, mengatur CORS, memasang router dan menyediakan simulasi katalog lama. |
| `backend/agent.py` | Menjalankan alat terpisah, membatasi pilihan model, dan menyiapkan rekomendasi. |
| `backend/negotiation.py` | Menjalankan agen panitia dan agen UMKM yang saling menawar, maksimal 5 giliran. Tiap agen hanya menerima data rahasia pihaknya. Server menolak usulan di luar batas. |
| `backend/packages.py` | Memecah kebutuhan dengan Gemini atau aturan, memeriksa barang dan jumlahnya tidak berubah, lalu membuat satu kasus per paket. |
| `backend/valuation.py` | Tarif asumsi serta perhitungan nilai eksposur dan barter. |
| `backend/workflow.py` | Memeriksa identitas, status, versi, kedua persetujuan dan penulisan atomik. |
| `backend/test_workflow.py` | Menguji 15 mitra, peran, kasus kosong, konflik dua tab, revisi, penolakan, penyimpanan, dan respons alat tiruan. |

### Cara membaca kode agen

Mulailah dari `make_case`, lalu ikuti `run_plan`. Ada satu agen Gemini dengan alat terbatas. Cabang lokal menjalankan aturan deterministik dan selalu berlabel simulasi.

1. `search_partners` mencari irisan istilah produk. Istilah katalog eksplisit pada kebutuhan diprioritaskan sebelum sinonim model. Fasilitas wajib yang tidak tersedia menggugurkan calon. Urutan awal memakai banyaknya kecocokan produk, lalu audiens, lalu dana yang tersedia. Filter jarak opsional memakai angka meter dari titik acuan tiap mitra di katalog. Jarak menjadi pembeda terakhir jika peringkat sama. Lokasi acara belum dipetakan ke koordinat dan stok belum terhubung ke inventaris nyata. Periksa jumlah dan syarat di kartu sebelum memilih.
2. `negotiate` menghitung penawaran simulasi sesuai profil mitra. Barang dan tunai disusun sampai batas 1,5 kali nilai promosi wajib. Harga barang dan nilai promosi memakai asumsi di `backend/valuation.py`.
3. Saat Gemini diaktifkan, hasil alat dikirim kembali sebagai respons fungsi. Model memilih kandidat untuk diuji. Jika ada kandidat tersisa, model dapat meminta perhitungan lain atau memanggil `prepare_draft` untuk menentukan rekomendasi utama. Setiap putaran harus mengurangi kandidat atau selesai. Maksimal lima permintaan model dengan batas waktu 20 detik per panggilan dan anggaran perencanaan 35 detik sebelum memulai panggilan baru. Respons tak valid atau gangguan model memicu pengulangan dengan aturan lokal yang tercatat di log.
4. Model tidak memiliki alat persetujuan. `POST /api/agen/kasus` menyimpan hasil pencarian berdasarkan UUID permintaan. `GET /api/agen/kasus` memuat maksimal 50 hasil terbaru sesuai peran. `POST /api/agen/kasus/{id}` memproses pilihan, keputusan atau bukti.
5. `version` adalah versi isi penawaran. `rev` adalah nomor setiap perubahan rekaman. Dua tab yang mengirim nomor perubahan sama tidak bisa menimpa satu sama lain karena operasi pembaruan database mensyaratkan nomor yang masih berlaku. Konflik menghasilkan HTTP 409. Muat ulang, periksa versi, lalu putuskan lagi.
6. Publikasi terjadi di transaksi yang mencatat persetujuan kedua. Draf ditolak tidak dapat diterbitkan. Buat pencarian baru untuk mengganti produk atau mitra.

## Konfigurasi dan akses demo

Tempatkan variabel server di lingkungan proses backend atau `backend/.env` yang tidak dilacak Git. Gunakan `frontend/.env.local` untuk alamat API publik saja.

| Variabel | Fungsi |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | URL dasar backend tanpa akhiran /api. Atur sebelum build frontend. |
| `FRONTEND_ORIGINS` | Origin frontend lengkap, dipisah koma, tanpa garis miring terakhir. Default localhost dan 127.0.0.1 port 3000. |
| `SOKONG_DEMO` | Nilai 1 untuk latihan lokal di loopback, tanpa login. Tombol berpindah peran menggunakan kode publik demo-panitia dan demo-mitra. Jangan gunakan pada server publik. Mode ini dinonaktifkan di Vercel. |
| `SOKONG_DB` | Lokasi SQLite opsional. Secara bawaan demo dan mode akses terpisah memakai basis data lokal berbeda. |
| `DATABASE_URL` | URL PostgreSQL persisten dengan TLS untuk deployment. Wajib di Vercel. Mode demo lokal selalu memakai SQLite. Tabel sokong_cases dibuat saat pertama kali diakses. |
| `SOKONG_PANITIA_KEY` | Kode akses privat satu tim panitia. Gunakan string acak unik minimal 20 karakter. |
| `SOKONG_UMKM_KEYS` | Objek JSON dengan ID sebagai kunci dan kode akses acak unik sebagai nilai. Contoh bentuk `{"umkm-03":"<kode-acak-mitra>"}`. Ganti placeholder. Hanya ID terdaftar yang bisa dipilih saat demo lokal dimatikan. |
| `GEMINI_API_KEY` | Kunci server opsional untuk mengaktifkan pilihan Gemini. Gunakan data sintetis. Profil acara dan data kandidat dapat dikirim ke model saat dipilih. |
| `GEMINI_MODEL` | Nama model yang mendukung pemanggilan fungsi. Default di kode `gemini-2.5-flash-lite`. Google membatasi model 2.5 untuk akun yang sudah pernah memakainya, jadi isi dengan `gemini-3.5-flash-lite` untuk proyek baru. Cek [daftar model Gemini](https://ai.google.dev/gemini-api/docs/models) bila model ditolak. |

## Deploy di Vercel

Versi publik terdiri dari dua proyek Vercel dari repositori yang sama. Datanya disimpan di PostgreSQL Neon.

| Proyek | Root Directory | Alamat | Variabel |
| --- | --- | --- | --- |
| Frontend | `frontend` | https://sokong-ai.vercel.app | `NEXT_PUBLIC_API_URL` |
| Backend | `backend` | https://sokong-backend.vercel.app | `FRONTEND_ORIGINS`, `DATABASE_URL`, `SOKONG_PANITIA_KEY`, `SOKONG_UMKM_KEYS`, `GEMINI_API_KEY`, `GEMINI_MODEL` |

Untuk memasang salinan sendiri:

1. Buat kedua proyek dengan Root Directory seperti di tabel.
2. Buat database Neon, lalu isi `DATABASE_URL` di proyek backend. Tabel dibuat otomatis.
3. Isi variabel backend lainnya. `FRONTEND_ORIGINS` harus memuat alamat frontend, misalnya `https://sokong-ai.vercel.app`. Tanpa itu, browser memblokir permintaan ke API.
4. Isi `NEXT_PUBLIC_API_URL` di proyek frontend dengan alamat backend.
5. Deploy ulang setiap kali variabel berubah.
6. Buka [`/api/agen/status`](https://sokong-backend.vercel.app/api/agen/status). Nilai `"database":"postgres"` berarti `DATABASE_URL` terbaca, dan `"ai":true` berarti kunci Gemini terisi. Setelah itu, tetap coba satu alur lengkap dari pencarian sampai bukti.

Untuk mencoba dua peran, buka dua sesi browser terpisah. Masuk dengan kode panitia di satu sesi dan kode UMKM yang dipilih di sesi lain. Jika ingin mendemonstrasikan seluruh katalog, daftarkan 15 kode. Bagikan kode uji kepada juri melalui kanal yang disediakan panitia. Jangan masukkan rahasia ke repo. Kode akses di sesi hilang ketika halaman dimuat ulang. Masuk ulang untuk melihat riwayat.

## Batas prototipe

Batas prototipe ini adalah satu tim panitia, kode akses per peran, dan data fiktif. Sebelum digunakan publik dengan data nyata, siapkan akun individual, pengelolaan akses, pembatasan permintaan, penanganan data pribadi, dan verifikasi kepemilikan usaha. Riwayat lokal, mode Gemini langsung, dan PostgreSQL perlu diuji terpisah. Jangan mendemonstrasikan aturan lokal sebagai panggilan Gemini.

## Lisensi dan kredit

Lisensi MIT mengikuti [LICENSE](LICENSE). Katalog contoh, frontend dan backend berasal dari repositori SOKONG-AI. Pustaka tercantum di [package.json](frontend/package.json) dan [requirements.txt](backend/requirements.txt). Ikon dari Lucide, font Geist dan Plus Jakarta Sans. Pengembangan dibantu ChatGPT dan Claude. ChatGPT dipakai untuk ide, penulisan dan perapian kode, dokumentasi, penelusuran masalah serta pengujian. Claude dipakai untuk kode agen, negosiasi dan valuasi, perapian tampilan, penelusuran masalah, pengujian, serta dokumentasi. Tim perlu meninjau penggunaan aktual dan mendeklarasikannya pada berkas lomba.
