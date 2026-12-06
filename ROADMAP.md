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
  - Diubah 6 Des (permintaan Hafidz): aplikasi terbuka tanpa kunci; PIN/biometrik hanya diminta untuk membuka saldo. Tombol mata → layar PIN/biometrik (bisa dibatalkan); "Kunci" = sembunyikan saldo lagi
- [x] Setting koneksi tersimpan (URL /exec + token per sistem) dan bisa dipakai bersama aplikasi lain di apiss0907.github.io
- [x] Jadikan PWA: manifest, service worker, ikon, bisa dibuka offline
- [ ] Buat repo publik apiss0907/hub + GitHub Pages (tanpa rahasia), tes di HP [Lu pasang di HP] → dikerjakan di langkah 3.17–3.18

## Tahap 3 — Fondasi API bersama + data asli di Beranda  🔄 SEDANG JALAN (6 Des)
Aturan tiap langkah: selesai = diuji (lokal atau di backend asli) lalu dicentang. Apps Script berubah → **Deploy → Manage deployments → Edit → New version**.
Acuan bentuk data: KONTRAK_API.md.

**A. Kontrak & backend (urutan: yang kodenya sudah ada dulu)**
- [x] 3.1 Kontrak API v1 (aksi=status, ringkasan; line menyusul di Tahap 5) — dipakai AI Study & Lentera
- [x] 3.2 AI Study: Hub.gs (commit 4a8f36e, 7 tes) [Gw/sesi lain]
- [x] 3.3 AI Study: sudah di-deploy sebagai versi 12 (6 Des 11:22, "Hub API status ringkasan"); 9 file .gs di Apps Script identik dengan repo
- [x] 3.4 Lentera: Hub.gs + catat waktu worker (9 tes simulasi) [Gw]
- [x] 3.5 Lentera: Hub.gs + Code.gs ditempel & di-deploy sebagai versi 52 (6 Des 11:34, lewat Chrome; versi 51 = jalan mundur kalau perlu)
- [x] 3.6 Dashboard: Hub.gs baru (`status`, `ringkasan` bentuk `pribadi`) + 1 baris di `doPost`; diuji 9 tes simulasi + dijalankan nyata di Apps Script (`tesHub`)
- [x] 3.7 Dashboard: di-deploy sebagai versi 8 (6 Des 11:59, lewat Chrome; versi 7 = jalan mundur kalau perlu). Halaman Dashboard lama dicek masih memuat data

**B. Sisi hub (bisa jalan paralel dengan A, diuji pakai balasan tiruan)**
- [x] 3.8 Tahan data kosong: Beranda tidak crash kalau tugas kosong / video terbaru null (bug yang sudah dibuktikan) — diperbaiki 6 Des (Beranda + modul Lentera; diuji dengan tugas [] / latest null di localhost)
- [x] 3.9 Adaptor di `loadData()`: panggil 3 `ringkasan` paralel (POST body string tanpa header khusus), batas waktu, pemetaan error (unauthorized / sibuk / tanpa `v` = belum di-deploy) — `hubapi.js` (`callBackend`, `loadRingkasan`; 13 tes di tests/test-hubapi.js). Belum dipanggil dari `loadData()`: itu digabung dengan pemetaan di 3.10
- [x] 3.10 Ubah balasan → skema tampilan (tugas, antrean Lentera, jadwal, to-do, saldo, kartu Kesehatan); status `waiting_quota` & `jedaSemua` ikut tampil — `hubmap.js` (6 tes) + `loadData()` kini memakai data asli kalau ada koneksi tersimpan, data contoh kalau belum ada; diuji di localhost dengan backend tiruan. Belum diuji ke backend asli (3.16)
- [x] 3.11 `butuhKamu` tiga sistem digabung jadi satu daftar "Perlu kamu" — digabung di `hubmap.js`; Inbox data asli: tombol membuka aplikasinya (link hanya https), tanpa "Tandai beres" karena backend belum punya aksi selesaikan
- [x] 3.12 Satu sistem gagal → yang lain tetap tampil; sistem belum diisi koneksinya → "belum tersambung" (bukan data contoh); pita "Mode demo" hanya muncul kalau semuanya demo — banner di Beranda + catatan per kartu ("Belum tersambung" / "Token ditolak"…); pita demo hanya pada data contoh; diuji dengan 1 sistem belum tersambung + 1 token salah
- [x] 3.13 Cache hasil terakhir untuk offline + label "terakhir diperbarui" — DIPUTUSKAN 6 Des: saldo & pengeluaran tidak disimpan di perangkat (tampil "—" saat offline). Cache per sistem (`mercusuar.cache`), hanya dipakai kalau gagal karena jaringan/timeout/HTTP (bukan token salah). 14 tes + diuji simulasi offline di localhost
  - 6 Des: startup instan — isi terakhir dari cache tampil seketika, lalu disegarkan di latar belakang (backend dingin 3–7 dtk)
