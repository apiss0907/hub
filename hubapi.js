// hubapi.js — klien API bersama (KONTRAK_API.md v1). Tanpa DOM; bisa dites di Node.
// callBackend: satu panggilan, selalu mengembalikan objek (tidak pernah melempar):
//   {ok:true, data, waktu}  atau  {ok:false, kode, pesan}
// kode: belum_tersambung · timeout · jaringan · tidak_valid · belum_deploy · http
//       + kode kontrak: unauthorized · aksi_tidak_dikenal · input_salah · sibuk · internal
(function (root) {
  const SISTEM = { lentera: "lentera", study: "study", personal: "pribadi" }; // id koneksi → nilai `sistem` di balasan
  const TIMEOUT_MS = 20000; // Apps Script bisa lambat saat "cold start"

  const gagal = (kode, pesan) => ({ ok: false, kode, pesan });

  async function callBackend(fetchImpl, id, conn, aksi, opts) {
    const timeoutMs = (opts && opts.timeoutMs) || TIMEOUT_MS;
    const c = conn && conn[id];
    if (!c || !c.url || !c.token) return gagal("belum_tersambung", "Koneksi belum diisi");
    const ctl = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer = ctl ? setTimeout(() => ctl.abort(), timeoutMs) : null;
    let res;
    try {
      // Badan berupa string tanpa header → bukan "simple request" berpreflight (Apps Script tidak bisa jawab OPTIONS)
      res = await fetchImpl(c.url, { method: "POST", body: JSON.stringify({ v: 1, aksi, token: c.token }), signal: ctl && ctl.signal });
    } catch (e) {
      return e && e.name === "AbortError" ? gagal("timeout", "Backend terlalu lama menjawab") : gagal("jaringan", "Tidak bisa menghubungi backend");
    } finally { if (timer) clearTimeout(timer); }
    if (!res.ok) return gagal("http", "Backend membalas HTTP " + res.status);
    let j;
    try { j = await res.json(); } catch (e) { return gagal("tidak_valid", "Balasan bukan JSON"); }
    if (!j || typeof j !== "object") return gagal("tidak_valid", "Balasan tidak dikenal");
    if (j.v === undefined) return gagal("belum_deploy", "Backend belum memakai versi API baru");
    if (j.ok === false) {
      const e = j.error || {};
      return gagal(String(e.kode || "internal"), String(e.pesan || "Backend menolak"));
    }
    if (j.ok !== true || j.sistem !== SISTEM[id] || j.data === null || typeof j.data !== "object")
      return gagal("tidak_valid", "Balasan tidak sesuai kontrak");
    return { ok: true, data: j.data, waktu: j.waktu || null };
  }

  // Tiga sistem paralel; satu gagal tidak mempengaruhi yang lain.
  async function loadRingkasan(fetchImpl, conn, opts) {
    const ids = Object.keys(SISTEM);
    const hasil = await Promise.all(ids.map((id) => callBackend(fetchImpl, id, conn, "ringkasan", opts)));
    const out = {};
    ids.forEach((id, i) => { out[id] = hasil[i]; });
    return out;
  }

  // ---- Cache offline (3.13) ----
  // Keputusan 6 Des: saldo/pengeluaran TIDAK ikut tersimpan di perangkat (hanya tampil saat online).
  const CACHE_KEY = "mercusuar.cache";
  const OFFLINE = ["jaringan", "timeout", "http"];
  function bersihkan(id, data) {
    const d = Object.assign({}, data);
    if (id === "personal") d.keuangan = null;
    return d;
  }
  function cacheBaca(storage) {
    try { const c = JSON.parse(storage.getItem(CACHE_KEY) || "null"); return c && typeof c === "object" ? c : {}; } catch (e) { return {}; }
  }
  function cacheSimpan(storage, hasil, nowIso) {
    const c = cacheBaca(storage);
    Object.keys(SISTEM).forEach((id) => {
      if (hasil[id] && hasil[id].ok) c[id] = { t: nowIso, data: bersihkan(id, hasil[id].data) };
    });
    try { storage.setItem(CACHE_KEY, JSON.stringify(c)); } catch (e) { /* penyimpanan penuh / dimatikan: abaikan */ }
  }
  // Sistem yang gagal karena jaringan diganti isi terakhir yang tersimpan; stale[id] = waktu simpan.
  function cacheGabung(storage, hasil) {
    const c = cacheBaca(storage), out = Object.assign({}, hasil), stale = {};
    Object.keys(SISTEM).forEach((id) => {
      const r = hasil[id];
      if (r && !r.ok && OFFLINE.includes(r.kode) && c[id] && c[id].data) {
        out[id] = { ok: true, data: c[id].data, waktu: c[id].t }; stale[id] = c[id].t;
      }
    });
    return { hasil: out, stale };
  }

  // Tampilan instan saat startup: isi terakhir yang tersimpan (tanpa saldo). null kalau belum ada cache sama sekali.
  function cacheInstan(storage, conn) {
    const c = cacheBaca(storage); let ada = false;
    const hasil = {};
    Object.keys(SISTEM).forEach((id) => {
      const terhubung = conn && conn[id] && conn[id].url && conn[id].token;
      if (!terhubung) hasil[id] = { ok: false, kode: "belum_tersambung", pesan: "" };
      else if (c[id] && c[id].data) { hasil[id] = { ok: true, data: c[id].data, waktu: c[id].t }; ada = true; }
      else hasil[id] = { ok: false, kode: "memuat", pesan: "Memuat…" };
    });
    return ada ? hasil : null;
  }

  const api = { callBackend, loadRingkasan, SISTEM, cacheSimpan, cacheGabung, cacheBaca, cacheInstan, CACHE_KEY };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.HubApi = api;
})(typeof self !== "undefined" ? self : this);
