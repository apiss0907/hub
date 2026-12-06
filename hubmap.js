// hubmap.js — ubah balasan `ringkasan` 3 backend (KONTRAK_API.md) jadi skema tampilan hub (sama dengan mock-data.json).
// Murni (tanpa DOM, tanpa fetch) supaya bisa dites di Node. Teks dari data TIDAK di-escape di sini: render memakai esc().
(function (root) {
  const HARI = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
  const BULAN = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
  const NAMA = { lentera: "Lentera Studio", study: "AI Study Team", personal: "Dashboard (keuangan, jadwal, to-do)" };
  const PESAN = {
    belum_tersambung: "Belum tersambung — isi koneksi di Pengaturan",
    belum_deploy: "Backend belum di-deploy versi API baru",
    unauthorized: "Token ditolak — cek token di Pengaturan",
    timeout: "Backend terlalu lama menjawab",
    jaringan: "Tidak bisa menghubungi backend (cek internet)",
    sibuk: "Backend sedang sibuk, coba lagi sebentar",
    memuat: "Memuat…"
  };
  const arr = (x) => (Array.isArray(x) ? x.filter((i) => i && typeof i === "object") : []);   // buang elemen null/bukan objek
  const str = (x) => (x === null || x === undefined ? "" : String(x));
  const ang = (x) => { if (x === null || x === undefined || x === "") return null; const v = Number(x); return Number.isFinite(v) ? v : null; };

  function tanggalTw(now) {
    const t = new Date(now.getTime() + 8 * 3600000);
    return `${HARI[t.getUTCDay()]}, ${t.getUTCDate()} ${BULAN[t.getUTCMonth()]} ${t.getUTCFullYear()}`;
  }
  function relatif(iso, now) {
    const ms = iso ? new Date(iso).getTime() : NaN;
    if (!Number.isFinite(ms)) return "—";
    const m = Math.round((now.getTime() - ms) / 60000);
    if (m < 1) return "Baru saja";
    if (m < 60) return `${m} menit lalu`;
    if (m < 1440) return `${Math.round(m / 60)} jam lalu`;
    return `${Math.round(m / 1440)} hari lalu`;
  }

  function mapRingkasan(hasil, now) {
    now = now || new Date();
    const h = hasil || {};
    const data = (id) => (h[id] && h[id].ok ? h[id].data : null);
    const L = data("lentera"), S = data("study"), P = data("personal");

    const out = {
      today: { date: tanggalTw(now), classes: [], todos: [] },
      tugas: [], lentera: { queue: [], latest: null, jedaSemua: false }, keuangan: { saldo_twd: null, saldo_idr: null, spent_today_twd: null, spent_today_idr: null, locked: true },
      jadwal: [], inbox: [], system: { worker_online: false, worker_last_seen: "—", backends: [], quota: [] },
      sistem: {}   // per sistem: 'ok' | 'belum_tersambung' | 'error' (+ pesan)
    };

    // ---- Study ----
    if (S) {
      out.tugas = arr(S.tugas).map((t) => ({
        id: str(t.id), title: str(t.judul), course: str(t.mapel), deadline: t.deadline || null, status: str(t.status),
        qc: ang(t.qc) === null ? "Belum" : `${ang(t.qc)}/10`, progress: ang(t.progres) || 0
      }));
    }
    // ---- Lentera ----
    if (L) {
      const akhiran = { jeda: " (dijeda)", gagal: " (gagal)", butuh_kamu: " (menunggu kamu)" };
      out.lentera.queue = arr(L.antrean).map((v) => ({
        id: str(v.id), title: str(v.judul), stage: str(v.tahap || "Antre") + (akhiran[v.status] || ""), progress: ang(v.progres) || 0, status: str(v.status)
      }));
      out.lentera.latest = L.terbaru ? { title: str(L.terbaru.judul), duration: L.terbaru.durasi ? str(L.terbaru.durasi) : "", url: L.terbaru.url || null } : null;
      out.lentera.jedaSemua = !!(L.status && L.status.jedaSemua);
    }
    // ---- Pribadi ----
    if (P) {
      if (P.keuangan) {
        const k = P.keuangan, s = k.saldo || {}, u = k.keluarHariIni || {};
        out.keuangan = { saldo_twd: ang(s.TWD), saldo_idr: ang(s.IDR), spent_today_twd: ang(u.TWD) || 0, spent_today_idr: ang(u.IDR) || 0, locked: true };
      }
      out.today.classes = arr(P.jadwal).map((j) => ({ time: j.mulai || "—", course: str(j.judul), room: str(j.catatan) }));
      out.jadwal = arr(P.jadwal).map((j) => ({ start: j.mulai || "—", end: j.selesai || "", title: str(j.judul), source: "Dashboard" }));
      out.today.todos = arr(P.todo).map((t) => ({ title: str(t.judul), done: false, due: str(t.label || t.tenggat) }));
    }

    // ---- Butuh kamu (digabung) ----
    const sumber = [["study", S, "AI Study Team"], ["lentera", L, "Lentera"], ["personal", P, "Dashboard"]];
    const MODUL = { study: "tugas", lentera: "lentera", personal: "keuangan" };   // kunci MODULE_URLS di app.js
    sumber.forEach(([id, d, label]) => arr(d && d.butuhKamu).forEach((b) =>
      out.inbox.push({ source: label, sys: id, modul: MODUL[id], text: str(b.teks), action: str(b.aksi || "Buka"), url: b.url || null })));

    // ---- Kesehatan ----
    let workerTerakhir = 0;
    sumber.forEach(([id, d]) => {
      const r = h[id] || { ok: false, kode: "belum_tersambung" };
      const st = d && d.status ? d.status : null;
      let ok, err = null;
      if (!r.ok) { ok = false; err = PESAN[r.kode] || r.pesan || "Gagal"; out.sistem[id] = { state: r.kode === "belum_tersambung" ? "belum_tersambung" : "error", pesan: err }; }
      else { err = st && st.error ? str(st.error) : null; ok = !err; out.sistem[id] = { state: err ? "error" : "ok", pesan: err }; }
      out.system.backends.push({ id, name: NAMA[id], ok, last_run: st ? relatif(st.terakhirJalan, now) : "—", last_error: err });
      if (st && st.worker && st.worker.online) out.system.worker_online = true;
      const wt = st && st.worker && st.worker.terakhir ? new Date(st.worker.terakhir).getTime() : NaN;
      if (Number.isFinite(wt) && wt > workerTerakhir) workerTerakhir = wt;
      arr(st && st.kuota).forEach((q) => out.system.quota.push({ provider: str(q.nama), used: ang(q.terpakai) || 0, limit: ang(q.batas) }));
    });
    if (workerTerakhir) out.system.worker_last_seen = relatif(new Date(workerTerakhir).toISOString(), now);
    return out;
  }

  const pesanKode = (kode, pesan) => PESAN[kode] || pesan || "Gagal";
  const api = { mapRingkasan, tanggalTw, relatif, pesanKode };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.HubMap = api;
})(typeof self !== "undefined" ? self : this);
