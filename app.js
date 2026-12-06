/* ==========================================================================
   Mercusuar — Clickable Prototype Logic (app.js)
   Single data entry point: loadData() reading ./mock-data.json
   ========================================================================== */

const MODULE_URLS = {
  lentera: "https://apiss0907.github.io/lentera/lentera.html",
  tugas: "https://apiss0907.github.io/ai-study-team/",
  keuangan: "https://apiss0907.github.io/dashboard/",
  jadwal: "https://apiss0907.github.io/dashboard/"
};

const state = {
  data: null,
  unlocked: false,
  lockMode: "bio", // "bio" | "pin"
  pinEntry: "",
  activeView: "beranda",
  balanceVisible: false,
  modeUjian: false,
  theme: "light", // "light" | "dark" | "auto"
  selectedRoute: "Uang",
  routeConfidence: 92,
  routeLockedByUser: false,
  lockStep: "pin", // "pin" | "setup" | "confirm" | "change-old"
  pendingPin: "",
  pinBusy: false,
  changingPin: false
};

const ROUTE_META = {
  "Tugas": { chipClass: "chip-tugas", burstColor: "var(--cobalt)", keywords: ["tugas", "hw", "lab", "quiz", "op-amp", "c++", "kuliah", "makalah", "ujian", "study"] },
  "Video": { chipClass: "chip-lentera", burstColor: "var(--tomato)", keywords: ["video", "lentera", "rajar", "render", "skrip", "voice", "ide", "youtube", "tiktok"] },
  "Uang": { chipClass: "chip-keuangan", burstColor: "var(--mustard)", keywords: ["uang", "beli", "bayar", "nt$", "twd", "rp", "rupiah", "saldo", "jajan", "kopi", "bento", "makan"] },
  "Jadwal": { chipClass: "chip-jadwal", burstColor: "var(--matcha)", keywords: ["jadwal", "kelas", "jam", "besok", "lusa", "senin", "selasa", "rabu", "kamis", "jumat", "sabtu", "club"] },
  "To-do": { chipClass: "chip-jadwal", burstColor: "var(--matcha)", keywords: ["bawa", "ingatkan", "to-do", "todo", "cek", "push", "ambil", "siapkan"] }
};

/**
 * Single data loader — fetches all data from mock-data.json.
 * Swap this function later to connect real Apps Script backends.
 */
async function loadData() {
  // Ada koneksi tersimpan → data asli dari 3 backend (paralel); belum ada sama sekali → data contoh.
  const conn = Sec.getConn();
  if (Object.values(conn).some((c) => c.url && c.token)) {
    const segar = await HubApi.loadRingkasan((u, o) => fetch(u, o), conn);
    HubApi.cacheSimpan(localStorage, segar, new Date().toISOString());          // hanya yang sukses; saldo tidak disimpan
    const { hasil, stale } = HubApi.cacheGabung(localStorage, segar);           // yang gagal karena jaringan → isi terakhir
    const data = HubMap.mapRingkasan(hasil, new Date());
    data.live = true;
    data.stale = stale;
    return data;
  }
  const res = await fetch("./mock-data.json", { cache: "no-store" });
  if (!res.ok) {
    throw new Error("Gagal memuat mock-data.json (" + res.status + ")");
  }
  return res.json();
}

function esc(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

// Angka persen yang aman untuk dimasukkan ke HTML/CSS (0–100, bulat)
function pct(n) {
  const v = Math.round(Number(n));
  return Number.isFinite(v) ? Math.min(100, Math.max(0, v)) : 0;
}
function num(n) {
  const v = Number(n);
  return Number.isFinite(v) ? v : 0;
}

function fmtNumber(n) {
  if (n === null || n === undefined) return "—";
  return Number(n || 0).toLocaleString("id-ID");
}

function getGreetingWord() {
  const h = new Date().getHours();
  if (h >= 4 && h < 11) return "pagi";
  if (h >= 11 && h < 15) return "siang";
  if (h >= 15 && h < 18) return "sore";
  return "malam";
}

function formatCountdown(isoDate) {
  if (!isoDate) return { label: "Tanpa deadline", overdue: false };
  const target = new Date(isoDate);
  const ref = new Date();
  const diffHours = Math.round((target - ref) / 3600000);
  if (Number.isNaN(diffHours)) return { label: "Segera", overdue: false };
  if (diffHours < 0) return { label: "Lewat deadline", overdue: true };
  if (diffHours < 24) return { label: `${diffHours} jam lagi`, overdue: false };
  const days = Math.round(diffHours / 24);
  if (days === 1) return { label: "Besok malam", overdue: false };
  return { label: `${days} hari lagi`, overdue: false };
}

function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.add("is-shown");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.remove("is-shown"), 2400);
}

/* ========================================================================
   SVG Helpers (Inline SVG icons only)
   ======================================================================== */
const SVG = {
  lighthouse: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v2M4.5 5.5l1.5 1.5M19.5 5.5L18 7M9 21h6M10 9h4l1 12H9l1-12zM8 9h8"/></svg>`,
  sparkle: `<svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor"><path d="M12 2l2.1 6.4L20.5 10l-6.4 1.6L12 18l-2.1-6.4L3.5 10l6.4-1.6L12 2z"/></svg>`,
  clock: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/></svg>`,
  eyeOff: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>`,
  eye: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`,
  check: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
  play: `<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>`,
  terminal: `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="m4 17 6-6-6-6"/><path d="M12 19h8"/></svg>`,
  lock: `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`,
  external: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>`,
  arrowLeft: `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>`
};

/* ========================================================================
   Theme & Navigation Management
   ======================================================================== */
function applyTheme(theme) {
  state.theme = theme;
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("mercusuar_theme", theme);
}

const LOCK_TEXT = {
  pin: "Masukkan PIN 6 digit.",
  setup: "Buat PIN 6 digit untuk mengamankan saldo di perangkat ini.",
  confirm: "Ketik ulang PIN yang sama.",
  "change-old": "Masukkan PIN lama dulu."
};

// Tombol Kembali dibuat dari sini kalau index.html di cache perangkat masih versi lama
function ensureBackButton() {
  let back = document.getElementById("btn-lock-back");
  if (back) return back;
  const card = document.querySelector("#screen-lock .lock-card");
  if (!card) return null;
  back = document.createElement("button");
  back.id = "btn-lock-back";
  back.type = "button";
  back.className = "btn-pill btn-cream pressable";
  back.style.cssText = "align-self:flex-start; min-height:38px; font-size:12px;";
  back.innerHTML = `${SVG.arrowLeft} Kembali`;
  back.hidden = true;
  card.insertBefore(back, card.firstChild);
  back.addEventListener("click", () => document.getElementById("btn-cancel-change").click());
  return back;
}

function updateLockText() {
  const sub = document.getElementById("lock-pin-sub");
  if (sub) sub.textContent = LOCK_TEXT[state.lockStep] || LOCK_TEXT.pin;
  const useBio = document.getElementById("btn-use-bio");
  if (useBio) useBio.hidden = !(state.lockStep === "pin" && Sec.hasBio());
  const cancel = document.getElementById("btn-cancel-change");
  if (cancel) {
    cancel.hidden = !(state.changingPin || state.gate);
    cancel.textContent = state.gate ? "Batal, saldo tetap tersembunyi" : "Batal ganti PIN";
  }
  const back = ensureBackButton();
  if (back) back.hidden = !(state.changingPin || state.gate);
  const bioSub = document.querySelector("#lock-bio-pane .lock-sub");
  if (bioSub) bioSub.textContent = "Buka saldo dengan biometrik. Jadwal, tugas, dan antrean tidak perlu dikunci.";
}

function setLockMode(mode) {
  state.lockMode = mode;
  state.pinEntry = "";
  const bioPane = document.getElementById("lock-bio-pane");
  const pinPane = document.getElementById("lock-pin-pane");
  if (bioPane && pinPane) {
    bioPane.hidden = mode !== "bio";
    pinPane.hidden = mode !== "pin";
  }
  updateLockText();
  renderPinDots();
}

function renderPinDots(errorMsg = "") {
  const dots = document.querySelectorAll("#pin-dots-row .pin-dot");
  dots.forEach((dot, idx) => {
    const filled = idx < state.pinEntry.length;
    dot.classList.toggle("is-filled", filled);
    dot.textContent = filled ? "•" : "";
  });
  const errEl = document.getElementById("pin-error-msg");
  if (errEl) errEl.textContent = errorMsg;
}

