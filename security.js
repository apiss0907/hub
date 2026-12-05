/* ==========================================================================
   Mercusuar — kunci & koneksi (security.js)
   - PIN 6 digit disimpan sebagai hash PBKDF2-SHA256 (bukan teks biasa)
   - Biometrik lewat WebAuthn (sidik jari HP / Windows Hello)
   - Koneksi backend (URL /exec + token) disimpan di perangkat ini saja
   Catatan: kunci ini adalah layar privasi di perangkat, bukan enkripsi.
   ========================================================================== */
const SEC_KEYS = {
  pin: "mercusuar.pin",      // {salt, hash, iter}
  bio: "mercusuar.bio",      // ID kredensial WebAuthn (base64)
  fail: "mercusuar.fail",    // {count, until}
  conn: "mercusuar.conn"     // {lentera:{url,token}, study:{...}, personal:{...}}
};

const Sec = (() => {
  const enc = new TextEncoder();
  const read = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const rnd = (n) => { const a = new Uint8Array(n); crypto.getRandomValues(a); return a; };
  const toB64 = (buf) => { const b = new Uint8Array(buf); let t = ""; for (let i = 0; i < b.length; i++) t += String.fromCharCode(b[i]); return btoa(t); };
  const fromB64 = (t) => { const r = atob(t); const a = new Uint8Array(r.length); for (let i = 0; i < r.length; i++) a[i] = r.charCodeAt(i); return a; };

  async function hashPin(pin, saltB64, iter) {
    const key = await crypto.subtle.importKey("raw", enc.encode(pin), "PBKDF2", false, ["deriveBits"]);
    const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: fromB64(saltB64), iterations: iter }, key, 256);
    return toB64(bits);
  }

  // ---------- PIN ----------
  const hasPin = () => !!(read(SEC_KEYS.pin) || {}).hash;
  async function setPin(pin) {
    const salt = toB64(rnd(16)); const iter = 210000;
    write(SEC_KEYS.pin, { salt, iter, hash: await hashPin(pin, salt, iter) });
    localStorage.removeItem(SEC_KEYS.fail);
  }
  function lockoutLeft() {
    const f = read(SEC_KEYS.fail) || {};
    return Math.max(0, Math.ceil(((f.until || 0) - Date.now()) / 1000));
  }
  // hasil: "ok" | "wrong" | "locked"
  async function checkPin(pin) {
    if (lockoutLeft() > 0) return "locked";
    const p = read(SEC_KEYS.pin); if (!p) return "wrong";
    const h = await hashPin(pin, p.salt, p.iter);
    let same = h.length === p.hash.length; for (let i = 0; i < h.length; i++) same = same && h[i] === p.hash[i];
    if (same) { localStorage.removeItem(SEC_KEYS.fail); return "ok"; }
    const f = read(SEC_KEYS.fail) || { count: 0 }; f.count += 1;
    if (f.count >= 5) f.until = Date.now() + Math.min(30000 * 2 ** (f.count - 5), 15 * 60000); // 30 dtk, 1 mnt, 2 mnt ... maks 15 mnt
    write(SEC_KEYS.fail, f);
    return lockoutLeft() > 0 ? "locked" : "wrong";
  }

  // ---------- Biometrik (WebAuthn) ----------
  const bioSupported = () => !!(window.isSecureContext && window.PublicKeyCredential && navigator.credentials);
  const hasBio = () => !!localStorage.getItem(SEC_KEYS.bio);
  async function bioAvailable() {
    if (!bioSupported()) return false;
    try { return await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable(); } catch (e) { return false; }
  }
  async function bioRegister() {
    const c = await navigator.credentials.create({ publicKey: {
      challenge: rnd(32), rp: { name: "Mercusuar" },
      user: { id: rnd(16), name: "mercusuar", displayName: "Mercusuar" },
      pubKeyCredParams: [{ type: "public-key", alg: -7 }, { type: "public-key", alg: -257 }],
      authenticatorSelection: { authenticatorAttachment: "platform", userVerification: "required", residentKey: "discouraged" },
      timeout: 60000, attestation: "none"
    } });
    localStorage.setItem(SEC_KEYS.bio, toB64(c.rawId));
  }
  async function bioVerify() {
    const id = localStorage.getItem(SEC_KEYS.bio); if (!id) throw new Error("Biometrik belum diaktifkan");
    await navigator.credentials.get({ publicKey: {
      challenge: rnd(32), timeout: 60000, userVerification: "required",
      allowCredentials: [{ type: "public-key", id: fromB64(id), transports: ["internal"] }]
    } });
  }
  const bioRemove = () => localStorage.removeItem(SEC_KEYS.bio);

  // ---------- Koneksi backend ----------
  const CONN_IDS = ["lentera", "study", "personal"];
  function getConn() {
    const c = read(SEC_KEYS.conn) || {};
    CONN_IDS.forEach((id) => { c[id] = Object.assign({ url: "", token: "" }, c[id] || {}); });
    return c;
  }
  function saveConn(c) { write(SEC_KEYS.conn, c); }
  // Ambil koneksi yang sudah pernah diisi di aplikasi lain (alamat sama: apiss0907.github.io)
  function importFromApps() {
    const c = getConn(); let found = 0;
    const take = (id, url, token) => { if (url && token && !c[id].url) { c[id] = { url, token }; found++; } };
    try { take("lentera", localStorage.getItem("kantorai.url"), localStorage.getItem("kantorai.token")); } catch (e) {}
    try { take("study", localStorage.getItem("api"), localStorage.getItem("token")); } catch (e) {}
    try { const d = JSON.parse(localStorage.getItem("dashCfg") || "null"); if (d) take("personal", d.url, d.token); } catch (e) {}
    saveConn(c);
    return found;
  }
  const validUrl = (u) => /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(String(u).trim());

  return { hasPin, setPin, checkPin, lockoutLeft, bioSupported, bioAvailable, hasBio, bioRegister, bioVerify, bioRemove,
           getConn, saveConn, importFromApps, validUrl };
})();
