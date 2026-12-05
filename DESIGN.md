# Mercusuar — Design System (`DESIGN.md`)

**Arah visual**: Hangat, playful, dan personal — menggabungkan kanvas dot-paper **Milk Cream & Espresso**, tipografi **Fraunces + Plus Jakarta Sans**, border tegas `2px`, bayangan *sticker* offset tanpa blur, serta interaksi pegas taktil.

---

## 1. Palet Warna & Peran (Light & Dark)

> **Aturan keras**: Tidak pernah memakai putih murni (`#FFFFFF`) maupun hitam murni (`#000000`).

### Light Mode (Default)
| Token | Hex | Peran |
|---|---|---|
| `--bg` | `#FAF3E3` | Latar utama **Milk Cream** dengan tekstur dot-grid |
| `--dot` | `#D9C7A3` | Titik dot-paper (`1.15px` setiap `16px`) |
| `--surface` | `#F1E4C8` | Permukaan kartu utama (**Latte Foam**) & floating pill bar |
| `--surface-alt` | `#FFFBF2` | Kartu bersarang, input, tombol netral, field modal |
| `--ink` | `#2B1E16` | Teks utama (**Espresso**), border sticker `2px`, bayangan offset |
| `--ink-muted` | `#6B5444` | Teks sekunder (**Mocha**) & metadata |
| `--border-soft` | `#D9C7A3` | Garis pemisah halus (**Toasted Oat**), garis putus-putus internal |

### Dark Mode (`[data-theme="dark"]` & `auto`)
| Token | Hex | Peran |
|---|---|---|
| `--bg` | `#2B1E16` | Latar utama **Espresso** dengan dot-grid halus |
| `--dot` | `#4A3528` | Titik dot-paper gelap |
| `--surface` | `#3A2A20` | Permukaan kartu utama & floating pill bar |
| `--surface-alt` | `#463327` | Permukaan input & kartu bersarang |
| `--ink` | `#FAF3E3` | Teks utama (**Milk Cream**) |
| `--ink-muted` | `#D9C7A3` | Teks sekunder (**Warm Oat**) |
| `--border-sticker` | `#5A4232` | Border kartu `2px` agar tetap terpisah jelas dari latar |
| `--shadow-color` | `#160E09` | Bayangan offset *sticker* cokelat pekat |

### Aksen Modul & Semantik
| Modul / Peran | Warna Utama | Teks di atas Solid | Chip Tint (Light / Dark) | Chip Text (Light / Dark) |
|---|---|---|---|---|
| **Lentera** & Aksi Primer (`Kirim`, Hero Saldo) | Tomato Pop `#FF5A36` | `#2B1E16` (5.21:1) | `#FFE5DE` / `#522920` | `#9E2207` / `#FF9C85` |
| **Keuangan** & Tab Aktif / Butuh Kamu | Mustard `#FFC23D` | `#2B1E16` (10.03:1) | `#FFF2CC` / `#4B3917` | `#734A00` / `#FFD573` |
| **Tugas** (khusus modul Tugas) | Cobalt `#2F5BFF` | `#FFFBF2` (5.01:1) | `#E6ECFF` / `#24305E` | `#193BB8` / `#A8BCFF` |
| **Jadwal & To-do** & Worker Online | Matcha `#8CC26B` | `#2B1E16` (7.73:1) | `#EAF5E2` / `#2B3F21` | `#295212` / `#B0E291` |
| **Urgensi Deadline** (`--urgent`) | `#2B1E16` / `#1B120C` | `#FAF3E3` (14.61:1+) | — | Ikon jam Mustard `#FFC23D`; *overdue* + titik berdenyut `--tomato` |

---

## 2. Tipografi (Maks 2 Keluarga Google Fonts)

- **Display & Angka Besar**: `Fraunces` (`opsz`, weight `700`–`900`, plus *italic* `900` untuk satu kata aksen pada sapaan Beranda seperti *"Selamat **malam**, Hafidz"*).
- **UI & Body**: `Plus Jakarta Sans` (weight `500`, `600`, `700`, `800`).