function triggerWrongPin(msg = "PIN salah — coba lagi") {
  const row = document.getElementById("pin-dots-row");
  state.pinEntry = "";
  renderPinDots(msg);
  if (row) {
    row.classList.remove("is-wrong");
    void row.offsetWidth;
    row.classList.add("is-wrong");
    setTimeout(() => row.classList.remove("is-wrong"), 420);
  }
}

async function handlePinInput(val) {
  if (state.pinBusy) return;
  if (val === "clear") { state.pinEntry = ""; renderPinDots(""); return; }
  if (val === "back") { state.pinEntry = state.pinEntry.slice(0, -1); renderPinDots(""); return; }
  if (!/^\d$/.test(val) || state.pinEntry.length >= 6) return;
  state.pinEntry += val;
  renderPinDots("");
  if (state.pinEntry.length < 6) return;

  const pin = state.pinEntry;
  state.pinEntry = "";

  if (state.lockStep === "setup") {
    state.pendingPin = pin;
    state.lockStep = "confirm";
    updateLockText();
    renderPinDots("");
    return;
  }
  if (state.lockStep === "confirm") {
    if (pin !== state.pendingPin) {
      state.pendingPin = "";
      state.lockStep = "setup";
      updateLockText();
      triggerWrongPin("PIN tidak sama — ulangi dari awal");
      return;
    }
    state.pinBusy = true;
    renderPinDots("Menyimpan…");
    await Sec.setPin(pin);
    state.pinBusy = false;
    state.pendingPin = "";
    const wasChange = state.changingPin;
    state.changingPin = false;
    state.lockStep = "pin";
    setUnlocked(true);
    if (wasChange) { navigateTo("pengaturan"); showToast("PIN baru tersimpan"); }
    else showToast("PIN tersimpan. Biometrik bisa diaktifkan di Pengaturan.");
    return;
  }

  // Langkah "pin" atau "change-old": cocokkan dengan PIN tersimpan
  state.pinBusy = true;
  renderPinDots("Memeriksa…");
  const result = await Sec.checkPin(pin);
  state.pinBusy = false;
  if (result === "ok") {
    if (state.lockStep === "change-old") {
      state.lockStep = "setup";
      updateLockText();
      renderPinDots("");
      return;
    }
    setUnlocked(true);
    return;
  }
  if (result === "locked") {
    triggerWrongPin(`Terlalu banyak salah. Coba lagi ${Sec.lockoutLeft()} detik lagi.`);
    return;
  }
  triggerWrongPin();
}

// Tentukan tampilan layar kunci: buat PIN (pertama kali), biometrik, atau PIN
function showLockScreen() {
  state.unlocked = false;
  state.gate = false;
  state.balanceVisible = false;
  state.changingPin = false;
  state.pendingPin = "";
  document.getElementById("screen-lock").hidden = false;
  document.getElementById("app-shell").hidden = true;
  if (!Sec.hasPin()) {
    state.lockStep = "setup";
    setLockMode("pin");
  } else {
    state.lockStep = "pin";
    setLockMode(Sec.hasBio() ? "bio" : "pin");
  }
}

// Aplikasi terbuka tanpa kunci; hanya saldo yang butuh PIN/biometrik.
function mintaBukaSaldo() {
  showLockScreen();
  state.gate = true;
  updateLockText();
}
function batalBukaSaldo() {
  state.gate = false;
  document.getElementById("screen-lock").hidden = true;
  document.getElementById("app-shell").hidden = false;
  state.unlocked = true;
  renderAll();
}

function startChangePin() {
  showLockScreen();
  state.changingPin = true;
  state.lockStep = "change-old";
  setLockMode("pin");
}

function tampilkanGagalMuat(err) {
  document.body.innerHTML = `<div style="padding:24px; font-family:sans-serif;"><h1>Gagal memuat data</h1><p>${esc(err.message)}</p></div>`;
}

async function setUnlocked(unlocked) {
  if (!unlocked) {
    // "Kunci" = sembunyikan saldo lagi; aplikasi lain tetap terbuka
    state.balanceVisible = false;
    if (state.unlocked) renderAll();
    return;
  }
  if (!state.data) {
    // Data masih dimuat (backend bisa lambat): layar "Memuat…" tampil dulu
    try { await state.ready; } catch (err) { tampilkanGagalMuat(err); return; }
  }
  state.unlocked = true;
  if (state.gate) { state.balanceVisible = true; state.gate = false; }   // PIN/biometrik lolos → saldo terbuka
  document.getElementById("screen-loading").hidden = true;
  document.getElementById("screen-lock").hidden = true;
  document.getElementById("app-shell").hidden = false;
  renderAll();
  navigateTo(state.activeView || "beranda");
  observeTopCmd();
}

// Kunci otomatis kalau aplikasi ditinggal lebih dari 1 menit
let hiddenAt = 0;
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    hiddenAt = Date.now();
    if (state.balanceVisible) { state.balanceVisible = false; if (state.unlocked) renderAll(); }
  } else if (state.unlocked && hiddenAt && Date.now() - hiddenAt > 60000) {
    setUnlocked(false);
  }
});

function navigateTo(viewName) {
  state.activeView = viewName;
  document.querySelectorAll(".view-panel").forEach((el) => {
    el.classList.toggle("is-active", el.id === `view-${viewName}`);
  });

  // Map sub-screens onto the 4 primary nav tabs
  const navOwner =
    viewName === "beranda" || viewName === "inbox" || viewName === "lentera"
      ? viewName
      : "lainnya";

  document.querySelectorAll(".fb-item[data-nav]").forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.nav === navOwner);
  });

  renderAll();
  updateNavHighlight();
  window.scrollTo({ top: 0, behavior: "instant" });
  observeTopCmd();
}

function updateNavHighlight() {
  const bar = document.getElementById("float-bar");
  const hl = document.getElementById("nav-highlight");
  const activeBtn = bar.querySelector(".fb-item.is-active");
  if (!bar || !hl || !activeBtn) return;

  const isDesktop = window.innerWidth >= 1024;
  if (isDesktop) {
    const y = activeBtn.offsetTop - 10;
    hl.style.width = `${activeBtn.offsetWidth}px`;
    hl.style.height = `${activeBtn.offsetHeight}px`;
    hl.style.transform = `translate(0px, ${y}px)`;
  } else {
    const x = activeBtn.offsetLeft - 7;
    hl.style.width = `${activeBtn.offsetWidth}px`;
    hl.style.height = `${activeBtn.offsetHeight}px`;
    hl.style.transform = `translate(${x}px, 0px)`;
  }
}

/* ========================================================================
   Screen Renderers
   ======================================================================== */
function renderModuleSwitcher(current) {
  const tabs = [
    { id: "tugas", label: "Tugas" },
    { id: "lentera", label: "Lentera" },
    { id: "keuangan", label: "Keuangan" },
    { id: "jadwal", label: "Jadwal" },
    { id: "kesehatan", label: "Kesehatan" },
    { id: "pengaturan", label: "Pengaturan" }
  ];
  return `
    <div class="mod-switcher" role="tablist" aria-label="Pindah modul">
      ${tabs
        .map(
          (t) =>
            `<button class="mod-tab-pill pressable ${current === t.id ? "is-active" : ""}" data-go="${t.id}" type="button">${t.label}</button>`
        )
        .join("")}
    </div>
  `;
}

function renderDailySpendingBox(k) {
  const twd = Number(k.spent_today_twd || 0);
  const idr = Number(k.spent_today_idr || 0);
  const lines = [];
  if (twd > 0) lines.push(`<div class="hero-spent-line">NT$ ${fmtNumber(twd)}</div>`);
  if (idr > 0) lines.push(`<div class="hero-spent-line">Rp ${fmtNumber(idr)}</div>`);
  if (k.spent_today_twd === null && k.spent_today_idr === null) lines.push(`<div class="hero-spent-line">—</div>`);   // belum diketahui (offline / belum tersambung)
  else if (lines.length === 0) lines.push(`<div class="hero-spent-line">NT$ 0</div>`);
  return `
    <div class="hero-spent-box" aria-label="Pengeluaran hari ini">
      <div class="hero-spent-kicker">Keluar hari ini</div>
      ${lines.join("")}
    </div>`;
}

