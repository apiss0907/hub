/**
 * Router.gs — pintu tunggal perintah teks (KONTRAK_API.md bagian 4).
 * Dua jalan masuk: (1) kotak perintah hub {v,aksi:"perintah"|"status",token,...}  (2) webhook LINE {events:[...]}.
 * Meneruskan teks ke backend tujuan lewat aksi=line. Tidak menyimpan data pribadi; hanya cache dedupe 6 jam.
 *
 * Script Properties (rahasia, JANGAN di-commit):
 *   ROUTER_TOKEN   token untuk hub (>=20 karakter)
 *   LINE_TOKEN     channel access token (balasan LINE)
 *   OWNER_USER_ID  userId LINE pemilik (diisi lewat pesan "daftar <ROUTER_TOKEN>" dari LINE)
 *   T_<TUJUAN>_URL / T_<TUJUAN>_TOKEN   untuk TUJUAN = UANG, JADWAL, TODO, TUGAS, VIDEO
 */

var R_V = 1;
var R_SISTEM = 'router';
var R_VERSI = '1.0';
var R_TUJUAN = ['uang', 'jadwal', 'todo', 'tugas', 'video'];
var R_NAMA = { uang: 'Uang', jadwal: 'Jadwal', todo: 'To-do', tugas: 'Tugas', video: 'Video' };
var R_MAX_TEKS = 1000;
var R_YAKIN_MIN = 60;      // di bawah ini: tanya dulu, jangan catat apa pun
var R_MARGIN_MIN = 15;     // selisih skor minimal dengan peringkat 2
var R_CACHE_DETIK = 6 * 3600;

function rIso_(ms) { return new Date(ms + 8 * 3600000).toISOString().slice(0, 19) + '+08:00'; }
function rOut_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function rOk_(data) { return rOut_({ ok: true, v: R_V, sistem: R_SISTEM, waktu: rIso_(Date.now()), data: data }); }
function rErr_(kode, pesan) { return rOut_({ ok: false, v: R_V, sistem: R_SISTEM, error: { kode: kode, pesan: pesan } }); }
function rProp_(k) { return PropertiesService.getScriptProperties().getProperty(k); }

function doGet() { return ContentService.createTextOutput('Router Mercusuar aktif').setMimeType(ContentService.MimeType.TEXT); }

function doPost(e) {
  var body;
  try { body = JSON.parse((e.postData && e.postData.contents) || '{}'); } catch (err) { return rErr_('input_salah', 'Badan bukan JSON'); }
  if (body && body.events) { lineWebhook_(body); return rOut_({ ok: true }); }   // LINE selalu dapat 200 cepat
  return routerHub_(body || {});
}

// ---------------------------------------------------------------- dari hub
function routerHub_(req) {
  var token = rProp_('ROUTER_TOKEN');
  if (!token || token.length < 20 || String(req.token || '') !== token) {
    Utilities.sleep(1500);
    return rErr_('unauthorized', 'Token salah');
  }
  try {
    if (req.aksi === 'status') return rOk_(rStatus_());
    if (req.aksi === 'perintah') {
      var teks = typeof req.teks === 'string' ? req.teks.trim() : '';
      var pesanId = typeof req.pesanId === 'string' ? req.pesanId : '';
      if (!teks || teks.length > R_MAX_TEKS) return rErr_('input_salah', 'teks kosong atau lebih dari ' + R_MAX_TEKS + ' karakter');
      if (!pesanId || pesanId.length > 100) return rErr_('input_salah', 'pesanId wajib (maks 100 karakter)');
      if (req.tujuan && R_TUJUAN.indexOf(req.tujuan) < 0) return rErr_('input_salah', 'tujuan tidak dikenal');
      return rOk_(perintah_(teks, pesanId, req.tujuan || null));
    }
    return rErr_('aksi_tidak_dikenal', 'Aksi "' + String(req.aksi).slice(0, 40) + '" tidak dikenal');
  } catch (err) {
    return rErr_('internal', String(err.message || err).slice(0, 300));
  }
}

function rStatus_() {
  var tersambung = {}, kurang = [];
  R_TUJUAN.forEach(function (t) {
    var ok = !!(rProp_('T_' + t.toUpperCase() + '_URL') && rProp_('T_' + t.toUpperCase() + '_TOKEN'));
    tersambung[t] = ok;
    if (!ok) kurang.push(t);
  });
  return { versi: R_VERSI, terakhirJalan: rIso_(Date.now()), error: kurang.length ? 'belum tersambung: ' + kurang.join(', ') : null,
           worker: null, kuota: [], tujuan: tersambung, pemilikLine: !!rProp_('OWNER_USER_ID') };
}

