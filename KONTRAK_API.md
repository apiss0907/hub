# Kontrak API bersama — USULAN v1 (5 Des 2026)

Status: **belum disetujui, belum ada backend yang diubah.**
Dipakai oleh: hub (`loadData()`) dan nanti router LINE.

## 1. Bentuk dasar (sama untuk ketiga backend)

Selalu `POST` ke URL `/exec`, badan berupa string JSON **tanpa** header `Content-Type` khusus
(supaya browser tidak kirim preflight CORS yang tidak bisa dijawab Apps Script). Token tidak pernah di URL.

```json
{ "v": 1, "aksi": "ringkasan", "token": "…" }
```

Sukses:

```json
{ "ok": true, "v": 1, "sistem": "study", "waktu": "2026-12-05T19:08:00+08:00", "data": {} }
```

Gagal:

```json
{ "ok": false, "v": 1, "sistem": "study", "error": { "kode": "unauthorized", "pesan": "Token salah" } }
```

`kode`: `unauthorized` · `aksi_tidak_dikenal` · `input_salah` · `sibuk` · `internal`.
`sistem`: `lentera` · `study` · `pribadi` (sama dengan id koneksi di `mercusuar.conn`).

Aturan:
- Field-nya `aksi`, bukan `action` yang lama. Tiap backend cukup tambah **satu file `Hub.gs`** dan satu baris
  di `doPost`: `if (req.aksi) return hub_(req);`. API lama tidak tersentuh.
- Token = token yang sudah ada (`DASH_TOKEN` Lentera, `APP_TOKEN` AI Study, kode rahasia Dashboard). Tidak ada rahasia baru.
- Balasan tanpa `v` dianggap "backend belum di-deploy versi baru".
- Semua waktu ISO 8601 dengan `+08:00`. Nilai yang tidak diketahui = `null`, daftar kosong = `[]`.
- Field baru boleh ditambah tanpa naik versi; mengubah/menghapus field = `v: 2`.

## 2. `aksi=status` — "hidup nggak?"

Murah dan tidak mengubah apa pun. Dipakai tombol tes koneksi dan perintah cek di LINE.

```json
{
  "versi": "1.4",
  "terakhirJalan": "2026-12-05T19:05:00+08:00",
  "error": null,
  "worker": { "online": true, "terakhir": "2026-12-05T19:07:30+08:00" },
  "kuota": [ { "nama": "gemini", "terpakai": 41, "batas": null } ]
}
```

`worker: null` kalau sistemnya tidak punya worker laptop (Dashboard).

## 3. `aksi=ringkasan` — isi Beranda

Satu panggilan per sistem. Isinya blok `status` (bentuk di atas) + data sistem itu, jadi hub tidak perlu 6 panggilan.
Hanya baca: tidak membangunkan antrean, tidak memanggil AI.

### study

```json
{
  "status": {},
  "tugas": [ { "id": "a_x1", "judul": "HW4 Filter Op-Amp", "mapel": "Basic Electricity",
               "deadline": null, "status": "working", "progres": 68, "qc": null, "url": null } ],
  "butuhKamu": [ { "id": "a_x2", "teks": "Single atau doubly linked list?", "aksi": "Jawab Director", "url": null } ]
}
```

- `status`: `queued` · `working` · `waiting_laptop` · `waiting_quota` · `needs_answer` · `done` · `failed` (sudah begitu di backend; `waiting_quota` ditambah di Hub.gs AI Study, 6 Des).
- Isi: semua yang aktif + yang selesai 3 hari terakhir, maks 20.
- `progres` = langkah selesai ÷ total langkah. `qc` = angka 0–10.

### lentera

```json
{
  "status": {},
  "antrean": [ { "id": "T12", "judul": "Kenapa Listrik Bisa Nyetrum?", "tahap": "Studio Video",
                 "status": "jalan", "progres": 82 } ],
  "terbaru": { "judul": "Kenapa Baterai HP Bisa Meledak?", "selesai": "2026-12-04T23:10:00+08:00",
               "url": null, "durasi": null },
  "butuhKamu": [ { "id": "T13", "teks": "Gagal di QC", "aksi": "Cek di Lentera", "url": null } ]
}
```

- `status`: `antre` (Baru) · `jalan` (Dikerjakan / Menunggu Claude / Menunggu Laptop) · `butuh_kamu` (aset menunggu persetujuan) · `jeda` · `gagal` · `selesai`.
- `judul` = baris pertama teks tugas, dipotong 80 karakter (Sheet tidak punya kolom judul).
- `durasi` kemungkinan `null` dulu (tidak disimpan di Sheet).
- Worker: sekarang dicatat di `ambilJob_` dan `jobAset_` (maks sekali per menit). `online` = muncul <3 menit lalu,
  atau ada langkah "Di Laptop/Di Claude" yang diupdate <30 menit lalu (worker lagi render dan tidak mengecek).
- Sudah dibuat (6 Des, `Hub.gs` + 4 baris kecil di `Code.gs`, 9 tes simulasi lolos, **sudah di-deploy: versi 52, 6 Des 11:34**):
  `kuota` selalu `[]` (Lentera belum menghitung pemakaian AI), `status` punya field tambahan `jedaSemua`,
  `terbaru.url` diambil dari link https pertama di `hasil_akhir` (bisa `null`), `butuhKamu` = aset "Diajukan" +
  tugas gagal ≤3 hari. Tugas "Menunggu Aset" hanya `butuh_kamu` kalau ada aset yang menunggu persetujuan.

### pribadi (Dashboard)