- [x] 3.14 Tombol "Tes koneksi" di Pengaturan memakai `aksi=status`, menguji isi kolom yang tampil (belum perlu disimpan); menampilkan lancar/masalah, laptop online, waktu respons. Diuji ke 3 backend asli + skenario token salah / belum diisi
- [x] 3.15 Uji ketahanan: token salah, URL salah, lambat, JSON rusak, data kosong, elemen daftar null/tipe aneh (dibuang), payload XSS di setiap field di semua tampilan (0 yang tereksekusi). Perbaikan: layar kunci tampil langsung, data dimuat di latar belakang (backend dingin bisa 7 dtk). 22 tes otomatis

**C. Sambung ke yang asli**
- [x] 3.16 Tes di localhost ke 3 backend asli (cek CORS, token, waktu respons) [Gw; Lu isi koneksi di hub] — dites 6 Des dari localhost: 3 backend membalas ok tanpa masalah CORS (Lentera 2,3 dtk, AI Study 3,3 dtk, Dashboard 6,2 dtk; paralel total 2,9 dtk); semua tampilan render tanpa error. Dashboard paling lambat
- [x] 3.17 Buat repo publik `apiss0907/hub` + GitHub Pages (tanpa rahasia; .gitignore config*.json) [Gw siapkan, Lu push/aktifkan]
  - [x] Disiapkan 6 Des: pindai rahasia di semua file terlacak (0 temuan), `.nojekyll` ada, jalur relatif, README diperbarui
  - [x] Repo `apiss0907/hub` dibuat, `main` di-push, Pages aktif (6 Des): https://apiss0907.github.io/hub/ — 11 file terlayani 200, isi sama dengan commit, service worker terdaftar, tanpa error konsol
- [x] 3.18 Pasang di HP (Add to Home Screen), tes kunci PIN/biometrik + offline di https [Lu] — dites Hafidz di HP 6 Des: kunci saldo, offline (banner + saldo "—")
- [x] 3.19 Beranda "Hari ini" tampil data asli — **hub v1 selesai** [Lu tes] — **hub v1 selesai** (6 Des)

## Tahap 4 — Satu peluncur worker [Gw]
- [x] 4.1 Catat cara start sekarang: `worker.py` (Lentera), `worker.js` + `start.cmd` (AI Study); pastikan tidak ada yang bentrok — dicatat 6 Des: Lentera = `python worker.py` dijalankan manual di jendela cmd (tidak ada autostart); AI Study = `ai-study-worker.vbs` di folder Startup (node tersembunyi). Tidak ada yang dobel (proses `python` ganda = launcher + anaknya)
- [x] 4.2 Satu peluncur (Task Scheduler / folder Startup) yang menyalakan keduanya saat login, restart sendiri kalau mati — dibuat `peluncur/` (peluncur.ps1, workers.json, pasang.ps1, README). Diuji dengan worker palsu: nyala otomatis, restart saat mati, jeda kalau mati >5x/10 mnt, satu peluncur saja, tidak dobel dengan worker yang sudah jalan. Dipasang ke Startup 6 Des 17:42 (`pasang.ps1`; `ai-study-worker.vbs` lama dinonaktifkan, bisa dikembalikan dengan `-Copot`). Dijalankan sekali: mengadopsi worker yang sudah jalan tanpa dobel
- [x] 4.3 Hub membaca `worker.online` dari `status` (kartu "Laptop Online" + Kesehatan sistem jadi asli, bukan contoh) — sudah berlaku sejak 3.10: pil "Laptop Online" dan Kesehatan membaca `worker` dari `aksi=status` Lentera/AI Study (bukan data contoh)
- [ ] 4.4 Uji: restart laptop, tutup worker paksa, matikan wifi → hub menampilkan status yang benar [Lu]