// Catatan untuk sistem yang tidak tersedia (belum tersambung / gagal); null kalau aman atau mode data contoh.
function sysNote(id) {
  const s = state.data && state.data.sistem && state.data.sistem[id];
  return s && s.state !== "ok" ? s.pesan || "Tidak tersedia" : null;
}
function safeHref(u) {
  return /^https:\/\//i.test(String(u || "")) ? String(u) : "";
}

function renderSistemBanner() {
  const d = state.data;
  if (!d.live) return "";
  if (d.memperbarui) return `<section class="sticker card" role="status" style="margin-bottom:12px;"><div class="card-meta">Memperbarui data… (yang tampil dari simpanan terakhir; saldo menyusul)</div></section>`;
  const nama = { lentera: "Lentera", study: "AI Study Team", personal: "Dashboard" };
  const baris = Object.keys(nama).filter((id) => sysNote(id) || (d.stale && d.stale[id])).map((id) => {
    const teks = sysNote(id) || `Offline — data terakhir diperbarui ${HubMap.relatif(d.stale[id], new Date())}` + (id === "personal" ? " (saldo disembunyikan)" : "");
    return `<div><strong>${esc(nama[id])}</strong>: ${esc(teks)}</div>`;
  });
  return baris.length
    ? `<section class="sticker card" role="status" aria-label="Sistem bermasalah" style="margin-bottom:12px;"><div class="card-meta" style="color:var(--tomato-text); font-weight:700;">${baris.join("")}</div></section>`
    : "";
}

function renderBeranda() {
  const d = state.data;
  const container = document.getElementById("view-beranda");

  const activeTugas =
    d.tugas.find((t) => t.status === "working") ||
    d.tugas.find((t) => t.status === "needs_answer") ||
    d.tugas[0] ||
    null;
  const cd = activeTugas ? formatCountdown(activeTugas.deadline) : null;
  const latest = d.lentera.latest || null;

  const lenteraLead = d.lentera.queue[0];
  const okCount = d.system.backends.filter((b) => b.ok).length;
  const totalBackends = d.system.backends.length;
  const badBackend = d.system.backends.find((b) => !b.ok);

  const statusLabelMap = {
    working: "Lagi dikerjain",
    needs_answer: "Butuh jawabanmu",
    queued: "Di antrean",
    waiting_laptop: "Menunggu laptop",
    waiting_quota: "Menunggu kuota AI",
    done: "Selesai",
    failed: "Gagal"
  };

  container.innerHTML = `
    <header class="top-header">
      <div>
        <div class="brand-kicker">
          ${SVG.lighthouse}
          <span>MERCUSUAR</span>
          <span style="color: var(--mustard-text);">${SVG.sparkle}</span>
          ${state.modeUjian ? `<span class="chip-dashed chip-tugas" style="padding:1px 8px;">Mode ujian aktif</span>` : ""}
        </div>
        <h1 class="greeting">Selamat <em>${getGreetingWord()}</em>, Hafidz</h1>
        <div class="date-sub">${esc(d.today.date)} &middot; ${d.today.classes.length} kelas hari ini</div>
      </div>
      <div class="header-actions">
        <button class="status-pill pressable" data-go="kesehatan" type="button" title="Lihat kesehatan sistem">
          <span class="dot-status ${d.system.worker_online ? "" : "offline"}"></span>
          <span>${d.system.worker_online ? "Laptop Online" : "Laptop Offline"}</span>
        </button>
        <button id="btn-quick-lock" class="icon-btn pressable" type="button" aria-label="Sembunyikan saldo" title="Sembunyikan saldo">
          ${SVG.lock}
        </button>
      </div>
    </header>

    <!-- Top Command Bar (Tomato Primary Action) -->
    <div id="top-cmd-bar" class="cmd-top">
      <span style="color: var(--ink-muted); display:grid; place-items:center;">${SVG.terminal}</span>
      <button id="top-cmd-input-btn" class="cmd-top-trigger" type="button">
        Catat tugas, ide video, atau pengeluaran...
      </button>
      <button id="top-cmd-open-btn" class="btn-pill btn-tomato pressable" type="button">Perintah</button>
    </div>

    ${renderSistemBanner()}

    <div class="beranda-grid">
      <div class="beranda-col">
        <!-- Fix #5: Compact Butuh Kamu preview card right below command bar (order-m-1 on mobile, col-1 on desktop) -->
        ${
          d.inbox.length > 0
            ? `
          <section class="inbox-preview order-m-1" aria-label="Ringkasan butuh kamu">
            <div class="card-head">
              <span class="chip-dashed chip-keuangan">Butuh kamu &middot; ${d.inbox.length}</span>
              <button class="btn-pill btn-mustard pressable" data-go="inbox" type="button" style="min-height:36px; padding:0 12px; font-size:11.5px;">
                Lihat semua ${d.inbox.length}
              </button>
            </div>
            <div class="preview-list">
              ${d.inbox
                .slice(0, 2)
                .map(
                  (item) => `
                <div class="preview-item">
                  <div class="preview-src">${esc(item.source)}</div>
                  <div class="preview-txt">${esc(item.text)}</div>
                </div>`
                )
                .join("")}
            </div>
          </section>`
            : ""
        }

        <!-- Hero Balance Card (Tomato tilted -1deg; hidden by default; 2 separate lines when revealed) -->
        <section class="hero-balance order-m-2" aria-label="Ringkasan keuangan">
          <div class="card-head" style="margin-bottom:4px; align-items:flex-start;">
            <span class="chip-dashed chip-hero">Keuangan</span>
            ${renderDailySpendingBox(d.keuangan)}
          </div>
          <div class="hero-body">
            <div>
              <div class="hero-label">Total Saldo</div>
              ${
                state.balanceVisible
                  ? `
                <div class="hero-revealed">
                  <div class="hero-twd">NT$ ${fmtNumber(d.keuangan.saldo_twd)}</div>
                  <div class="hero-idr">Rp ${fmtNumber(d.keuangan.saldo_idr)}</div>
                </div>
                <div class="hero-hint">Terbuka &middot; ketuk sembunyi untuk privasi</div>`
                  : `
                <div class="hero-dots">&bull;&bull;&bull;&bull;&bull;&bull;&bull;</div>
                <div class="hero-hint">Tersembunyi &middot; Ketuk lihat, minta PIN / biometrik</div>`
              }
            </div>
            <button id="btn-toggle-balance" class="btn-reveal pressable" type="button" aria-pressed="${state.balanceVisible}">
              ${state.balanceVisible ? SVG.eye : SVG.eyeOff}
              <span>${state.balanceVisible ? "Sembunyi" : "Ketuk lihat"}</span>
            </button>
          </div>
        </section>

        <!-- Jadwal & To-do (Matcha) -->
        <section class="sticker card order-m-3" aria-label="Jadwal dan to-do hari ini">
          <div class="card-head">
            <span class="chip-dashed chip-jadwal">Jadwal &amp; To-do</span>
            <button class="card-meta" data-go="jadwal" type="button" style="text-decoration:underline; min-height:32px;">
              ${d.today.classes.length} kelas &rarr;
            </button>
          </div>
          ${sysNote("personal") ? `<div class="card-meta" style="margin-bottom:6px;">Dashboard: ${esc(sysNote("personal"))}</div>` : ""}
          <div class="class-list">
            ${d.today.classes
              .map(
                (c) => `
              <div class="class-row">
                <span class="class-time">${esc(c.time)}</span>
                <span class="class-name">${esc(c.course)}</span>
                <span class="class-room">${esc(c.room)}</span>
              </div>`
              )
              .join("")}
          </div>
          <div class="dash-sep"></div>
          <div class="todo-list">
            ${d.today.todos
              .map(
                (t, idx) => `
              <button class="todo-btn ${t.done ? "is-done" : ""}" data-todo-idx="${idx}" type="button" aria-pressed="${!!t.done}">
                <span class="chk-box">${SVG.check}</span>
                <span class="todo-label">${esc(t.title)}</span>
              </button>`
              )
              .join("")}
          </div>
        </section>
      </div>

      <div class="beranda-col">
        <!-- Tugas Terdekat (Cobalt) + Dedicated Urgency Chip -->
        <section class="sticker card order-m-4" aria-label="Tugas terdekat">
          <div class="card-head">
            <span class="chip-dashed chip-tugas">Tugas &middot; Study Team</span>
            <span class="urgent-chip">
              ${cd && cd.overdue ? `<span class="urgent-dot" aria-hidden="true"></span>` : SVG.clock}
              <span>${esc(cd ? cd.label : "—")}</span>
            </span>
          </div>
          ${
            activeTugas
              ? `
          <div class="card-title">${esc(activeTugas.title)}</div>
          <div class="card-meta">${esc(activeTugas.course)} &middot; ${d.tugas.length} tugas aktif</div>
          <div class="prog-meta">
            <span>${statusLabelMap[activeTugas.status] || esc(activeTugas.status)}</span>
            <strong>${pct(activeTugas.progress)}%</strong>
          </div>
          <div class="prog-track">
            <div class="prog-fill fill-cobalt" style="width:${pct(activeTugas.progress)}%;"></div>
          </div>`
              : `<div class="card-meta">${esc(sysNote("study") || "Tidak ada tugas aktif.")}</div>`
          }
          <div style="margin-top:10px; display:flex; justify-content:flex-end;">
            <button class="btn-pill btn-cream pressable" data-go="tugas" type="button" style="min-height:38px; font-size:11.5px;">Buka modul Tugas &rarr;</button>
          </div>
        </section>

        <!-- Lentera (Tomato) — dimmed gently if Mode ujian is on -->
        <section class="sticker card order-m-5 ${state.modeUjian ? "ujian-dim" : ""}" aria-label="Lentera Rajar">
          <div class="card-head">
            <span class="chip-dashed chip-lentera">Lentera &middot; Rajar</span>
            <button class="card-meta" data-go="lentera" type="button" style="text-decoration:underline; min-height:32px;">
              ${d.lentera.queue.length} antrean &rarr;
            </button>
          </div>
          ${
            lenteraLead
              ? `
            <div class="card-title">${esc(lenteraLead.title)}</div>
            <div class="prog-meta">
              <span>Tahap: ${esc(lenteraLead.stage)}</span>
              <strong>${pct(lenteraLead.progress)}%</strong>
            </div>
            <div class="prog-track">
              <div class="prog-fill fill-tomato" style="width:${pct(lenteraLead.progress)}%;"></div>
            </div>`
              : `<div class="card-meta">${esc(sysNote("lentera") || (d.lentera.jedaSemua ? "Semua kerja Lentera sedang dijeda." : "Tidak ada antrean video saat ini."))}</div>`
          }
          <div class="latest-box">
            <div class="thumb-mini" aria-hidden="true">${SVG.play}</div>
            <div>
              <div class="latest-kicker">Terbaru selesai</div>
              <div class="latest-name">${latest ? esc(latest.title) + (latest.duration ? " &middot; " + esc(latest.duration) : "") : "Belum ada video selesai"}</div>
            </div>
          </div>
        </section>

        <!-- Kesehatan Ringkas (Plain Indonesian, no jargon) -->
        <section class="sticker sticker-alt card order-m-6" aria-label="Kesehatan sistem">
          <div class="card-head">
            <span class="chip-dashed chip-keuangan">Kesehatan Sistem</span>
            <button class="card-meta" data-go="kesehatan" type="button" style="text-decoration:underline; min-height:32px;">Detail &rarr;</button>
          </div>
          <div class="card-title" style="font-size:1rem;">${okCount} dari ${totalBackends} sistem lancar</div>
          <div class="card-meta" style="margin-top:3px; color:${badBackend ? "var(--tomato-text)" : "var(--matcha-text)"};">
            ${badBackend ? esc(badBackend.last_error || badBackend.name + " butuh cek") : "Semua bot berjalan normal hari ini."}
          </div>
        </section>
      </div>
    </div>
  `;
}