```json
{
  "status": {},
  "keuangan": { "saldo": { "TWD": 0, "IDR": 0 }, "keluarHariIni": { "TWD": 0, "IDR": 0 } },
  "jadwal": [ { "mulai": "09:10", "selesai": null, "judul": "Basic Electricity", "catatan": "EE-204" } ],
  "todo": [ { "id": "…", "judul": "Bawa multimeter", "tenggat": null, "label": "Hari ini",
              "terlambat": false, "prioritas": "Sedang" } ],
  "butuhKamu": []
}
```

- `jadwal` = hari ini saja. Kalau satu bagian gagal dibaca, bagian itu `null` dan `status.error` menjelaskan.
- Sudah dicek ke kode Apps Script Dashboard (6 Des): satu proyek, `doPost` sekarang hanya menerima `{token}` lalu
  membalas `getDashboardData()`. Data dibaca langsung dari 3 Google Sheet (Transaksi + `_Kurs`, Jadwal, Todo) yang
  ditulis oleh 3 bot LINE. Jadi `ringkasan` cukup membungkus fungsi yang sudah ada (read-only), `jadwal` sudah
  menghitung jadwal berulang, dan `jadwalError` sudah ada. Balasan lama memakai `{error:'unauthorized'}` tanpa `ok`.
- Untuk `aksi=line`, tujuannya 3 bot terpisah (keuangan / jadwal / todo), bukan satu backend. Kodenya belum dibaca.
- Sudah dibuat (6 Des, `Hub.gs` + 1 baris di `doPost`, versi 8): `ringkasan` = `getDashboardData()` dipetakan ke bentuk di atas.
  Tambahan: `todoJumlah {aktif, terlambat, hariIni}` dan `butuhKamu` berisi to-do terlambat (maks 5). To-do dibatasi 30.
  `jadwalError` → `jadwal: null` + `status.error`. `status` hanya mengecek 3 Sheet bisa dibuka (murah). `worker: null`, `kuota: []`.

## 4. `aksi=line` — teks dari router LINE (dipakai di Tahap 5)

```json
{ "v": 1, "aksi": "line", "token": "…", "teks": "makan siang 120", "pesanId": "…", "waktu": "…" }
```

```json
{ "balasan": "Tercatat: makan siang NT$ 120", "dipahami": true, "pilihan": [] }
```

- Router yang memegang webhook, cek userId pemilik, dan membalas pakai replyToken. Backend cuma mengembalikan teks.
- `dipahami: false` → router boleh tanya "maksudnya ke mana?". `pilihan`: `[{ "label": "…", "teks": "…" }]` untuk tombol.
- `pesanId` wajib: LINE bisa mengirim ulang, backend harus mengabaikan duplikat (jangan sampai uang tercatat dua kali).
- Proses lama: balas "Diterima, lagi dikerjain"; hasilnya di-push belakangan oleh backend.
- Foto/PDF soal (`file: { nama, mime, base64 }`) ditunda: bot AI Study sekarang pun hanya memproses teks.

Temuan dari kode 3 bot lama (dibaca 6 Des, tidak ada yang diubah):
- Ketiganya sudah punya fungsi yang menerima teks lalu menghasilkan string balasan: Keuangan = blok `jawab` di
  `handleEvent` (+ `catatTransaksi`), Schedule = `handleText_(text, src, isGroup)`, List = `handle_(text, userId)`.
  `aksi=line` cukup memanggil itu dan mengembalikan string, tanpa `reply`. Perubahan kecil.
- Tidak ada dedupe `pesanId` di ketiganya: LINE yang kirim ulang webhook bisa mencatat uang/tugas dua kali.
- Keamanan: Keuangan hanya cek `ALLOWED_USERS` kalau diisi (kosong = semua orang boleh); Schedule dan List tidak punya
  daftar izin (Schedule menetapkan pemilik = pengirim pertama; List menyimpan semua pengirim ke daftar penerima
  ringkasan). Router yang cek userId pemilik menutup ini.
- Schedule punya trigger `checkReminders` tiap 5 menit yang mem-push pengingat; List punya `ringkasan_` (jadwal +
  deadline + pengeluaran) yang sudah mirip ringkasan pagi Tahap 6. Dua-duanya memakai `LINE_TOKEN` untuk push.
- Keuangan memakai `LINE_TOKEN` hanya untuk balasan; `Ringkasan.gs` cuma membangun sheet rumus.

## 5. Yang dikerjakan hub (tanpa menyentuh backend)

- `loadData()` panggil 3 `ringkasan` paralel; satu gagal, yang lain tetap tampil.
- `butuhKamu` tiga sistem digabung; kartu Kesehatan dari blok `status` + berhasil/tidaknya panggilan.
- Simpan hasil terakhir di perangkat untuk offline (termasuk saldo, tidak terenkripsi; Dashboard lama juga begitu).
- Tampilan tahan data kosong. Sekarang **crash** kalau daftar tugas kosong atau video terbaru `null`.
- Sistem yang belum diisi koneksinya ditandai "belum tersambung", bukan diisi data contoh.

## 6. Urutan pengerjaan

1. Hub: adaptor + tahan data kosong (bisa diuji pakai balasan tiruan).
2. AI Study: `Hub.gs` (`status`, `ringkasan`). Harus bercabang **sebelum** `markQueueBusy_()`.
   **Sudah ada** (commit 4a8f36e di repo AI Study, 6 Des 11:23, dikerjakan Hafidz; 7 tes lolos). Sudah di-deploy: versi 12, 6 Des 11:22 (dicek 6 Des, kode di Apps Script identik dengan repo).
3. Lentera: `Hub.gs` + catat waktu worker.
4. Dashboard: butuh kode Apps Script-nya dulu.
5. `aksi=line` menyusul di Tahap 5.

Setiap Apps Script berubah: **Deploy → Manage deployments → Edit → New version.**
