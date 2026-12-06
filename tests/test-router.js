// Uji Router.gs dengan simulasi Apps Script (properti, cache, UrlFetchApp). Jalankan: node tests/test-router.js
const fs = require('fs'), vm = require('vm'), assert = require('assert'), path = require('path');
const kode = fs.readFileSync(path.join(__dirname, '..', 'router', 'Router.gs'), 'utf8');
const T = 'tokenrouter1234567890abc';

function lingkungan(opts = {}) {
  const props = Object.assign({ ROUTER_TOKEN: T, LINE_TOKEN: 'line-tok', OWNER_USER_ID: 'Upemilik' }, opts.props || {});
  ['UANG', 'JADWAL', 'TODO', 'TUGAS', 'VIDEO'].forEach((t) => { if (!(opts.tanpa || []).includes(t)) { props['T_' + t + '_URL'] = 'https://be/' + t; props['T_' + t + '_TOKEN'] = 'tok-' + t; } });
  const cache = {}, panggilan = [], balasanLine = [], slept = [];
  const backend = opts.backend || ((t, req) => ({ ok: true, v: 1, sistem: 'x', data: { balasan: 'Oke ' + t + ': ' + req.teks, dipahami: true, duplikat: false, pilihan: [] } }));
  const ctx = {
    console: { log() {}, error() {} }, JSON, Date, Math, String, Object, Array, isNaN, RegExp,
    PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => (k in props ? props[k] : null), setProperty: (k, v) => { props[k] = v; } }) },
    CacheService: { getScriptCache: () => ({ get: (k) => (k in cache ? cache[k] : null), put: (k, v) => { cache[k] = v; } }) },
    ContentService: { MimeType: { JSON: 'json', TEXT: 'text' }, createTextOutput: (s) => ({ getContent: () => s, setMimeType() { return this; } }) },
    Utilities: { sleep: (ms) => slept.push(ms) },
    UrlFetchApp: { fetch: (url, o) => {
      if (url.startsWith('https://api.line.me')) { balasanLine.push({ url, o, body: JSON.parse(o.payload) }); return { getContentText: () => '{}' }; }
      const t = url.split('/').pop(); const req = JSON.parse(o.payload); panggilan.push({ t, req });
      const r = typeof backend === 'function' ? backend(t, req, o) : backend;
      if (r instanceof Error) throw r;
      return { getContentText: () => (typeof r === 'string' ? r : JSON.stringify(r)) };
    } },
  };
  vm.createContext(ctx); vm.runInContext(kode, ctx);
  const post = (o) => JSON.parse(ctx.doPost({ postData: { contents: JSON.stringify(o) } }).getContent());
  const perintah = (teks, pesanId, tujuan) => post({ v: 1, aksi: 'perintah', token: T, teks, pesanId: pesanId || 'p' + Math.random(), tujuan });
  return { post, perintah, panggilan, balasanLine, slept, props, cache };
}
let p = 0, f = 0; const tes = (n, fn) => { try { fn(); console.log('  ✔ ' + n); p++; } catch (e) { console.log('  ✘ ' + n + '\n    ' + e.message); f++; } };
console.log('■ Router');

