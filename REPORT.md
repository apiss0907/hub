# Mercusuar — Laporan Desain & Verifikasi (`REPORT.md`)

## 1. Apa yang Dibangun

Prototipe UI statis siap GitHub Pages (tanpa framework, tanpa build step) pada branch `desain-hub`:

- **`DESIGN.md`** — Spesifikasi sistem desain lengkap: palet Light (`#FAF3E3` Milk Cream / `#F1E4C8` Latte Foam / `#2B1E16` Espresso) & Dark (`#2B1E16` / `#3A2A20`, border `#5A4232`, shadow `#160E09`), aksen modul (Lentera = Tomato `#FF5A36`, Tugas = Cobalt `#2F5BFF`, Keuangan = Mustard `#FFC23D`, Jadwal = Matcha `#8CC26B`), token `--urgent`, tipografi `Fraunces` + `Plus Jakarta Sans`, skala spasi/radius, aturan gerak *sticker press* & `prefers-reduced-motion`, panduan Do/Don't, serta tabel audit kontras.
- **`tokens.css`** — Variabel CSS untuk Light, Dark (`[data-theme="dark"]`), dan Auto (`@media (prefers-color-scheme: dark)`), termasuk `--ease-bounce`, `--dur-press`, `--dur-release`, `--shadow-sticker`, `--shadow-sticker-hover`, dan token `--urgent-*`.
- **`mock-data.json`** — Data tiruan realistis sesuai rutinitas (kelas `Basic Electricity`, `Program Design (C++)`, `Mandarin`, `English`, `Introduction to Computer Science`; tugas `HW4 Filter Op-Amp (Tinkercad)`; video Rajar `Kenapa Listrik Bisa Nyetrum?`; saldo `NT$` & `Rp`; pengeluaran hari ini `spent_today_twd` & `spent_today_idr`; status sistem bahasa manusiawi *"Bot jadwal belum jalan sejak 07:00"*).
- **`index.html` + `app.js`** — Prototipe klik penuh dengan satu fungsi pemuat data `loadData()` dari `mock-data.json`, mencakup ketujuh layar:
  1. **Lock screen (Biometrik + Fallback PIN 6 digit)**: satu ketukan biometrik + tautan fallback ke papan angka PIN 6 digit bergaya *sticker* (`Fraunces` dots, efek tekan *sticker press*, getar + kilat Tomato saat PIN salah pada `000000`, tautan kembali *"Pakai biometrik"*; di prototipe 6 digit lainnya membuka kunci).
  2. **Beranda "Hari ini"**: sapaan personal (`Fraunces` italic aksen), bar perintah dengan tombol primer **Tomato**, kartu ringkas **Butuh kamu** bernuansa Mustard tepat di bawah bar perintah, kartu saldo hero Tomato miring `-1deg` (tersembunyi default; menampilkan `NT$` & `Rp` dua baris saat dibuka; pengeluaran hari ini `NT$` & `Rp` dua baris terpisah dan otomatis sembunyi bila bernilai `0`), jadwal & to-do interaktif, tugas terdekat dengan chip `--urgent`, antrean Lentera, dan ringkasan kesehatan (*"2 dari 3 sistem lancar"*). Pada desktop `>=1024px`, tampil sebagai grid 2 kolom dengan *floating vertical rail* di sisi kiri.
  3. **Kotak perintah (bottom sheet)**: prediksi rute lokal lewat satu fungsi `predictRoute(text) -> { route, confidence }`, menampilkan gaya **"Yakin?"** saat `confidence < 60%`, satu baris chip rute horizontal tanpa membungkus (*scrollable*), serta animasi pop + ledakan 5 titik konfeti saat `Kirim`.
  4. **Kotak masuk "Butuh kamu"**: daftar item menunggu keputusan (pertanyaan Director, QC gagal Lentera, progres render laptop) dengan aksi penyelesaian.
  5. **Tab Modul (`Tugas`, `Lentera`, `Keuangan`, `Jadwal`)**: ringkasan beraksen modul masing-masing dan tombol `"Buka aplikasi lengkap"` yang membaca objek konfigurasi tunggal `MODULE_URLS` di `app.js` dan membuka di tab yang sama (`apiss0907.github.io/lentera/lentera.html`, `/ai-study-team/`, `/dashboard/`).
  6. **Kesehatan sistem**: status laptop worker, status per sistem tanpa jargon, dan kuota AI gratis.
  7. **Pengaturan**: tampilan koneksi backend mock lokal (URL + token), toggle biometrik + tombol kunci sekarang, pemilih tema (`Terang` / `Gelap` / `Otomatis`), dan toggle **Mode ujian**.
- **`screenshots/`** — 48 tangkapan layar terverifikasi (12 tampilan termasuk PIN fallback & status `"Yakin?"` × 4 kombinasi: `375-light`, `375-dark`, `1280-light`, `1280-dark`).

---

## 2. Ringkasan Hasil Audit Kontras (WCAG AA)

Seluruh **42 pasangan teks/latar** pada `tokens.css` (Light & Dark) lolos WCAG AA (`>= 4.5:1`, **0 gagal**). Detail lengkap ada di `DESIGN.md`. Poin kunci:

- Teks di atas blok **Tomato `#FF5A36`** memakai **Espresso `#2B1E16`** (`5.21:1`, lolos AA).
- Teks di atas blok **Cobalt `#2F5BFF`** memakai **`#FFFBF2`** (`5.01:1`, lolos AA).
- Chip `"Yakin?"` (`--mustard` `#FFC23D` dengan teks `#2B1E16`) memiliki rasio `10.03:1` (lolos AA).
- Chip *dashed* memakai teks gelap khusus pada tint Light (`6.52:1` s.d. `8.08:1`) dan teks pastel cerah pada tint Dark (`6.10:1` s.d. `9.80:1`).
- Verifikasi DOM via Chrome DevTools Protocol (`375px` & `1280px`, Light & Dark): **0 masalah overflow horizontal** (`scrollWidth <= innerWidth` pada seluruh 48 tangkapan layar) serta uji interaktif (PIN salah `000000` → unlock `123456` → tampilan 2 baris pengeluaran `NT$ 245` / `Rp 45.000` → prediksi rendah `"Yakin? · To-do (55%)"` → prediksi tinggi `"Uang · 93% yakin"` → kirim memperbarui pengeluaran hari ini ke `NT$ 305`) terverifikasi berjalan.

---

## 3. Catatan Batas Scope (Untuk Implementasi Logika oleh Claude)

Sesuai arahan, bagian berikut sengaja tetap **mock UI** dan siap disambungkan pada tahap logika/backend:
- WebAuthn platform authenticator asli (dan penghitung 3x gagal ke PIN).
- Penyimpanan pengaturan koneksi backend, token, dan preferensi ke `localStorage` / backend.
- Koneksi Apps Script asli, service worker / manifest PWA, dan deployment ke GitHub Pages `main`.