// ---------------------------------------------------------------- inti: perintah teks
function perintah_(teks, pesanId, tujuanEksplisit) {
  var cache = CacheService.getScriptCache();
  var kunci = 'p:' + pesanId;
  var lama = cache.get(kunci);
  if (lama) { var o = JSON.parse(lama); o.duplikat = true; return o; }

  var tujuan = tujuanEksplisit, isi = teks, pilihan = [];
  if (!tujuan) {
    var t = tebak_(teks);
    if (t.tujuan && t.yakin >= R_YAKIN_MIN) { tujuan = t.tujuan; isi = t.teks; }
    else {
      // Ragu: tanya dulu. Tidak ada yang dikirim/dicatat, dan tidak disimpan di cache (pesanId yang sama boleh dikirim lagi dengan tujuan).
      return { tujuan: null, balasan: 'Maksudnya ke mana?', dipahami: true, duplikat: false,
               pilihan: t.pilihan.map(function (x) { return { label: R_NAMA[x], tujuan: x }; }) };
    }
  } else {
    isi = buangAwalan_(teks, tujuan);
  }

  var hasil = kirim_(tujuan, isi, pesanId);
  var out = { tujuan: tujuan, balasan: hasil.balasan, dipahami: hasil.dipahami, duplikat: !!hasil.duplikat, pilihan: [] };
  if (hasil.sukses) cache.put(kunci, JSON.stringify({ tujuan: tujuan, balasan: out.balasan, dipahami: out.dipahami, duplikat: false, pilihan: [] }), R_CACHE_DETIK);
  return out;
}

/** Panggil aksi=line di backend. Selalu mengembalikan {sukses, balasan, dipahami}; tidak melempar. */
function kirim_(tujuan, teks, pesanId) {
  var P = tujuan.toUpperCase();
  var url = rProp_('T_' + P + '_URL'), token = rProp_('T_' + P + '_TOKEN');
  var nama = R_NAMA[tujuan];
  if (!url || !token) return { sukses: false, dipahami: false, balasan: nama + ' belum disambungkan ke Router.' };
  var resp;
  try {
    resp = UrlFetchApp.fetch(url, { method: 'post', muteHttpExceptions: true, followRedirects: true,
      payload: JSON.stringify({ v: 1, aksi: 'line', token: token, teks: teks, pesanId: pesanId, waktu: rIso_(Date.now()) }) });
  } catch (err) { return { sukses: false, dipahami: false, balasan: nama + ' tidak bisa dihubungi. Coba lagi sebentar.' }; }
  var j;
  try { j = JSON.parse(resp.getContentText()); } catch (err) { return { sukses: false, dipahami: false, balasan: nama + ' membalas dengan format yang tidak dikenal.' }; }
  if (!j || j.v === undefined) return { sukses: false, dipahami: false, balasan: nama + ' belum memakai versi API baru.' };
  if (j.ok === false) {
    var kode = j.error && j.error.kode;
    return { sukses: false, dipahami: false, balasan: kode === 'unauthorized' ? 'Token ' + nama + ' di Router salah.' : nama + ' menolak: ' + String((j.error && j.error.pesan) || kode || 'galat').slice(0, 120) };
  }
  var d = j.data || {};
  return { sukses: true, dipahami: d.dipahami !== false, duplikat: !!d.duplikat, balasan: String(d.balasan || 'Selesai.').slice(0, 1500) };
}

// ---------------------------------------------------------------- menentukan tujuan
var R_AWALAN = { uang: ['uang', 'duit'], jadwal: ['jadwal'], todo: ['todo', 'to-do'], tugas: ['tugas'], video: ['video'] };

function awalan_(teks) {
  var m = teks.trim().match(/^([a-z\-]+)[\s:]+([\s\S]+)$/i);
  if (!m) return null;
  var kata = m[1].toLowerCase();
  for (var t in R_AWALAN) if (R_AWALAN[t].indexOf(kata) >= 0) return { tujuan: t, teks: m[2].trim() };
  return null;
}
function buangAwalan_(teks, tujuan) {
  var a = awalan_(teks);
  return a && a.tujuan === tujuan ? a.teks : teks;
}