function renderInbox() {
  const d = state.data;
  const container = document.getElementById("view-inbox");
  container.innerHTML = `
    <div class="sub-head">
      <div>
        <div class="brand-kicker">${SVG.lighthouse} BUTUH KAMU</div>
        <h1 class="sub-title">Menunggu keputusanmu (${d.inbox.length})</h1>
      </div>
      <button class="btn-pill btn-cream pressable" data-go="beranda" type="button">${SVG.arrowLeft} Beranda</button>
    </div>

    <div class="stack-col">
      ${
        d.inbox.length === 0
          ? `<div class="sticker card"><div class="card-title">Semua beres!</div><p class="card-meta">Tidak ada tugas, render, atau pertanyaan yang menunggu kamu sekarang.</p></div>`
          : d.inbox
              .map((item, idx) => {
                const isStudy = item.source.toLowerCase().includes("study");
                const chipCls = isStudy ? "chip-tugas" : item.sys === "personal" ? "chip-jadwal" : "chip-lentera";
                const btnCls = isStudy ? "btn-cobalt" : "btn-tomato";
                // Data asli: tombol membuka aplikasinya (backend belum punya aksi selesaikan). Data contoh: tandai beres lokal.
                const href = d.live ? safeHref(item.url) || MODULE_URLS[item.modul] || "" : "";
                return `
                  <article class="sticker card">
                    <div class="card-head">
                      <span class="chip-dashed ${chipCls}">${esc(item.source)}</span>
                      <span class="card-meta">#${idx + 1}</span>
                    </div>
                    <p style="font-weight:700; font-size:0.95rem; margin-bottom:12px;">${esc(item.text)}</p>
                    <div style="display:flex; gap:8px; flex-wrap:wrap;">
                      ${
                        d.live
                          ? `<a class="btn-pill ${btnCls} pressable" href="${esc(href)}" target="_blank" rel="noopener" style="text-decoration:none;">${esc(item.action)} ${SVG.external}</a>`
                          : `<button class="btn-pill ${btnCls} pressable" data-resolve-inbox="${idx}" type="button">${esc(item.action)}</button>
                      <button class="btn-pill btn-cream pressable" data-resolve-inbox="${idx}" type="button">Tandai beres</button>`
                      }
                    </div>
                  </article>`;
              })
              .join("")
      }
    </div>
  `;
}

function renderTugas() {
  const d = state.data;
  const container = document.getElementById("view-tugas");
  const statusMap = {
    working: "Lagi dikerjain",
    needs_answer: "Butuh jawaban",
    queued: "Di antrean",
    waiting_laptop: "Menunggu laptop",
    waiting_quota: "Menunggu kuota AI",
    done: "Selesai",
    failed: "Gagal"
  };

  container.innerHTML = `
    ${renderModuleSwitcher("tugas")}
    <div class="sub-head">
      <div>
        <span class="chip-dashed chip-tugas">Modul Tugas &middot; AI Study Team</span>
        <h1 class="sub-title" style="margin-top:6px;">Daftar Tugas Kuliah</h1>
      </div>
      <a class="btn-pill btn-cobalt pressable" href="${esc(MODULE_URLS.tugas)}" style="text-decoration:none;">
        Buka aplikasi lengkap ${SVG.external}
      </a>
    </div>

    <div class="stack-col">
      ${d.tugas
        .map((t) => {
          const cd = t.status === "done"
            ? { label: "Tuntas", overdue: false }
            : formatCountdown(t.deadline);
          return `
            <article class="sticker card">
              <div class="card-head">
                <span class="chip-dashed chip-tugas">${esc(t.course)}</span>
                <span class="urgent-chip">
                  ${cd.overdue ? `<span class="urgent-dot"></span>` : SVG.clock}
                  <span>${esc(cd.label)}</span>
                </span>
              </div>
              <div class="card-title">${esc(t.title)}</div>
              <div class="card-meta">${esc(t.id)} &middot; QC: ${esc(t.qc)}</div>
              <div class="prog-meta">
                <span>${statusMap[t.status] || esc(t.status)}</span>
                <strong>${pct(t.progress)}%</strong>
              </div>
              <div class="prog-track"><div class="prog-fill fill-cobalt" style="width:${pct(t.progress)}%;"></div></div>
            </article>`;
        })
        .join("")}
    </div>
  `;
}

