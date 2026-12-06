# Hub (nama sementara: Mercusuar)

Aplikasi pribadi yang menyatukan Lentera, AI Study Team, dan dashboard (keuangan, jadwal, to-do).

- `PROMPT_ANTIGRAVITY.md` — brief desain untuk Antigravity. Buka folder ini di Antigravity, lalu minta:
  "Read PROMPT_ANTIGRAVITY.md and follow it, starting with Phase A."
- Desain dikerjakan di branch `desain-hub`. Logika, backend, dan sambungan data dikerjakan terpisah oleh Claude.
- Folder ini tidak boleh berisi token, URL /exec, atau API key.

## Menjalankan & menguji
- Lokal: `buka-hub.bat` (atau `python -m http.server 8080`) lalu buka http://localhost:8080
- Tes otomatis: `node tests/test-hubapi.js` dan `node tests/test-hubmap.js`
- Online (GitHub Pages): https://apiss0907.github.io/hub/ — koneksi (URL /exec + token) diisi di Pengaturan di perangkat masing-masing, tidak pernah ada di repo ini.
- Kontrak API ketiga backend: `KONTRAK_API.md`. Rencana: `RENCANA_HUB.md`, `ROADMAP.md`.