/** @return {tujuan, yakin(0-100), teks, pilihan:[tujuan...]}  Kalau ragu, `pilihan` = 3 kandidat terbaik. */
function tebak_(teks) {
  var a = awalan_(teks);
  if (a) return { tujuan: a.tujuan, yakin: 100, teks: a.teks, pilihan: [a.tujuan] };
  var s = teks.toLowerCase();
  var skor = { uang: 0, jadwal: 0, todo: 30, tugas: 0, video: 0 };
  if (/(\d{3,}|\d+\s*(rb|ribu|k|juta|jt))\s*$/.test(s)) skor.uang += 60;
  if (/\b(rp|nt\$|twd|idr|ntd)\b|nt\$/.test(s)) skor.uang += 30;
  if (/\b(makan|jajan|bayar|gaji|transfer|topup|top up|kopi|bensin|belanja)\b/.test(s)) skor.uang += 20;
  if (/\b(besok|lusa|hari ini|senin|selasa|rabu|kamis|jumat|sabtu|minggu|pukul)\b|\bjam\s*\d|\b\d{1,2}[:.]\d{2}\b/.test(s)) skor.jadwal += 60;
  if (/\b(rapat|meeting|kuliah|kelas|janji|ujian)\b/.test(s)) skor.jadwal += 20;
  if (/\b(deadline|tugas|hw\d*|lab\s*\d+|quiz|essay|laporan|assignment|presentasi|reading response)\b/.test(s)) skor.tugas += 60;
  if (/\b(electricity|c\+\+|program design|mandarin|english|calculus|computer science|op-amp)\b/.test(s)) skor.tugas += 30;
  if (/\b(video|rajar|lentera|konten|youtube|tiktok|fakta)\b/.test(s)) skor.video += 70;
  if (/\b(todo|to-do|ingatkan|jangan lupa|bawa|beli|push|kirim)\b/.test(s)) skor.todo += 35;
  var urut = R_TUJUAN.slice().sort(function (x, y) { return skor[y] - skor[x]; });
  var atas = skor[urut[0]], kedua = skor[urut[1]];
  var yakin = Math.min(100, atas) - (atas - kedua < R_MARGIN_MIN ? 40 : 0);
  return { tujuan: urut[0], yakin: yakin, teks: teks, pilihan: urut.slice(0, 3) };
}

// ---------------------------------------------------------------- LINE
function lineWebhook_(body) {
  var cache = CacheService.getScriptCache();
  (body.events || []).forEach(function (ev) {
    try {
      if (ev.type !== 'message' || !ev.message || ev.message.type !== 'text' || !ev.source) return;
      var uid = ev.source.userId, teks = String(ev.message.text || '').trim();
      var pemilik = rProp_('OWNER_USER_ID');
      if (!pemilik) {   // pendaftaran satu kali: kirim "daftar <ROUTER_TOKEN>" dari akun LINE sendiri
        var tk = rProp_('ROUTER_TOKEN');
        if (tk && teks === 'daftar ' + tk) { PropertiesService.getScriptProperties().setProperty('OWNER_USER_ID', uid); lineBalas_(ev.replyToken, 'Terdaftar. Router hanya melayani akun ini.', []); }
        return;
      }
      if (uid !== pemilik) return;                       // orang lain: diabaikan tanpa balasan
      var id = ev.webhookEventId || ev.message.id;
      if (!id || !teks || teks.length > R_MAX_TEKS) return;
      if (cache.get('l:' + id)) return;                  // LINE mengirim ulang: abaikan
      cache.put('l:' + id, '1', R_CACHE_DETIK);
      var r = perintah_(teks, 'line-' + id, null);
      var qr = (r.pilihan || []).map(function (p) { return { label: p.label, teks: p.tujuan + ' ' + teks }; });
      lineBalas_(ev.replyToken, r.balasan, qr);
    } catch (err) { console.error('line: ' + String(err.message || err).slice(0, 200)); }
  });
}

function lineBalas_(replyToken, teks, pilihan) {
  var tk = rProp_('LINE_TOKEN');
  if (!tk || !replyToken) return;
  var pesan = { type: 'text', text: String(teks).slice(0, 4900) };
  if (pilihan && pilihan.length) {
    pesan.quickReply = { items: pilihan.slice(0, 13).map(function (p) {
      return { type: 'action', action: { type: 'message', label: String(p.label).slice(0, 20), text: String(p.teks).slice(0, 300) } };
    }) };
  }
  try {
    UrlFetchApp.fetch('https://api.line.me/v2/bot/message/reply', { method: 'post', muteHttpExceptions: true,
      headers: { Authorization: 'Bearer ' + tk }, contentType: 'application/json',
      payload: JSON.stringify({ replyToken: replyToken, messages: [pesan] }) });
  } catch (err) { console.error('balas LINE gagal'); }
}