function renderLentera() {
  const d = state.data;
  const container = document.getElementById("view-lentera");
  container.innerHTML = `
    ${renderModuleSwitcher("lentera")}
    <div class="sub-head">
      <div>
        <span class="chip-dashed chip-lentera">Modul Lentera &middot; Channel Rajar</span>
        <h1 class="sub-title" style="margin-top:6px;">Studio Video</h1>
      </div>
      <a class="btn-pill btn-tomato pressable" href="${esc(MODULE_URLS.lentera)}" style="text-decoration:none;">
        Buka aplikasi lengkap ${SVG.external}
      </a>
    </div>

    <div class="stack-col">
      <section class="sticker sticker-alt card">
        <div class="card-head">
          <span class="chip-dashed chip-lentera">Terbaru Selesai</span>
          <span class="card-meta">${d.lentera.latest && d.lentera.latest.duration ? "Durasi " + esc(d.lentera.latest.duration) : ""}</span>
        </div>
        <div class="latest-box" style="margin-top:0;">
          <div class="thumb-mini" aria-hidden="true">${SVG.play}</div>
          <div>
            <div class="latest-kicker">Siap tayang di Rajar</div>
            <div class="latest-name">${d.lentera.latest ? esc(d.lentera.latest.title) : "Belum ada video selesai"}</div>
          </div>
        </div>
      </section>

      ${d.lentera.queue
        .map(
          (v) => `
        <article class="sticker card">
          <div class="card-head">
            <span class="chip-dashed chip-lentera">${esc(v.stage)}</span>
            <span class="card-meta">${pct(v.progress)}%</span>
          </div>
          <div class="card-title">${esc(v.title)}</div>
          <div class="prog-track" style="margin-top:8px;">
            <div class="prog-fill fill-tomato" style="width:${pct(v.progress)}%;"></div>
          </div>
        </article>`
        )
        .join("")}
    </div>
  `;
}

function renderKeuangan() {
  const d = state.data;
  const container = document.getElementById("view-keuangan");
  container.innerHTML = `
    ${renderModuleSwitcher("keuangan")}
    <div class="sub-head">
      <div>
        <span class="chip-dashed chip-keuangan">Modul Keuangan</span>
        <h1 class="sub-title" style="margin-top:6px;">Dompet NT$ &amp; Rupiah</h1>
      </div>
      <a class="btn-pill btn-mustard pressable" href="${esc(MODULE_URLS.keuangan)}" style="text-decoration:none;">
        Buka aplikasi lengkap ${SVG.external}
      </a>
    </div>

    <div class="stack-col">
      <section class="hero-balance" style="transform:none;">
        <div class="card-head" style="align-items:flex-start;">
          <span class="chip-dashed chip-hero">Saldo Gabungan</span>
          ${renderDailySpendingBox(d.keuangan)}
        </div>
        <div class="hero-body">
          <div>
            ${
              state.balanceVisible
                ? `
              <div class="hero-revealed">
                <div class="hero-twd">NT$ ${fmtNumber(d.keuangan.saldo_twd)}</div>
                <div class="hero-idr">Rp ${fmtNumber(d.keuangan.saldo_idr)}</div>
              </div>`
                : `<div class="hero-dots">&bull;&bull;&bull;&bull;&bull;&bull;&bull;</div><div class="hero-hint">Ketuk untuk buka saldo</div>`
            }
          </div>
          <button id="btn-toggle-balance-mod" class="btn-reveal pressable" type="button">
            ${state.balanceVisible ? SVG.eye : SVG.eyeOff}
            <span>${state.balanceVisible ? "Sembunyi" : "Ketuk lihat"}</span>
          </button>
        </div>
      </section>

      <section class="sticker card">
        <div class="card-head">
          <span class="chip-dashed chip-keuangan">Ringkasan Harian</span>
          <span class="card-meta">Sumber: LINE Bot</span>
        </div>
        <div class="class-list">
          ${
            Number(d.keuangan.spent_today_twd || 0) > 0
              ? `<div class="class-row">
                  <span class="class-time" style="color:var(--mustard-text); width:76px;">Hari ini</span>
                  <span class="class-name">Pengeluaran NT$</span>
                  <span class="class-room" style="background:var(--mustard-tint); color:var(--mustard-text);">NT$ ${fmtNumber(d.keuangan.spent_today_twd)}</span>
                </div>`
              : ""
          }
          ${
            Number(d.keuangan.spent_today_idr || 0) > 0
              ? `<div class="class-row">
                  <span class="class-time" style="color:var(--mustard-text); width:76px;">Hari ini</span>
                  <span class="class-name">Pengeluaran Rupiah</span>
                  <span class="class-room" style="background:var(--mustard-tint); color:var(--mustard-text);">Rp ${fmtNumber(d.keuangan.spent_today_idr)}</span>
                </div>`
              : ""
          }
          <div class="class-row">
            <span class="class-time" style="color:var(--mustard-text); width:76px;">Mata uang</span>
            <span class="class-name">Taiwan Dollar &amp; Rupiah</span>
            <span class="class-room" style="background:var(--mustard-tint); color:var(--mustard-text);">2 akun</span>
          </div>
        </div>
      </section>
    </div>
  `;
}

function renderJadwal() {
  const d = state.data;
  const container = document.getElementById("view-jadwal");
  container.innerHTML = `
    ${renderModuleSwitcher("jadwal")}
    <div class="sub-head">
      <div>
        <span class="chip-dashed chip-jadwal">Modul Jadwal</span>
        <h1 class="sub-title" style="margin-top:6px;">Agenda Hari Ini</h1>
      </div>
      <a class="btn-pill btn-matcha pressable" href="${esc(MODULE_URLS.jadwal)}" style="text-decoration:none;">
        Buka aplikasi lengkap ${SVG.external}
      </a>
    </div>

    <div class="stack-col">
      <section class="sticker card">
        <div class="class-list">
          ${d.jadwal
            .map(
              (j) => `
            <div class="class-row">
              <span class="class-time" style="width:90px;">${esc(j.start)}–${esc(j.end)}</span>
              <span class="class-name">${esc(j.title)}</span>
              <span class="class-room">${esc(j.source)}</span>
            </div>`
            )
            .join("")}
        </div>
      </section>
    </div>
  `;
}

function renderLainnya() {
  const container = document.getElementById("view-lainnya");
  const tiles = [
    { id: "tugas", chip: "chip-tugas", title: "Tugas Kuliah", sub: "AI Study Team & deadline", btn: "btn-cobalt" },
    { id: "keuangan", chip: "chip-keuangan", title: "Keuangan", sub: "Saldo NT$ & Rp + jajan hari ini", btn: "btn-mustard" },
    { id: "jadwal", chip: "chip-jadwal", title: "Jadwal", sub: "Kelas kampus & agenda LINE", btn: "btn-matcha" },
    { id: "kesehatan", chip: "chip-lentera", title: "Kesehatan Sistem", sub: "Status bot, laptop worker & kuota AI", btn: "btn-tomato" },
    { id: "pengaturan", chip: "chip-keuangan", title: "Pengaturan", sub: "Tema, biometrik, endpoint & Mode ujian", btn: "btn-cream" }
  ];
  container.innerHTML = `
    <div class="sub-head">
      <div>
        <div class="brand-kicker">${SVG.lighthouse} MENU LAINNYA</div>
        <h1 class="sub-title">Semua Modul &amp; Sistem</h1>
      </div>
    </div>
    <div class="beranda-grid">
      ${tiles
        .map(
          (t) => `
        <button class="sticker card pressable" data-go="${t.id}" type="button" style="text-align:left; display:flex; justify-content:space-between; align-items:center; gap:12px;">
          <div>
            <span class="chip-dashed ${t.chip}" style="margin-bottom:6px;">${t.title}</span>
            <div class="card-title">${t.title}</div>
            <div class="card-meta">${t.sub}</div>
          </div>
          <span class="btn-pill ${t.btn}" style="min-height:40px; padding:0 12px;">Buka &rarr;</span>
        </button>`
        )
        .join("")}
    </div>
  `;
}