| Token | Ukuran | Pemakaian |
|---|---|---|
| `--text-2xl` | `30px` (`1.875rem`) | Angka saldo hero, judul layar Lock |
| `--text-xl` | `24px` (`1.5rem`) | Sapaan Beranda, judul layar & sheet |
| `--text-lg` | `20px` (`1.25rem`) | Judul kartu utama & angka sekunder |
| `--text-md` | `16px` (`1rem`) | Judul item tugas / video |
| `--text-base` | `14px` (`0.875rem`) | Body copy, item to-do, input perintah |
| `--text-sm` | `12px` (`0.75rem`) | Metadata, kelas, label tombol pill |
| `--text-xs` | `11px` (`0.6875rem`) | Kicker, dashed chip, label tab navigasi |

---

## 3. Spasi, Radius & Bayangan Sticker

- **Spasi**: Kelipatan `4px` (`4`, `8`, `12`, `16`, `20`, `24`, `32`). Jarak antar kartu Beranda `14px` (mobile) / `16px` (grid 2 kolom desktop).
- **Radius**:
  - Kartu utama: `--radius-card` (`22px`, rentang `20–24px`).
  - Kartu dalam / input / box kecil: `--radius-sm` (`12px`) hingga `--radius-md` (`16px`).
  - Bottom sheet: `--radius-sheet` (`26px` di sudut atas).
  - Tombol, chip dashed, floating bar, toggle: `--radius-pill` (`999px`).
- **Border & Bayangan Sticker**:
  - Border kartu & kontrol interaktif: `2px solid var(--border-sticker)`.
  - `--shadow-sticker`: `4px 4px 0 var(--shadow-color)` (kartu & tombol utama).
  - `--shadow-sticker-sm`: `3px 3px 0 var(--shadow-color)` (chip aktif & tombol sekunder).
  - `--shadow-sticker-hover`: `5px 5px 0 var(--shadow-color)`.
  - `--shadow-sticker-pressed`: `0 0 0 var(--shadow-color)` (tenggelam ke dalam bayangan).
  - **Tanpa blur shadow**: Semua shadow tajam (`blur = 0`).

---

## 4. Gerak & Animasi (`tokens.css`)

| Token | Nilai | Peran |
|---|---|---|
| `--ease-bounce` | `cubic-bezier(0.34, 1.56, 0.64, 1)` | Pantulan overshoot saat tombol dilepas, tab pindah, knob toggle |
| `--dur-press` | `80ms` | Penekanan cepat ke posisi `translate(4px, 4px) scale(0.97)` |
| `--dur-release` | `280ms` | Pemulihan elastis melewati titik istirahat lalu stabil |

### Aturan Gerak Komponen
1. **Sticker Press** (semua tombol, chip, kartu dapat-diketuk, item bar):
   - *Rest*: `2px` border + `--shadow-sticker`.
   - *Hover (desktop)*: `translate(-1px, -1px)` + `--shadow-sticker-hover`.
   - *Pressed*: `translate(4px, 4px) scale(0.97)` + shadow `0` (`80ms`).
   - *Release*: kembali dengan `--ease-bounce` (`280ms`).
2. **Primary `Kirim` Success Pop**: `scale(1 → 1.08 → 1)` + ledakan 5 titik konfeti/sparkle dalam warna aksen modul tujuan.
3. **Checkbox To-do**: tanda centang membesar dengan overshoot; teks to-do tercoret animasi kiri-ke-kanan (`scaleX(0 → 1)`).
4. **Progress Bar**: pengisian bar diakhiri wiggle ringan (`skewX` / `scaleX` mikro).
5. **Toggle (`Tema`, `Mode ujian`)**: knob meluncur menggunakan `--ease-bounce`.
6. **Floating Pill Bar**:
   - Mobile (`<1024px`): meluncur turun saat scroll ke bawah, muncul lagi saat scroll ke atas atau berhenti; tombol `Perintah` dari bar atas menyusut/muncul sebagai pill Tomato mengambang saat input atas tergulung keluar layar.
   - Desktop (`>=1024px`): tampil tetap sebagai *floating vertical rail* di sisi kiri.
   - Tab aktif: highlight pil Mustard `#FFC23D` berpindah antar tab + ikon melompat halus.
7. **`prefers-reduced-motion: reduce`**: seluruh pergeseran posisi, wiggle, hop, dan konfeti dinonaktifkan; hanya memakai perubahan warna, opacity, atau ketebalan bayangan.

---

## 5. Komponen Utama

