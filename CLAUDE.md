# CLAUDE.md — Hub "Mercusuar"

Kamu (Claude Code) melanjutkan proyek ini. Pengguna: Hafidz, mahasiswa DYU (Taiwan), bicara bahasa Indonesia santai
("gw/lu"). Jawab dalam bahasa Indonesia santai, singkat, langsung kerjakan; tanya hanya kalau keputusannya benar-benar milik dia.

## Apa ini
Aplikasi pribadi (PWA) yang menyatukan tiga sistem yang sudah ada:
| Sistem | Web | Backend | Catatan |
|---|---|---|---|
| Lentera (video channel "Rajar") | https://apiss0907.github.io/lentera/lentera.html | Apps Script "Lentera" + Sheet, worker.py di laptop | kode: C:\Users\User\Documents\Menghasilkan\lentera, repo publik apiss0907/lentera |
| AI Study Team (tugas kuliah) | https://apiss0907.github.io/ai-study-team/ | Apps Script "AI Study Team" + Sheet, worker.js di laptop, LINE | kode: C:\ai-study-worker, repo privat apiss0907/ai-study-team-source |
| Dashboard (keuangan NT$/Rp, jadwal, to-do) | https://apiss0907.github.io/dashboard/ | Apps Script "Dashboard" + 3 bot LINE (Keuangan Line, Schedule, List) | repo publik apiss0907/Dashboard |

Semua web ada di origin yang sama (apiss0907.github.io) → localStorage dipakai bersama. Kunci yang sudah ada:
Lentera `kantorai.url` / `kantorai.token`; AI Study `api` / `token` (+ cache `c:*`); Dashboard `dashCfg` = {url, token}.
Hub memakai `mercusuar.pin`, `mercusuar.bio`, `mercusuar.fail`, `mercusuar.conn`, `mercusuar_theme`.

## Dokumen acuan (baca dulu)
- **RENCANA_HUB.md** — rencana lengkap. **Setiap kali Hafidz minta review atau tanya kekurangan: bandingkan kondisi nyata
  dengan seluruh isi file ini dan laporkan mana yang sudah / sebagian / belum / kurang.**
- **ROADMAP.md** — langkah per tahap dengan centang. Perbarui centang setiap selesai satu langkah.
- **DESIGN.md + tokens.css** — sistem desain (krem/espresso, Fraunces + Plus Jakarta Sans, sticker press, bar mengambang).
  Jangan mengubah gaya tanpa diminta. Perubahan desain besar dikerjakan Antigravity di branch `desain-hub`.

## Struktur
- `index.html` (markup + CSS halaman), `tokens.css` (token desain), `app.js` (logika & render), `security.js`
  (PIN hash PBKDF2, WebAuthn, koneksi), `mock-data.json` (data contoh; skema = format endpoint `ringkasan` nanti),
  `manifest.webmanifest`, `sw.js`, `icons/`. Statis murni: tanpa framework, tanpa build step.
- Semua data masuk lewat SATU fungsi `loadData()` di app.js.
- `buka-hub.bat` → jalankan di http://localhost:8080 (python -m http.server). Parameter uji `?screen=...` hanya aktif di localhost.

## Status (5 Des 2026)
- Tahap 0 keamanan selesai. Tahap 2 (hub v0) selesai di lokal: kunci PIN+biometrik (sejak 6 Des hanya untuk membuka saldo, bukan seluruh aplikasi), koneksi tersimpan, escape data, PWA.
- Belum online: rencananya repo publik `apiss0907/hub` + GitHub Pages SETELAH prototipe lokal oke.
- Berikutnya: Tahap 3 — kontrak API bersama (aksi=status, ringkasan, line) di ketiga backend, lalu `loadData()` ambil data asli.

## Aturan
- Jangan pernah commit/menampilkan token, URL /exec asli, API key, atau isi Script Properties. `.gitignore` sudah menolak config*.json.
- Semua teks dari data → `esc()`; angka persen → `pct()`; angka → `num()`.
- Jangan ubah repo/sistem lain (Lentera, AI Study, Dashboard) tanpa diminta; kalau perlu endpoint baru di backend mereka,
  jelaskan dulu apa yang diubah. Sesi lain bisa sedang mengedit dashboard/AI Study.
- Commit kecil dengan pesan bahasa Indonesia. Uji di browser (localhost) sebelum bilang selesai.
- Apps Script berubah → ingatkan: Deploy → Manage deployments → Edit → New version.