tes('token salah → unauthorized (ditahan), status & aksi asing', () => {
  const e = lingkungan();
  assert.deepStrictEqual([e.post({ aksi: 'status', token: 'x' }).error.kode, e.slept.includes(1500)], ['unauthorized', true]);
  assert.strictEqual(e.post({ aksi: 'xyz', token: T }).error.kode, 'aksi_tidak_dikenal');
  const s = e.post({ v: 1, aksi: 'status', token: T }).data;
  assert.deepStrictEqual([s.error, s.pemilikLine, s.tujuan.uang], [null, true, true]);
  assert.match(lingkungan({ tanpa: ['TODO'] }).post({ aksi: 'status', token: T }).data.error, /todo/);
});
tes('awalan kata → tujuan eksplisit, awalan dibuang dari teks', () => {
  const e = lingkungan(); const r = e.perintah('uang makan siang 120').data;
  assert.deepStrictEqual([r.tujuan, r.balasan, e.panggilan[0].t, e.panggilan[0].req.teks], ['uang', 'Oke UANG: makan siang 120', 'UANG', 'makan siang 120']);
  assert.deepStrictEqual([e.panggilan[0].req.v, e.panggilan[0].req.aksi, e.panggilan[0].req.token], [1, 'line', 'tok-UANG']);
});
tes('tebakan yakin tanpa awalan', () => {
  const kasus = [['makan siang 120', 'UANG'], ['besok jam 3 rapat', 'JADWAL'], ['HW5 electricity deadline jumat', 'TUGAS'], ['video kenapa langit biru', 'VIDEO'], ['beli kabel', 'TODO'], ['bayar kos NT$ 8000', 'UANG']];
  kasus.forEach(([teks, harap]) => { const e = lingkungan(); const r = e.perintah(teks).data; assert.strictEqual(e.panggilan[0] && e.panggilan[0].t, harap, teks + ' → ' + JSON.stringify(r)); });
});
tes('ragu → tanya dulu, TIDAK ada panggilan ke backend, pilihan 3 kandidat', () => {
  const e = lingkungan(); const r = e.perintah('halo apa kabar').data;
  assert.deepStrictEqual([r.tujuan, r.dipahami, e.panggilan.length, r.pilihan.length], [null, true, 0, 3]);
  assert.ok(r.pilihan.every((x) => x.label && x.tujuan));
});
tes('ragu lalu pilih tujuan dengan pesanId yang sama → terkirim sekali', () => {
  const e = lingkungan(); const a = e.perintah('halo apa kabar', 'id-1').data; assert.strictEqual(e.panggilan.length, 0);
  const b = e.perintah('halo apa kabar', 'id-1', 'todo').data; assert.deepStrictEqual([b.tujuan, e.panggilan.length], ['todo', 1]);
});
tes('dedupe: pesanId sama dua kali → backend dipanggil sekali, balasan sama, duplikat:true', () => {
  const e = lingkungan(); const a = e.perintah('uang kopi 80', 'sama').data, b = e.perintah('uang kopi 80', 'sama').data;
  assert.deepStrictEqual([e.panggilan.length, a.duplikat, b.duplikat, a.balasan === b.balasan], [1, false, true, true]);
});
tes('backend gagal → balasan ramah, tidak di-cache (boleh coba lagi), tidak melempar', () => {
  [new Error('timeout'), 'bukan json', { error: 'unauthorized' }, { ok: false, v: 1, error: { kode: 'unauthorized', pesan: 'x' } }].forEach((rusak) => {
    let panggil = 0; const e = lingkungan({ backend: () => { panggil++; return rusak; } });
    const r = e.perintah('uang kopi 80', 'gagal').data; assert.strictEqual(r.dipahami, false); assert.ok(r.balasan.length > 5);
    e.perintah('uang kopi 80', 'gagal'); assert.strictEqual(panggil, 2);
  });
  const e = lingkungan({ tanpa: ['UANG'] }); assert.match(e.perintah('uang kopi 80').data.balasan, /belum disambungkan/);
});
tes('validasi input', () => {
  const e = lingkungan();
  assert.strictEqual(e.perintah('   ', 'a').error.kode, 'input_salah');
  assert.strictEqual(e.perintah('x'.repeat(1001), 'a').error.kode, 'input_salah');
  assert.strictEqual(e.post({ aksi: 'perintah', token: T, teks: 'uang 5', pesanId: '' }).error.kode, 'input_salah');
  assert.strictEqual(e.perintah('uang 500', 'a', 'sembarang').error.kode, 'input_salah');
  assert.strictEqual(e.panggilan.length, 0);
});
tes('teks aneh diteruskan apa adanya sebagai data (bukan dieksekusi)', () => {
  const e = lingkungan(); e.perintah('todo <img src=x onerror=alert(1)> "\'', 'x'); assert.match(e.panggilan[0].req.teks, /<img/);
});
const ev = (uid, teks, id, extra) => Object.assign({ type: 'message', replyToken: 'rt-' + id, webhookEventId: id, source: { userId: uid }, message: { type: 'text', id: 'm' + id, text: teks } }, extra);
tes('LINE: bukan pemilik diabaikan total (tanpa backend, tanpa balasan)', () => {
  const e = lingkungan(); e.post({ events: [ev('Uorang', 'uang kopi 80', 'e1')] });
  assert.deepStrictEqual([e.panggilan.length, e.balasanLine.length], [0, 0]);
});
tes('LINE: pemilik → dibalas pakai replyToken; kiriman ulang diabaikan', () => {
  const e = lingkungan(); const w = { events: [ev('Upemilik', 'makan siang 120', 'e2')] };
  const r = e.post(w); assert.strictEqual(r.ok, true); e.post(w);
  assert.deepStrictEqual([e.panggilan.length, e.balasanLine.length], [1, 1]);
  assert.deepStrictEqual([e.balasanLine[0].body.replyToken, e.balasanLine[0].body.messages[0].text, e.balasanLine[0].o.headers.Authorization], ['rt-e2', 'Oke UANG: makan siang 120', 'Bearer line-tok']);
});
tes('LINE: ragu → quick reply berisi tujuan + teks asli; tidak ada yang tercatat', () => {
  const e = lingkungan(); e.post({ events: [ev('Upemilik', 'halo apa kabar', 'e3')] });
  const m = e.balasanLine[0].body.messages[0]; assert.strictEqual(e.panggilan.length, 0);
  assert.ok(m.quickReply.items.length === 3 && m.quickReply.items.every((i) => i.action.text.endsWith(' halo apa kabar')));
  // pemilik menekan pilihan → teks "todo halo apa kabar" → terkirim
  e.post({ events: [ev('Upemilik', m.quickReply.items[0].action.text, 'e4')] }); assert.strictEqual(e.panggilan.length, 1);
});
tes('LINE: pendaftaran pemilik hanya dengan "daftar <ROUTER_TOKEN>"', () => {
  const e = lingkungan({ props: { OWNER_USER_ID: null } }); delete e.props.OWNER_USER_ID;
  e.post({ events: [ev('Uasing', 'uang kopi 80', 'r1'), ev('Uasing', 'daftar salah', 'r2')] });
  assert.deepStrictEqual([e.props.OWNER_USER_ID, e.balasanLine.length, e.panggilan.length], [undefined, 0, 0]);
  e.post({ events: [ev('Usaya', 'daftar ' + T, 'r3')] });
  assert.deepStrictEqual([e.props.OWNER_USER_ID, e.balasanLine.length], ['Usaya', 1]);
  e.post({ events: [ev('Uasing', 'uang kopi 80', 'r4')] }); assert.strictEqual(e.panggilan.length, 0);
});
tes('LINE: bukan teks / event aneh / 1 event rusak tidak menghentikan yang lain', () => {
  const e = lingkungan();
  e.post({ events: [{ type: 'follow', source: { userId: 'Upemilik' } }, { type: 'message', message: { type: 'image' }, source: { userId: 'Upemilik' } }, null, ev('Upemilik', 'uang kopi 80', 'e5')] });
  assert.strictEqual(e.panggilan.length, 1);
});
tes('rahasia tidak bocor di balasan hub', () => {
  const e = lingkungan(); const teks = JSON.stringify([e.perintah('uang kopi 80').data, e.post({ aksi: 'status', token: T }), e.post({ aksi: 'status', token: 'x' })]);
  ['tok-UANG', 'line-tok', 'https://be/', T].forEach((x) => assert.ok(!teks.includes(x), 'bocor: ' + x));
});
console.log(`\n${p} passed, ${f} failed`); process.exit(f ? 1 : 0);