- **Lock Screen**: Satu ketukan biometrik dengan emblem Mercusuar, menjaga saldo & inbox tetap terlindungi.
- **Hero Saldo Card**: Blok Tomato Pop `#FF5A36`, miring `-1deg`, teks Espresso `#2B1E16`, angka `Fraunces` tersembunyi default (`•••••••`). Saat dibuka menampilkan `NT$` dan `Rp` pada **dua baris terpisah**.
- **Dashed Module Chips**: Garis `1.5px dashed currentColor` dengan latar tint modul agar pengelompokan modul langsung terbaca.
- **Urgency Chip (`--urgent`)**: Kapsul Espresso `#2B1E16` + teks Milk Cream + ikon jam Mustard `#FFC23D` (ditambah titik berdenyut jika *overdue*).
- **Kotak Perintah Sheet**: 1 input teks; deteksi rute langsung (`Tugas` / `Video` / `Uang` / `Jadwal` / `To-do`) pada **satu baris chip horizontal yang bisa di-scroll tanpa membungkus baris**.
- **Butuh Kamu Preview**: Muncul otomatis di Beranda tepat di bawah input perintah bila ada item menunggu (2 item teratas + tombol `"Lihat semua 3"`), bergaya sticker bernuansa Mustard.
- **Kesehatan Sistem**: Bahasa manusiawi (*"2 dari 3 sistem lancar"*), menyebut nama kendala langsung (*"Bot jadwal belum jalan sejak 07:00"*), plus status laptop worker & kuota AI gratis.
- **Pengaturan & Mode Ujian**: Pengaturan endpoint/token per sistem (mock lokal), kunci biometrik, tema `Terang / Gelap / Otomatis`, dan toggle **Mode ujian** yang menyederhanakan distraksi di Beranda saat fokus belajar.

---

## 6. Do / Don't

- **Do**: Gunakan border `2px`, sudut `22px` untuk kartu, chip *dashed* sesuai warna modul, dan `transform` / `opacity` saja untuk animasi.
- **Do**: Pastikan target sentuh `>= 44px`, `:focus-visible` ring terlihat jelas (`3px solid var(--focus-ring)`), dan semua teks memakai Bahasa Indonesia kasual.
- **Don't**: Jangan gunakan `#FFFFFF` atau `#000000`, jangan gunakan Cobalt di luar modul Tugas, jangan gunakan Tomato untuk urgency deadline, jangan gunakan shadow blur atau gradien neon AI generik, dan jangan membungkus chip rute Kotak Perintah ke dua baris.

---

## 7. Hasil Audit Kontras WCAG AA (42 Pasangan Terverifikasi)

Seluruh pasangan diuji dengan rumus luminansi relatif WCAG 2.1 (`>= 4.5:1` untuk teks normal):