## Tahap 5 — v2: Kotak perintah + LINE satu channel
Prinsip: **channel/bot lama tetap hidup sampai semua tes lolos.** Pindahan dilakukan paling akhir.

**A. Pintu `aksi=line` di tiap backend (teks masuk → balasan teks keluar)**
- [x] 5.1 Keputusan arsitektur [Lu]: kotak perintah hub kirim lewat Router (satu pintu, sama dengan LINE) atau langsung ke tiap backend? — DIPUTUSKAN 6 Des: lewat Router (satu pintu, sama dengan LINE). Hub butuh koneksi ke-4 (URL + token Router)
- [ ] 5.2 Kontrak `aksi=line` final (`pesanId` untuk dedupe, `dipahami`, `pilihan`) — revisi KONTRAK_API.md — draf final di KONTRAK_API.md §4 (aksi=line backend, aksi=perintah Router, dedupe, tanpa verifikasi signature → cek userId pemilik); menunggu persetujuan Hafidz
- [ ] 5.3 Keuangan, Schedule, List: bungkus fungsi yang sudah ada (`handleEvent` / `handleText_` / `handle_`), dedupe `pesanId`, cek userId pemilik (hari ini Schedule & List tanpa daftar izin)
- [x] 5.4 AI Study: `aksi=line` memakai `lineCommand_` (+ jaga rich menu & kartu hasil yang baru dibuat 6 Des) — dikerjakan 6 Des: `aksi=line` di Hub.gs AI Study (commit lokal, belum di-push), 9 tes, deploy v14 (6 Des 18:07). Teks bebas tidak pernah jadi jawaban (perlu `jawab <teks>`/`#tag`). Belum ada perintah buat tugas baru
- [ ] 5.5 Lentera: `aksi=line` baru ("video …" → tambah tugas); Lentera belum punya LINE sama sekali
- [ ] 5.6 Uji tiap pintu lewat curl/simulasi, bot lama tetap jalan

**B. Kotak perintah di hub**
- [ ] 5.7 Tebakan tujuan lokal (sudah ada, `predictRoute`) + "Yakin?" kalau <60%
- [ ] 5.8 Kirim sungguhan ke sistem tujuan, tampilkan balasan, tahan dobel kirim (tombol dikunci + `pesanId`)
- [ ] 5.9 Ragu (<60%) → tanya Gemini (opsional; lokal dulu)

**C. Router LINE & pindah channel**
- [x] 5.10 Ambil kode & pelajari 3 bot lama (Keuangan Line, Schedule, List) lewat Chrome (dibaca 6 Des, tidak ada yang diubah)
- [ ] 5.11 Apps Script Router: webhook, cek owner, awalan kata (uang/jadwal/todo/tugas/video) + tebakan, balas cepat "Diterima" untuk proses lama
  - [x] Kode `router/Router.gs` + 15 tes simulasi (uji mutasi: tes benar-benar menjaga ambang ragu, dedupe, cek pemilik, dedupe LINE) — 6 Des
  - [ ] Deploy ke Apps Script baru + isi Script Properties [Lu/Gw] — menunggu backend punya `aksi=line`
- [ ] 5.12 Pilih channel yang dipertahankan (usul: AI Study Team) [Lu], webhook diarahkan ke Router (uji dulu di channel percobaan)
- [ ] 5.13 Rich Menu gabungan (Keuangan · Jadwal · To-do · Tugas · Video · Ringkasan), digabung dengan menu AI Study yang sudah ada
- [ ] 5.14 Ganti token push ke channel terpilih: Schedule (`checkReminders`), List (`ringkasan_`), AI Study (`Line.gs`); link ulang akun (`link <kode>`) kalau userId beda
- [ ] 5.15 Tes satu per satu semua perintah dari LINE [Lu + Gw]
- [ ] 5.16 Matikan webhook 3 channel lama + kirim pesan "Pindah ke channel X ya" [Lu]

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