function renderKesehatan() {
  const d = state.data;
  const container = document.getElementById("view-kesehatan");
  const okCount = d.system.backends.filter((b) => b.ok).length;
  container.innerHTML = `
    ${renderModuleSwitcher("kesehatan")}
    <div class="sub-head">
      <div>
        <span class="chip-dashed chip-keuangan">Kesehatan Sistem</span>
        <h1 class="sub-title" style="margin-top:6px;">${okCount} dari ${d.system.backends.length} sistem lancar</h1>
      </div>
      <span class="status-pill">
        <span class="dot-status ${d.system.worker_online ? "" : "offline"}"></span>
        <span>${d.system.worker_online ? "Laptop Online" : "Laptop Offline"} &middot; ${esc(d.system.worker_last_seen)}</span>
      </span>
    </div>

    <div class="stack-col">
      ${d.system.backends
        .map(
          (b) => `
        <article class="sticker card">
          <div class="card-head">
            <span class="chip-dashed ${b.ok ? "chip-jadwal" : "chip-lentera"}">${b.ok ? "Lancar" : "Butuh perhatian"}</span>
            <span class="card-meta">Terakhir jalan: ${esc(b.last_run)}</span>
          </div>
          <div class="card-title">${esc(b.name)}</div>
          ${
            b.last_error
              ? `<p style="margin-top:6px; font-size:var(--text-sm); font-weight:700; color:var(--tomato-text);">${esc(b.last_error)}</p>`
              : `<p class="card-meta" style="margin-top:4px;">Sinkronisasi berjalan normal tanpa error.</p>`
          }
        </article>`
        )
        .join("")}

      <section class="sticker sticker-alt card">
        <div class="card-head">
          <span class="chip-dashed chip-tugas">Kuota AI Gratis</span>
          <span class="card-meta">Reset harian</span>
        </div>
        <div class="stack-col" style="gap:10px;">
          ${d.system.quota
            .map((q) => {
              const lim = num(q.limit);
              const pct = lim ? Math.min(100, Math.round((q.used / lim) * 100)) : 0;
              return `
                <div>
                  <div class="prog-meta" style="margin-top:0;">
                    <span>${esc(q.provider)}</span>
                    <strong>${num(q.used)}${lim ? ` / ${lim} (${pct}%)` : " terpakai"}</strong>
                  </div>
                  <div class="prog-track"><div class="prog-fill fill-mustard" style="width:${pct}%;"></div></div>
                </div>`;
            })
            .join("")}
        </div>
      </section>
    </div>
  `;
}

function renderPengaturan() {
  const container = document.getElementById("view-pengaturan");
  const conn = Sec.getConn();
  container.innerHTML = `
    ${renderModuleSwitcher("pengaturan")}
    <div class="sub-head">
      <div>
        <span class="chip-dashed chip-keuangan">Pengaturan Hub</span>
        <h1 class="sub-title" style="margin-top:6px;">Preferensi &amp; Koneksi</h1>
      </div>
    </div>

    <div class="stack-col">
      <section class="sticker card">
        <div class="card-head">
          <span class="chip-dashed chip-keuangan">Tampilan &amp; Fokus</span>
        </div>
        <div class="field-label">Tema aplikasi</div>
        <div class="seg-group" role="radiogroup" aria-label="Pilih tema">
          <button class="seg-btn pressable ${state.theme === "light" ? "is-active" : ""}" data-set-theme="light" type="button">Terang</button>
          <button class="seg-btn pressable ${state.theme === "dark" ? "is-active" : ""}" data-set-theme="dark" type="button">Gelap</button>
          <button class="seg-btn pressable ${state.theme === "auto" ? "is-active" : ""}" data-set-theme="auto" type="button">Otomatis</button>
        </div>

        <div class="dash-sep"></div>

        <div class="setting-row">
          <div>
            <div style="font-weight:800;">Mode ujian (Fokus)</div>
            <div class="card-meta">Redupkan antrean video Lentera di Beranda agar fokus ke kuliah.</div>
          </div>
          <button id="toggle-ujian" class="toggle-btn" type="button" aria-pressed="${state.modeUjian}" aria-label="Aktifkan Mode ujian">
            <span class="toggle-track"><span class="toggle-knob"></span></span>
          </button>
        </div>

        <div class="dash-sep"></div>

        <div class="setting-row">
          <div>
            <div style="font-weight:800;">Kunci Biometrik</div>
            <div class="card-meta">Sidik jari di HP atau Windows Hello di laptop. PIN tetap jadi cadangan.</div>
          </div>
          <button id="toggle-bio" class="toggle-btn" type="button" aria-pressed="${Sec.hasBio()}" aria-label="Aktifkan kunci biometrik">
            <span class="toggle-track"><span class="toggle-knob"></span></span>
          </button>
        </div>

        <div style="margin-top:10px;">
          <button id="btn-lock-now" class="btn-pill btn-tomato pressable" type="button">${SVG.lock} Sembunyikan saldo sekarang</button>
          <button id="btn-change-pin" class="btn-pill pressable" type="button" style="margin-left:8px;">Ganti PIN</button>
        </div>
      </section>

      <section class="sticker card">
        <div class="card-head">
          <span class="chip-dashed chip-tugas">Koneksi sistem</span>
          <span class="card-meta">Tersimpan di perangkat ini saja</span>
        </div>
        <p class="card-meta" style="margin:4px 0 8px;">Data di hub masih contoh. Koneksi ini mulai dipakai di tahap berikutnya.</p>
        ${CONN_FIELDS.map((f) => {
          const c = conn[f.id];
          return `
          <div style="padding:10px 0; border-bottom:1.5px dashed var(--border-soft);">
            <div style="font-weight:800; margin-bottom:6px;">${esc(f.name)}</div>
            <div class="field-group">
              <label class="field-label" for="url-${f.id}">URL Web App (/exec)</label>
              <input id="url-${f.id}" class="field-input" type="url" inputmode="url" autocomplete="off" spellcheck="false"
                placeholder="https://script.google.com/macros/s/…/exec" value="${esc(c.url)}">
            </div>
            <div class="field-group" style="margin-bottom:0;">
              <label class="field-label" for="tok-${f.id}">Token</label>
              <div style="display:flex; gap:8px;">
                <input id="tok-${f.id}" class="field-input" type="password" autocomplete="off" spellcheck="false" value="${esc(c.token)}" style="flex:1;">
                <button class="btn-pill pressable btn-show-tok" data-tok="tok-${f.id}" type="button" style="min-height:44px;">Lihat</button>
              </div>
            </div>
          </div>`;
        }).join("")}
        <div id="conn-msg" class="card-meta" role="status" style="margin-top:10px;"></div>
        <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:10px;">
          <button id="btn-save-conn" class="btn-pill btn-tomato pressable" type="button">Simpan koneksi</button>
          <button id="btn-test-conn" class="btn-pill pressable" type="button">Tes koneksi</button>
          <button id="btn-import-conn" class="btn-pill pressable" type="button">Ambil dari aplikasi lain</button>
        </div>
      </section>
    </div>
  `;
}

const CONN_FIELDS = [
  { id: "lentera", name: "Lentera" },
  { id: "study", name: "AI Study Team" },
  { id: "personal", name: "Dashboard (keuangan, jadwal, to-do)" }
];

function renderAll() {
  if (!state.data) return;
  document.getElementById("nav-inbox-badge").textContent = String(state.data.inbox.length);
  document.getElementById("nav-inbox-badge").hidden = state.data.inbox.length === 0;

  renderBeranda();
  renderInbox();
  renderTugas();
  renderLentera();
  renderKeuangan();
  renderJadwal();
  renderLainnya();
  renderKesehatan();
  renderPengaturan();
}

/* ========================================================================
   Kotak Perintah Sheet & Confetti Burst
   ======================================================================== */
/**
 * Single route predictor -> { route, confidence }.
 * Local keyword rules for instant UX; can call a backend classifier when confidence < 60.
 */
function predictRoute(text) {
  const lower = text.trim().toLowerCase();
  if (!lower) return { route: "Uang", confidence: 92 };

  const strongTerms = ["nt$", "twd", "rupiah", "rajar", "lentera", "op-amp", "c++", "hw4", "electricity"];
  let bestRoute = "To-do";
  let bestScore = 0;

  for (const [route, info] of Object.entries(ROUTE_META)) {
    const hits = info.keywords.filter((kw) => lower.includes(kw));
    let score = hits.length * 32;
    if (hits.some((kw) => strongTerms.includes(kw))) score += 28;
    if (score > bestScore) {
      bestScore = score;
      bestRoute = route;
    }
  }

  if (bestScore === 0) return { route: "To-do", confidence: 42 };
  if (bestScore < 50) return { route: bestRoute, confidence: 55 };
  return { route: bestRoute, confidence: Math.min(96, 62 + Math.round(bestScore / 3)) };
}

