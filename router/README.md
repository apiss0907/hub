# Router (Tahap 5)

`Router.gs` = satu proyek Apps Script baru. Pintu tunggal perintah teks dari **hub** (kotak perintah) dan **LINE**;
meneruskan ke backend lewat `aksi=line`. Kontrak: `KONTRAK_API.md` bagian 4. Tes: `node tests/test-router.js`.

**Status:** kode + 15 tes simulasi selesai; **belum di-deploy** dan belum ada backend yang punya `aksi=line`.

## Script Properties (rahasia — hanya di Apps Script, tidak pernah di repo)
| Properti | Isi |
|---|---|
| `ROUTER_TOKEN` | token untuk hub, minimal 20 karakter (karang sendiri) |
| `LINE_TOKEN` | channel access token LINE yang dipertahankan |
| `OWNER_USER_ID` | diisi otomatis: kirim `daftar <ROUTER_TOKEN>` dari LINE sekali saja |
| `T_UANG_URL` / `T_UANG_TOKEN` | backend Keuangan Line |
| `T_JADWAL_URL` / `T_JADWAL_TOKEN` | backend Schedule |
| `T_TODO_URL` / `T_TODO_TOKEN` | backend List |
| `T_TUGAS_URL` / `T_TUGAS_TOKEN` | AI Study Team |
| `T_VIDEO_URL` / `T_VIDEO_TOKEN` | Lentera |

Deploy: Web app, *Execute as: Me*, *Who has access: Anyone*. Setiap kode berubah: **Deploy → Manage deployments → Edit → New version**.
Tujuan yang belum diisi dibalas "belum disambungkan"; `aksi=status` melaporkan tujuan mana yang kurang.
