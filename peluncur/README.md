# Peluncur worker (Tahap 4)

Satu skrip menjaga semua worker laptop: **Lentera** (`worker.py`) dan **AI Study** (`worker.js`).

- Menyalakan worker yang belum jalan (tersembunyi, tanpa jendela), log di `peluncur/log/<nama>.log`.
- Worker yang sudah jalan (mis. dinyalakan manual) tidak dobel; hanya dipantau.
- Kalau mati, dinyalakan lagi dalam ~15 detik. Kalau mati >5x dalam 10 menit, jeda 5 menit (log mencatat).
- Hanya satu peluncur boleh jalan.

| Perintah | Fungsi |
|---|---|
| `powershell -ExecutionPolicy Bypass -File peluncur\peluncur.ps1 -Cek` | lapor status, tidak menyalakan apa pun |
| `powershell -ExecutionPolicy Bypass -File peluncur\pasang.ps1` | pasang ke Startup (jalan saat login); menonaktifkan `ai-study-worker.vbs` lama |
| `powershell -ExecutionPolicy Bypass -File peluncur\pasang.ps1 -Copot` | kembalikan seperti semula |

Daftar worker ada di `workers.json` (tanpa rahasia). Tambah worker baru = tambah satu entri.
Hub membaca status worker dari `aksi=status` backend (kartu "Laptop Online"), bukan dari peluncur.