function syncRouteUI(isAuto = false) {
  const meta = ROUTE_META[state.selectedRoute] || ROUTE_META["Uang"];
  const predChip = document.getElementById("pred-chip");
  const unsure = isAuto && state.routeConfidence < 60;
  predChip.className = unsure ? "chip-dashed chip-unsure" : `chip-dashed ${meta.chipClass}`;
  predChip.textContent = unsure
    ? `Yakin? \u00b7 ${state.selectedRoute} (${state.routeConfidence}%)`
    : isAuto
      ? `${state.selectedRoute} \u00b7 ${state.routeConfidence}% yakin`
      : `${state.selectedRoute} \u00b7 dipilih`;

  document.querySelectorAll(".route-chip").forEach((chip) => {
    chip.classList.toggle("is-selected", chip.dataset.route === state.selectedRoute);
  });
  document.getElementById("send-cmd-label").textContent = `Kirim ke ${state.selectedRoute}`;
}

function openCmdSheet() {
  document.getElementById("sheet-backdrop").hidden = false;
  document.getElementById("cmd-sheet").hidden = false;
  requestAnimationFrame(() => {
    document.getElementById("sheet-backdrop").classList.add("is-open");
    document.getElementById("cmd-sheet").classList.add("is-open");
    document.getElementById("cmd-input").focus();
  });
}

function closeCmdSheet() {
  document.getElementById("sheet-backdrop").classList.remove("is-open");
  document.getElementById("cmd-sheet").classList.remove("is-open");
  setTimeout(() => {
    document.getElementById("sheet-backdrop").hidden = true;
    document.getElementById("cmd-sheet").hidden = true;
  }, 240);
}

function spawnBurst(anchorEl, colorVar) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const rect = anchorEl.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const vectors = [
    [-34, -26],
    [32, -28],
    [-42, 6],
    [40, 10],
    [0, -38]
  ];
  vectors.forEach(([tx, ty]) => {
    const dot = document.createElement("span");
    dot.className = "burst-dot";
    dot.style.left = `${cx}px`;
    dot.style.top = `${cy}px`;
    dot.style.background = colorVar;
    dot.style.setProperty("--tx", `${tx}px`);
    dot.style.setProperty("--ty", `${ty}px`);
    document.body.appendChild(dot);
    setTimeout(() => dot.remove(), 560);
  });
}

function submitCommand() {
  const input = document.getElementById("cmd-input");
  const raw = input.value.trim();
  if (!raw) {
    showToast("Tulis perintah dulu ya!");
    input.focus();
    return;
  }

  const route = state.selectedRoute;
  const d = state.data;
  if (d.live) {
    // Belum ada pintu kirim ke backend (Tahap 5). Jangan pura-pura terkirim: teks dipertahankan supaya bisa disalin.
    showToast("Belum bisa mengirim dari sini. Catat lewat LINE atau aplikasinya dulu.");
    return;
  }
  if (route === "To-do") {
    d.today.todos.unshift({ title: raw, done: false, due: "Baru ditambah" });
  } else if (route === "Tugas") {
    d.tugas.unshift({
      id: `TGS-${405 + d.tugas.length}`,
      title: raw,
      course: "Basic Electricity",
      deadline: "2026-12-08T23:59:00+08:00",
      status: "queued",
      qc: "Belum",
      progress: 5
    });
  } else if (route === "Video") {
    d.lentera.queue.unshift({ title: raw, stage: "Riset topik", progress: 12 });
  } else if (route === "Uang") {
    const m = raw.match(/\d+/);
    const amt = m ? parseInt(m[0], 10) : 50;
    if (/\brp\b|rupiah/i.test(raw)) {
      d.keuangan.spent_today_idr = Number(d.keuangan.spent_today_idr || 0) + amt;
    } else {
      d.keuangan.spent_today_twd = Number(d.keuangan.spent_today_twd || 0) + amt;
    }
  } else if (route === "Jadwal") {
    d.jadwal.push({ start: "20:00", end: "21:00", title: raw, source: "Perintah" });
  }

  const btn = document.getElementById("btn-send-cmd");
  btn.classList.remove("btn-send-pop");
  void btn.offsetWidth;
  btn.classList.add("btn-send-pop");
  spawnBurst(btn, (ROUTE_META[route] || ROUTE_META["Uang"]).burstColor);

  input.value = "";
  state.routeLockedByUser = false;
  renderAll();
  showToast(`Terkirim ke ${route}!`);
  setTimeout(closeCmdSheet, 320);
}

/* ========================================================================
   Scroll-Hide Floating Bar & Collapsing Command Observer
   ======================================================================== */
let cmdObserver = null;
function observeTopCmd() {
  if (cmdObserver) cmdObserver.disconnect();
  const fab = document.getElementById("collapsed-cmd-fab");
  const topCmd = document.getElementById("top-cmd-bar");
  if (!topCmd || state.activeView !== "beranda") {
    fab.classList.remove("is-visible");
    return;
  }
  cmdObserver = new IntersectionObserver(
    (entries) => {
      const visible = entries[0]?.isIntersecting ?? true;
      fab.classList.toggle("is-visible", !visible);
    },
    { threshold: 0.05 }
  );
  cmdObserver.observe(topCmd);
}

let lastScrollY = 0;
let stopScrollTimer = null;
window.addEventListener(
  "scroll",
  () => {
    const barWrap = document.getElementById("float-bar-wrap");
    if (!barWrap || window.innerWidth >= 1024 || !state.unlocked) return;
    const y = window.scrollY;
    if (y > lastScrollY && y > 90) {
      barWrap.classList.add("is-hidden");
    } else {
      barWrap.classList.remove("is-hidden");
    }
    lastScrollY = y;
    clearTimeout(stopScrollTimer);
    stopScrollTimer = setTimeout(() => barWrap.classList.remove("is-hidden"), 900);
  },
  { passive: true }
);

/* ========================================================================
   Event Delegation & Bootstrap
   ======================================================================== */
document.addEventListener("click", (e) => {
  const goEl = e.target.closest("[data-go]");
  if (goEl) {
    navigateTo(goEl.dataset.go);
    return;
  }

  const navEl = e.target.closest(".fb-item[data-nav]");
  if (navEl) {
    navigateTo(navEl.dataset.nav);
    return;
  }

  const todoBtn = e.target.closest(".todo-btn[data-todo-idx]");
  if (todoBtn) {
    const idx = Number(todoBtn.dataset.todoIdx);
    state.data.today.todos[idx].done = !state.data.today.todos[idx].done;
    renderBeranda();
    return;
  }

  if (e.target.closest("#btn-toggle-balance") || e.target.closest("#btn-toggle-balance-mod")) {
    if (state.balanceVisible) { state.balanceVisible = false; renderAll(); }
    else mintaBukaSaldo();
    return;
  }

  if (
    e.target.closest("#top-cmd-input-btn") ||
    e.target.closest("#top-cmd-open-btn") ||
    e.target.closest("#fb-cmd-btn") ||
    e.target.closest("#collapsed-cmd-fab")
  ) {
    openCmdSheet();
    return;
  }

  const resolveBtn = e.target.closest("[data-resolve-inbox]");
  if (resolveBtn) {
    const idx = Number(resolveBtn.dataset.resolveInbox);
    const removed = state.data.inbox.splice(idx, 1)[0];
    renderAll();
    showToast(`Beres: ${removed?.action || "item diselesaikan"}`);
    return;
  }

  const themeBtn = e.target.closest("[data-set-theme]");
  if (themeBtn) {
    applyTheme(themeBtn.dataset.setTheme);
    renderPengaturan();
    updateNavHighlight();
    return;
  }

  if (e.target.closest("#toggle-ujian")) {
    state.modeUjian = !state.modeUjian;
    renderAll();
    showToast(state.modeUjian ? "Mode ujian aktif — fokus kuliah!" : "Mode ujian dimatikan");
    return;
  }

  if (e.target.closest("#toggle-bio")) {
    toggleBiometric();
    return;
  }

  if (e.target.closest("#btn-change-pin")) {
    startChangePin();
    return;
  }

  const showTok = e.target.closest(".btn-show-tok");
  if (showTok) {
    const inp = document.getElementById(showTok.dataset.tok);
    const show = inp.type === "password";
    inp.type = show ? "text" : "password";
    showTok.textContent = show ? "Tutup" : "Lihat";
    return;
  }

  if (e.target.closest("#btn-save-conn")) {
    saveConnections();
    return;
  }

  if (e.target.closest("#btn-test-conn")) {
    testConnections(e.target.closest("#btn-test-conn"));
    return;
  }

  if (e.target.closest("#btn-import-conn")) {
    const n = Sec.importFromApps();
    renderPengaturan();
    showToast(n ? `${n} koneksi diambil dari aplikasi lain` : "Tidak ada koneksi baru yang bisa diambil");
    return;
  }

  if (e.target.closest("#btn-quick-lock") || e.target.closest("#btn-lock-now")) {
    setUnlocked(false);
    return;
  }
});