| Pasangan | Foreground | Background | Rasio | Status |
|---|---|---|---|---|
| Light: `--ink` on `--bg` | `#2B1E16` | `#FAF3E3` | 14.61:1 | PASS AA |
| Light: `--ink` on `--surface` | `#2B1E16` | `#F1E4C8` | 12.82:1 | PASS AA |
| Light: `--ink` on `--surface-alt` | `#2B1E16` | `#FFFBF2` | 15.64:1 | PASS AA |
| Light: `--ink-muted` on `--bg` | `#6B5444` | `#FAF3E3` | 6.38:1 | PASS AA |
| Light: `--ink-muted` on `--surface` | `#6B5444` | `#F1E4C8` | 5.60:1 | PASS AA |
| Light: `--ink-muted` on `--surface-alt` | `#6B5444` | `#FFFBF2` | 6.83:1 | PASS AA |
| Light: `--tomato-ink` on `--tomato` | `#2B1E16` | `#FF5A36` | 5.21:1 | PASS AA |
| Light: `--mustard-ink` on `--mustard` | `#2B1E16` | `#FFC23D` | 10.03:1 | PASS AA |
| Light: `--cobalt-ink` on `--cobalt` | `#FFFBF2` | `#2F5BFF` | 5.01:1 | PASS AA |
| Light: `--matcha-ink` on `--matcha` | `#2B1E16` | `#8CC26B` | 7.73:1 | PASS AA |
| Light: `--urgent-fg` on `--urgent-bg` | `#FAF3E3` | `#2B1E16` | 14.61:1 | PASS AA |
| Light: `--urgent-icon` on `--urgent-bg` | `#FFC23D` | `#2B1E16` | 10.03:1 | PASS AA |
| Light: `--tomato-text` on `--tomato-tint` | `#9E2207` | `#FFE5DE` | 6.52:1 | PASS AA |
| Light: `--tomato-text` on `--bg` | `#9E2207` | `#FAF3E3` | 7.07:1 | PASS AA |
| Light: `--tomato-text` on `--surface` | `#9E2207` | `#F1E4C8` | 6.21:1 | PASS AA |
| Light: `--mustard-text` on `--mustard-tint` | `#734A00` | `#FFF2CC` | 6.95:1 | PASS AA |
| Light: `--mustard-text` on `--surface` | `#734A00` | `#F1E4C8` | 6.16:1 | PASS AA |
| Light: `--cobalt-text` on `--cobalt-tint` | `#193BB8` | `#E6ECFF` | 7.55:1 | PASS AA |
| Light: `--cobalt-text` on `--surface` | `#193BB8` | `#F1E4C8` | 7.07:1 | PASS AA |
| Light: `--matcha-text` on `--matcha-tint` | `#295212` | `#EAF5E2` | 8.08:1 | PASS AA |
| Light: `--matcha-text` on `--surface` | `#295212` | `#F1E4C8` | 7.22:1 | PASS AA |
| Dark: `--ink` on `--bg` | `#FAF3E3` | `#2B1E16` | 14.61:1 | PASS AA |
| Dark: `--ink` on `--surface` | `#FAF3E3` | `#3A2A20` | 12.40:1 | PASS AA |
| Dark: `--ink` on `--surface-alt` | `#FAF3E3` | `#463327` | 10.77:1 | PASS AA |
| Dark: `--ink-muted` on `--bg` | `#D9C7A3` | `#2B1E16` | 9.73:1 | PASS AA |
| Dark: `--ink-muted` on `--surface` | `#D9C7A3` | `#3A2A20` | 8.26:1 | PASS AA |
| Dark: `--ink-muted` on `--surface-alt` | `#D9C7A3` | `#463327` | 7.17:1 | PASS AA |
| Dark: `--tomato-ink` on `--tomato` | `#2B1E16` | `#FF5A36` | 5.21:1 | PASS AA |
| Dark: `--mustard-ink` on `--mustard` | `#2B1E16` | `#FFC23D` | 10.03:1 | PASS AA |
| Dark: `--cobalt-ink` on `--cobalt` | `#FFFBF2` | `#2F5BFF` | 5.01:1 | PASS AA |
| Dark: `--matcha-ink` on `--matcha` | `#2B1E16` | `#8CC26B` | 7.73:1 | PASS AA |
| Dark: `--urgent-fg` on `--urgent-bg` | `#FAF3E3` | `#1B120C` | 16.68:1 | PASS AA |
| Dark: `--urgent-icon` on `--urgent-bg` | `#FFC23D` | `#1B120C` | 11.45:1 | PASS AA |
| Dark: `--tomato-text` on `--tomato-tint` | `#FF9C85` | `#522920` | 6.10:1 | PASS AA |
| Dark: `--tomato-text` on `--surface` | `#FF9C85` | `#3A2A20` | 6.75:1 | PASS AA |
| Dark: `--tomato-text` on `--bg` | `#FF9C85` | `#2B1E16` | 7.96:1 | PASS AA |
| Dark: `--mustard-text` on `--mustard-tint` | `#FFD573` | `#4B3917` | 7.92:1 | PASS AA |
| Dark: `--mustard-text` on `--surface` | `#FFD573` | `#3A2A20` | 9.80:1 | PASS AA |
| Dark: `--cobalt-text` on `--cobalt-tint` | `#A8BCFF` | `#24305E` | 6.81:1 | PASS AA |
| Dark: `--cobalt-text` on `--surface` | `#A8BCFF` | `#3A2A20` | 7.38:1 | PASS AA |
| Dark: `--matcha-text` on `--matcha-tint` | `#B0E291` | `#2B3F21` | 7.70:1 | PASS AA |
| Dark: `--matcha-text` on `--surface` | `#B0E291` | `#3A2A20` | 9.23:1 | PASS AA |

**Total: 42/42 pasangan lolos WCAG AA (0 gagal).**
