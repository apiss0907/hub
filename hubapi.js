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

  const api = { callBackend, loadRingkasan, SISTEM };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.HubApi = api;
})(typeof self !== "undefined" ? self : this);