async function toggleBiometric() {
  try {
    if (Sec.hasBio()) {
      await Sec.bioVerify();            // mematikan juga butuh verifikasi
      Sec.bioRemove();
      showToast("Kunci biometrik dimatikan. PIN tetap aktif.");
    } else {
      if (!(await Sec.bioAvailable())) {
        showToast("Perangkat ini belum punya sidik jari / Windows Hello yang aktif");
        return;
      }
      await Sec.bioRegister();
      showToast("Kunci biometrik aktif");
    }
  } catch (err) {
    showToast("Dibatalkan atau gagal");
  }
  renderPengaturan();
}

// Tes memakai isi kolom yang sedang tampil (belum perlu disimpan), lewat aksi=status (murah, tidak mengubah apa pun).
async function testConnections(btn) {
  const msg = document.getElementById("conn-msg");
  const conn = {};
  for (const f of CONN_FIELDS) {
    conn[f.id] = { url: document.getElementById(`url-${f.id}`).value.trim(), token: document.getElementById(`tok-${f.id}`).value.trim() };
    if (conn[f.id].url && !Sec.validUrl(conn[f.id].url)) {
      msg.textContent = `URL ${f.name} harus berbentuk https://script.google.com/macros/s/…/exec`;
      return;
    }
  }
  btn.disabled = true;
  msg.textContent = "Menguji…";
  try {
    const baris = await Promise.all(CONN_FIELDS.map(async (f) => {
      const t0 = performance.now();
      const r = await HubApi.callBackend((u, o) => fetch(u, o), f.id, conn, "status");
      const dtk = ((performance.now() - t0) / 1000).toFixed(1).replace(".", ",");
      if (!r.ok) return `${f.name}: ✗ ${HubMap.pesanKode(r.kode, r.pesan)}`;
      const st = r.data || {};
      const extra = st.error ? `ada masalah (${st.error})` : "lancar";
      const w = st.worker ? (st.worker.online ? ", laptop online" : ", laptop offline") : "";
      return `${f.name}: ✓ ${extra}${w} · ${dtk} dtk`;
    }));
    msg.innerText = baris.join("\n");
    msg.style.whiteSpace = "pre-line";
  } finally {
    btn.disabled = false;
  }
}

function saveConnections() {
  const conn = Sec.getConn();
  const msg = document.getElementById("conn-msg");
  for (const f of CONN_FIELDS) {
    const url = document.getElementById(`url-${f.id}`).value.trim();
    const token = document.getElementById(`tok-${f.id}`).value.trim();
    if (url && !Sec.validUrl(url)) {
      msg.textContent = `URL ${f.name} harus berbentuk https://script.google.com/macros/s/…/exec`;
      document.getElementById(`url-${f.id}`).focus();
      return;
    }
    conn[f.id] = { url, token };
  }
  Sec.saveConn(conn);
  msg.textContent = "";
  showToast("Koneksi tersimpan di perangkat ini");
}

document.getElementById("btn-unlock").addEventListener("click", async () => {
  try {
    await Sec.bioVerify();
    setUnlocked(true);
  } catch (err) {
    showToast("Biometrik dibatalkan atau gagal — pakai PIN");
    setLockMode("pin");
  }
});

document.getElementById("btn-cancel-change").addEventListener("click", () => {
  if (state.gate) { batalBukaSaldo(); return; }
  state.changingPin = false;
  state.lockStep = "pin";
  setUnlocked(true);
  navigateTo("pengaturan");
});

{ const b = document.getElementById("btn-lock-back"); if (b) b.addEventListener("click", () => document.getElementById("btn-cancel-change").click()); }
document.getElementById("btn-use-pin").addEventListener("click", () => { state.lockStep = "pin"; setLockMode("pin"); });
document.getElementById("btn-use-bio").addEventListener("click", () => setLockMode("bio"));
document.getElementById("pin-pad").addEventListener("click", (e) => {
  const key = e.target.closest(".pin-key[data-pin]");
  if (key) handlePinInput(key.dataset.pin);
});

document.getElementById("btn-close-sheet").addEventListener("click", closeCmdSheet);
document.getElementById("sheet-backdrop").addEventListener("click", closeCmdSheet);

document.getElementById("cmd-input").addEventListener("input", (e) => {
  if (!state.routeLockedByUser) {
    const pred = predictRoute(e.target.value);
    state.selectedRoute = pred.route;
    state.routeConfidence = pred.confidence;
    syncRouteUI(true);
  }
});

document.getElementById("route-scroll").addEventListener("click", (e) => {
  const chip = e.target.closest(".route-chip[data-route]");
  if (!chip) return;
  state.selectedRoute = chip.dataset.route;
  state.routeConfidence = 100;
  state.routeLockedByUser = true;
  syncRouteUI(false);
});

document.querySelectorAll(".example-fill").forEach((btn) => {
  btn.addEventListener("click", () => {
    const input = document.getElementById("cmd-input");
    input.value = btn.dataset.text;
    state.routeLockedByUser = false;
    const pred = predictRoute(input.value);
    state.selectedRoute = pred.route;
    state.routeConfidence = pred.confidence;
    syncRouteUI(true);
    input.focus();
  });
});

document.getElementById("btn-reset-cmd").addEventListener("click", () => {
  document.getElementById("cmd-input").value = "";
  state.routeLockedByUser = false;
  state.selectedRoute = "Uang";
  state.routeConfidence = 92;
  syncRouteUI(true);
});

document.getElementById("btn-send-cmd").addEventListener("click", submitCommand);

window.addEventListener("resize", updateNavHighlight);
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !document.getElementById("cmd-sheet").hidden) {
    closeCmdSheet();
    return;
  }
  if (!state.unlocked && state.lockMode === "pin") {
    if (/^\d$/.test(e.key)) handlePinInput(e.key);
    else if (e.key === "Backspace") handlePinInput("back");
  }
});

function isDevParam(params, key) {
  const dev = location.protocol === "file:" || ["localhost", "127.0.0.1"].includes(location.hostname);
  return dev && params.get(key) === "1";
}

async function init() {
  const params = new URLSearchParams(window.location.search);
  const savedTheme = params.get("theme") || localStorage.getItem("mercusuar_theme") || "light";
  applyTheme(savedTheme);

  // Tampilkan isi terakhir yang tersimpan seketika (kalau ada), lalu segarkan dari backend di latar belakang.
  const conn = Sec.getConn();
  const instan = Object.values(conn).some((c) => c.url && c.token) ? HubApi.cacheInstan(localStorage, conn) : null;
  if (instan) {
    state.data = HubMap.mapRingkasan(instan, new Date());
    state.data.live = true;
    state.data.memperbarui = true;
    const r = document.querySelector(".demo-ribbon"); if (r) r.remove();
  }
  state.ready = loadData().then((d) => {
    const sudahTampil = !!state.data;
    state.data = d;
    if (d.live) { const r = document.querySelector(".demo-ribbon"); if (r) r.remove(); }
    if (sudahTampil && state.unlocked) { renderAll(); document.getElementById("nav-inbox-badge").hidden = d.inbox.length === 0; }
    return d;
  });
  state.ready.catch(() => {});   // galatnya ditangani saat dibutuhkan
  if (isDevParam(params, "revealed")) state.balanceVisible = true;
  if (isDevParam(params, "ujian")) state.modeUjian = true;

  // Aplikasi langsung terbuka (tanpa kunci). Parameter layar hanya untuk uji lokal.
  const isDev = location.protocol === "file:" || ["localhost", "127.0.0.1"].includes(location.hostname);
  const targetScreen = isDev ? params.get("screen") : null;
  await setUnlocked(true);                       // menunggu data (layar "Memuat…") lalu menampilkan app
  if (targetScreen && targetScreen !== "lock") navigateTo(targetScreen);
  else if (targetScreen === "lock") mintaBukaSaldo();

  if (isDev && params.get("sheet") === "perintah") {
    const input = document.getElementById("cmd-input");
    const sample = params.get("cmd") || "Beli kopi susu & bento makan siang NT$ 135";
    input.value = sample;
    const pred = predictRoute(input.value);
    state.selectedRoute = pred.route;
    state.routeConfidence = pred.confidence;
    syncRouteUI(true);
    openCmdSheet();
  }
}

init();
