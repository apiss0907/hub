# Mercusuar — Laporan Desain & Verifikasi (`REPORT.md`)

## 1. Apa yang Dibangun

Prototipe statis siap GitHub Pages (tanpa framework, tanpa build step) pada branch `desain-hub`:

- **`DESIGN.md`** — Spesifikasi sistem desain lengkap: palet Light (`#FAF3E3` Milk Cream / `#F1E4C8` Latte Foam / `#2B1E16` Espresso) & Dark (`#2B1E16` / `#3A2A20` / `#5A4232` border / `#160E09` shadow), aksen modul (Lentera = Tomato `#FF5A36`, Tugas = Cobalt `#2F5BFF`, Keuangan = Mustard `#FFC23D`, Jadwal = Matcha `#8CC26B`), token `--urgent`, tipografi `Fraunces` + `Plus Jakarta Sans`, skala spasi/radius, aturan gerak *sticker press* & `prefers-reduced-motion`, panduan Do/Don't, serta tabel audit kontras.
- **`tokens.css`** — Variabel CSS untuk Light, Dark (`[data-theme="dark"]`), dan Auto (`@media (prefers-color-scheme: dark)`), termasuk `--ease-bounce`, `--dur-press`, `--dur-release`, `--shadow-sticker`, `--shadow-sticker-hover`, dan token `--urgent-*`.
- **`mock-data.json`** — Data tiruan realistis sesuai rutinitas (kelas `Basic Electricity`, `Program Design (C++)`, `Mandarin`, `English`, `Introduction to Computer Science`; tugas `HW4 Filter Op-Amp (Tinkercad)`; video Rajar `Kenapa Listrik Bisa Nyetrum?`; saldo `NT$` & `Rp`; status sistem bahasa manusiawi *"Bot jadwal belum jalan sejak 07:00"*).
- **`index.html` + `app.js`** — Prototipe klik penuh dengan satu fungsi pemuat data `loadData()` yang membaca `./mock-data.json`, mencakup ketujuh layar:
  1. **Lock screen**: buka kunci biometrik satu ketukan.
  2. **Beranda "Hari ini"**: sapaan personal (`Fraunces` italic aksen), bar perintah dengan tombol primer **Tomato**, kartu ringkas **Butuh kamu** bernuansa Mustard tepat di bawah bar perintah, kartu saldo hero Tomato miring `-1deg` (tersembunyi default; menampilkan `NT$` & `Rp` dalam dua baris saat dibuka), jadwal & to-do interaktif, tugas terdekat dengan chip `--urgent`, antrean Lentera, dan ringkasan kesehatan (*"2 dari 3 sistem lancar"*). Pada desktop `>=1024px`, tampil sebagai grid 2 kolom dengan *floating vertical rail* di sisi kiri.
  3. **Kotak perintah (bottom sheet)**: prediksi tujuan otomatis saat mengetik, satu baris chip rute horizontal tanpa membungkus (*scrollable*), serta animasi pop + ledakan 5 titik konfeti saat `Kirim`.
  4. **Kotak masuk "Butuh kamu"**: daftar item menunggu keputusan (pertanyaan Director, QC gagal Lentera, progres render laptop) dengan aksi penyelesaian.
  5. **Tab Modul (`Tugas`, `Lentera`, `Keuangan`, `Jadwal`)**: ringkasan beraksen modul masing-masing dan tombol `"Buka aplikasi lengkap"`.
  6. **Kesehatan sistem**: status laptop worker, status per sistem tanpa jargon, dan kuota AI gratis.
  7. **Pengaturan**: koneksi backend mock lokal (URL + token), toggle biometrik + tombol kunci sekarang, pemilih tema (`Terang` / `Gelap` / `Otomatis`), dan toggle **Mode ujian**.
- **`screenshots/`** — 40 tangkapan layar terverifikasi (10 tampilan × 4 kombinasi: `375-light`, `375-dark`, `1280-light`, `1280-dark`).

---

## 2. Ringkasan Hasil Audit Kontras (WCAG AA)

Seluruh **42 pasangan teks/latar** pada `tokens.css` (Light & Dark) lolos WCAG AA (`>= 4.5:1`, **0 gagal**). Detail lengkap ada di `DESIGN.md`. Poin kunci:

- Teks di atas blok **Tomato `#FF5A36`** memakai **Espresso `#2B1E16`** (`5.21:1`, lolos AA — menghindari `#FFFBF2` yang hanya `3.00:1`).
- Teks di atas blok **Cobalt `#2F5BFF`** memakai **`#FFFBF2`** (`5.01:1`, lolos AA).
- Chip *dashed* memakai teks gelap khusus pada tint Light (`#9E2207`, `#734A00`, `#193BB8`, `#295212` → `6.52:1` s.d. `8.08:1`) dan teks pastel cerah pada tint Dark (`#FF9C85`, `#FFD573`, `#A8BCFF`, `#B0E291` → `6.10:1` s.d. `9.80:1`).
- Verifikasi DOM via Chrome DevTools Protocol (`375px` & `1280px`, Light & Dark): **0 masalah overflow horizontal** (`scrollWidth <= innerWidth` pada seluruh 40 halaman) dan alur interaktif (buka kunci → buka saldo → kirim perintah) terverifikasi berjalan.

---

## 3. Pertanyaan Terbuka (Untuk Tahap Integrasi Backend)

1. **URL `"Buka aplikasi lengkap"` per modul**: URL GitHub Pages masing-masing aplikasi (Lentera, AI Study Team, Dashboard Pribadi) belum diisi di prototipe agar tidak menyentuh repo lain—perlu dipetakan saat integrasi.
2. **Fallback biometrik di desktop**: Pada browser/laptop tanpa sensor biometrik WebAuthn, apakah ingin memakai fallback PIN 4–6 digit atau langsung *bypass* jika WebAuthn tidak tersedia?
3. **Pelacakan pengeluaran Rupiah harian**: Saat ini `mock-data.json` mencatat `spent_today_twd`; jika kamu sering mencatat pengeluaran dalam `Rp` lewat Kotak perintah, apakah `spent_today` di Beranda perlu menampilkan `NT$` + `Rp` secara terpisah juga?
4. **Klasifikasi Kotak perintah**: Saat ini prediksi memakai pencocokan kata kunci lokal; saat disambungkan ke backend, apakah mau tetap instan di klien dulu atau memakai endpoint klasifikasi ringan?
