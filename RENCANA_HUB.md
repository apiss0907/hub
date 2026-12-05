# Rencana Hub (Mercusuar) — acuan review

> Disimpan atas permintaan Hafidz (5 Des 2026). Setiap kali minta **review** atau tanya
> **kekurangan**, cek kondisi proyek terhadap seluruh daftar di bawah ini: mana yang sudah,
> sebagian, belum, dan apa yang kurang.
>
> Catatan status saat disimpan: gaya desain hub sudah dipilih (dasar "Buku Taipei" +
> gaya-desainku: krem, Fraunces + Plus Jakarta Sans, sticker press, bar mengambang),
> dikerjakan Antigravity di branch `desain-hub`. AI Study Team saat ini memakai gaya
> "Permen warung" (bukan Candy).

## Fondasi
- **Satu alamat, sekali setup.** Ketiga web (/dashboard, /lentera, /ai-study-team) ada di
  apiss0907.github.io, jadi bisa berbagi penyimpanan browser. URL /exec dan token tiap sistem
  cukup diisi sekali di hub, lalu semua modul langsung terbaca.
- **Satu kunci.** Biometrik dashboard dinaikkan ke level hub: buka kunci sekali, semua modul
  terbuka. Bagian sensitif seperti saldo tetap bisa dikunci lagi.
- **Mulai dari "cangkang".** Versi pertama: hub dengan tab yang memanggil ketiga aplikasi yang
  sudah ada. Fitur gabungan menyusul.

## Beranda "Hari ini"
- Jadwal kuliah hari ini dan to-do.
- Deadline tugas dari AI Study Team + hitung mundur + status tim (jalan / nunggu jawaban / selesai).
- Video Lentera yang sedang diproses + preview video terakhir.
- Saldo (terkunci) dan pengeluaran hari ini.
- Status laptop: worker online/offline.

## Kotak perintah pintar
Satu kotak ketik, AI menentukan tujuan:
- "HW5 electricity, deadline Jumat" → AI Study Team
- "video fakta kenapa listrik bisa nyetrum" → Lentera
- "makan siang 120" → keuangan
- "besok jam 3 rapat" → jadwal
Bisa juga dari LINE dengan cara yang sama.

## Sistem yang saling nyambung
1. Deadline otomatis masuk jadwal: tugas dikirim ke AI Study → deadline masuk to-do & jadwal + pengingat H-2.
2. Render ikut jadwal kuliah: render berat dijadwalkan saat laptop menganggur (misalnya malam).
3. Materi kuliah jadi konten: study_notes AI Study bisa dikirim ke Lentera sebagai ide video "fakta sains" untuk Rajar.
4. Biaya per video: langganan ElevenLabs, Gemini Plus, Claude Pro tercatat di keuangan; Lentera menghitung biaya produksi per video.
5. Ringkasan pagi lengkap (jam 7): kuliah hari ini, deadline terdekat, video yang jadi semalam, saldo minggu ini.
6. Laporan mingguan: tugas selesai, video dibuat, uang keluar, plus satu saran AI.

## Di balik layar
- **LINE jadi satu channel** (sekarang 4: keuangan, jadwal, to-do, AI Study Team), digabung dengan router. Push dibatasi agar kuota gratis awet.
- **Satu peluncur worker**: worker.py (Lentera) + worker.js (AI Study) jalan otomatis saat laptop menyala dan lapor status online ke hub.
- **Satu router model**: daftar model gratis + aturan fallback disamakan (contoh: GitHub Models mati harus diganti di dua tempat).

## Urutan
1. v0: cangkang hub, setting bersama, kunci biometrik.
2. v1: beranda "Hari ini"; tiap backend ditambah endpoint `ringkasan`.
3. v2: kotak perintah pintar + gabung LINE jadi satu channel.
4. v3: fitur saling nyambung (nomor 1–6).

## Penggabungan LINE (detail)
Arsitektur: satu channel LINE → webhook → **Router** (Apps Script baru, kecil) yang meneruskan pesan:
- "makan 120" → backend Keuangan
- "besok jam 3 ..." → backend Jadwal
- "todo beli kabel" → backend To-do
- foto soal / "tugas" → AI Study Team
- "video ..." → Lentera

Router tidak menggabungkan kode, hanya meneruskan. Tiap backend ditambah pintu kecil `aksi=line`
yang menerima teks lalu mengembalikan balasan. Untungnya: satu backend error, yang lain tetap jalan;
tidak ada nama fungsi bentrok (doPost, reply).

Cara router menentukan tujuan:
1. **Rich Menu**: Keuangan · Jadwal · To-do · Tugas · Video · Ringkasan; pilihan terakhir diingat.
2. **Awalan kata**: uang, jadwal, todo, tugas, video.
3. **Tebakan otomatis**: angka di akhir → keuangan; kata waktu → jadwal; foto/PDF → AI Study;
   ragu → bot bertanya dengan tombol pilihan.

Notifikasi keluar: semua backend memakai token channel yang sama. Reply gratis, push terbatas per
bulan → notif kecil digabung ke ringkasan pagi jam 7; yang langsung hanya yang mendesak
(AI Study butuh jawaban, deadline H-1).

Yang perlu diperhatikan:
- userId LINE bisa beda per channel (jika provider berbeda) → mungkin perlu link ulang sekali (mis. `link <kode>` di AI Study).
- Channel yang dipertahankan: disarankan channel AI Study Team (kode LINE paling rapi), tinggal ganti nama.
- Balasan harus cepat: untuk proses lama, router langsung membalas "✅ Diterima, lagi dikerjain", hasil dikirim belakangan.

Langkah pindah:
1. Buat Apps Script Router, pasang webhook channel terpilih ke sana.
2. Tambah pintu `aksi=line` di tiap backend (keuangan, jadwal, to-do, AI Study, Lentera).
3. Ganti token push di tiap backend ke token channel baru (termasuk trigger `ringkasan_` di dashboard dan `Line.gs` di AI Study).
4. Pasang Rich Menu.
5. Tes satu per satu, matikan webhook 3 channel lama, kirim pesan terakhir "Pindah ke channel X ya".

Butuh: kode Apps Script ketiga bot lama (ada di script.google.com: proyek "Keuangan Line", "Schedule", "List").
