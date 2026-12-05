# Roadmap lengkap — Hub Mercusuar & semua proyek
Dibuat 5 Des 2026. Acuan isi: RENCANA_HUB.md. Centang [x] kalau sudah.
Pelaku: [Lu] = Hafidz, [Gw] = Claude, [AG] = Antigravity.

## Tahap 0 — Bersih-bersih keamanan  ✅ SELESAI
- [x] Share link sesi Claude Code dijadikan Private
- [x] File sementara Lentera dihapus (_repo_tmp, _src_tmp, _src_tmp2)
- [x] Token bot Telegram lama dicabut [Lu]
- [x] Key service account bot-keuangan dihapus; file credentials.json & jalankan.bat dihapus
- [x] Key DeepSeek dicabut; token GitHub fine-grained dihapus; GITHUB_TOKEN dihapus dari Script Properties

## Tahap 1 — Beresin yang setengah jadi
- [x] Gaya desain hub dipilih: Buku Taipei + gaya-desainku (krem, Fraunces + Plus Jakarta Sans, sticker press, bar mengambang)
- [x] Desain hub Fase A–D + jawaban pertanyaan selesai [AG]
- [x] Dashboard lama sudah pakai gaya krem-espresso + daftar bisa di-scroll (sesi lain, 5 Des)
- [x] AI Study: mode tulis tangan, Course opsional, Director lebih mandiri (asumsi), tombol file, halaman instan; 57 tes lolos; cadangan privat sinkron (5 Des)
- [ ] AI Study: cek Apps Script → Executions (run menganggur harus instan) [Lu]
- [ ] AI Study: pasang website di HP (Settings → Copy phone setup link → Add to Home Screen) [Lu]
- [ ] AI Study: coba 1 tugas beneran (HW berikutnya) [Lu] — sedang diuji 5 Des
- [ ] Lentera: tetapkan kriteria "selesai" (usul: 5 video berturut-turut lolos QC tanpa revisi manual → buat channel Rajar & mulai upload) [Lu]

## Tahap 2 — Hub v0 (cangkang beneran) [Gw]
- [x] Gabung branch desain-hub ke main, review kode Antigravity
- [x] Amankan semua teks dari data (escape ${t.title}, ${t.label}, ${t.sub}, dll.)
- [x] Kunci asli: WebAuthn (sidik jari HP / Windows Hello) + cadangan PIN 6 digit yang disimpan sebagai hash, bukan teks biasa
- [x] Setting koneksi tersimpan (URL /exec + token per sistem) dan bisa dipakai bersama aplikasi lain di apiss0907.github.io
- [x] Jadikan PWA: manifest, service worker, ikon, bisa dibuka offline
- [ ] Buat repo publik apiss0907/hub + GitHub Pages (tanpa rahasia), tes di HP [Lu pasang di HP]

## Tahap 3 — Fondasi API bersama (dipakai hub DAN router LINE) [Gw]
- [ ] Kontrak API sama untuk semua backend: aksi=status, aksi=ringkasan, aksi=line, token sama caranya
- [ ] Tambah aksi=ringkasan di backend Dashboard (keuangan, jadwal, to-do)
- [ ] Tambah aksi=ringkasan di AI Study Team
- [ ] Tambah aksi=ringkasan di Lentera
- [ ] Ganti isi loadData() dari mock-data.json ke 3 backend asli (+ cache terakhir untuk offline)
- [ ] Beranda "Hari ini" tampil data asli (v1 selesai) [Lu tes]

## Tahap 4 — Satu peluncur worker [Gw]
- [ ] Satu peluncur yang menyalakan worker.py (Lentera) + worker.js (AI Study) saat laptop hidup
- [ ] Lapor status online/offline ke hub (kartu "Laptop Online" + Kesehatan sistem jadi asli)

## Tahap 5 — v2: Kotak perintah + LINE satu channel
- [ ] Kotak perintah benar-benar mengirim ke sistem tujuan (tambah tugas / catat uang / jadwal / to-do / ide video) [Gw]
- [ ] Tebakan tujuan: lokal dulu; kalau ragu (<60%) tanya Gemini [Gw]
- [ ] LINE: ambil kode Apps Script bot lama (Keuangan Line, Schedule, List) lewat Chrome [Gw, Lu izinkan]
- [ ] LINE: buat Apps Script Router + pasang webhook channel terpilih (usul: channel AI Study Team) [Gw]
- [ ] LINE: tambah aksi=line di tiap backend [Gw]
- [ ] LINE: ganti token push semua backend ke channel baru (termasuk ringkasan_ dan Line.gs) [Gw]
- [ ] LINE: Rich Menu (Keuangan · Jadwal · To-do · Tugas · Video · Ringkasan) [Gw]
- [ ] LINE: tes satu per satu, link ulang akun kalau perlu, matikan webhook 3 channel lama [Lu + Gw]

## Tahap 6 — v3: Sistem saling nyambung (urut dari paling berguna)
- [ ] 5. Ringkasan pagi jam 7 lengkap (kuliah, deadline, video semalam, saldo minggu ini)
- [ ] 1. Deadline tugas otomatis masuk to-do + jadwal + pengingat H-2
- [ ] 4. Biaya langganan AI tercatat → biaya produksi per video
- [ ] 6. Laporan mingguan (tugas, video, uang, 1 saran AI)
- [ ] 3. study_notes AI Study → ide video "fakta sains" untuk Rajar
- [ ] 2. Render Lentera ikut jadwal kuliah (render berat saat laptop menganggur)

## Tahap 7 — Penyempurnaan
- [ ] Mode ujian beneran (Lentera jeda, notif hanya yang penting)
- [ ] Kesehatan sistem: kuota AI per provider dari data asli
- [ ] Router model bersama (dikerjakan saat ada model gratis yang mati lagi)
- [ ] Opsional: samakan gaya AI Study (Permen warung) dengan gaya hub

## Paralel — Lentera / Rajar
- [ ] Penuhi kriteria "selesai" → buat channel Rajar (email terpisah) → mulai upload YouTube/TikTok [Lu]

## Ditunda (dicatat saja)
- Redesign kantor Lentera 2D/3D
- Tokoh versi remaja (draf di desain_draft/)
