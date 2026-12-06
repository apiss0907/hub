const assert = require('assert'); const { mapRingkasan, tanggalTw, relatif } = require('../hubmap.js');
const NOW = new Date('2026-12-06T04:00:00Z'); // 12:00 Taiwan
const st = (o) => Object.assign({ versi:'1', terakhirJalan:'2026-12-06T11:55:00+08:00', error:null, worker:null, kuota:[] }, o);
const ok = (data) => ({ ok:true, data, waktu:'x' });
const S = ok({ status: st({ worker:{online:true,terakhir:'2026-12-06T11:58:00+08:00'}, kuota:[{nama:'gemini',terpakai:41,batas:null}] }),
  tugas:[{id:'a1',judul:'HW4 <b>Filter</b>',mapel:'Basic Electricity',deadline:null,status:'waiting_quota',progres:68,qc:8,url:null},{id:'a2',judul:'x',mapel:'y',deadline:'2026-12-07T10:00:00+08:00',status:'working',progres:null,qc:null,url:null}],
  butuhKamu:[{id:'a3',teks:'Single atau doubly?',aksi:'Jawab Director',url:null}] });
const L = ok({ status: st({ jedaSemua:true, worker:{online:false,terakhir:'2026-12-06T09:00:00+08:00'} }),
  antrean:[{id:'T1',judul:'Listrik',tahap:'Studio Video',status:'gagal',progres:82},{id:'T2',judul:'Kabel',tahap:'Voice',status:'jalan',progres:40}],
  terbaru:{judul:'Baterai',selesai:'x',url:null,durasi:null}, butuhKamu:[{id:'T1',teks:'Gagal di QC',aksi:'Cek di Lentera',url:null}] });
const P = ok({ status: st({}), keuangan:{saldo:{TWD:4200,IDR:1500000},keluarHariIni:{TWD:120,IDR:0}},
  jadwal:[{mulai:'09:10',selesai:null,judul:'Basic Electricity',catatan:'EE-204'},{mulai:null,selesai:null,judul:'Seharian',catatan:null}],
  todo:[{id:'3',judul:'Bayar kos',tenggat:'2026-12-04',label:'Terlambat 2 hari',terlambat:true,prioritas:'Tinggi'},{id:'4',judul:'Galon',tenggat:'2026-12-08',label:'',terlambat:false,prioritas:'Sedang'}],
  todoJumlah:{aktif:2,terlambat:1,hariIni:0}, butuhKamu:[{id:'todo-3',teks:'Bayar kos — Terlambat 2 hari',aksi:'Buka to-do',url:null}] });
const gagal = (kode,pesan='p') => ({ ok:false, kode, pesan });
let p=0,f=0; const tes=(n,fn)=>{try{fn();console.log('  ✔ '+n);p++;}catch(e){console.log('  ✘ '+n+'\n    '+e.message);f++;}};

tes('tanggal Taiwan & relatif', () => { assert.strictEqual(tanggalTw(NOW),'Minggu, 6 Des 2026'); assert.strictEqual(relatif('2026-12-06T11:55:00+08:00',NOW),'5 menit lalu'); assert.strictEqual(relatif(null,NOW),'—'); });
tes('semua sistem ok → skema tampilan lengkap', () => {
  const d = mapRingkasan({lentera:L,study:S,personal:P},NOW);
  assert.strictEqual(d.tugas.length,2); assert.deepStrictEqual([d.tugas[0].qc,d.tugas[1].qc,d.tugas[1].progress,d.tugas[0].deadline],['8/10','Belum',0,null]);
  assert.strictEqual(d.tugas[0].title,'HW4 <b>Filter</b>');            // tidak di-escape di sini (render yang esc)
  assert.deepStrictEqual(d.lentera.queue.map(q=>q.stage),['Studio Video (gagal)','Voice']);
  assert.deepStrictEqual(d.lentera.latest,{title:'Baterai',duration:'',url:null}); assert.strictEqual(d.lentera.jedaSemua,true);
  assert.deepStrictEqual([d.keuangan.saldo_twd,d.keuangan.saldo_idr,d.keuangan.spent_today_twd],[4200,1500000,120]);
  assert.deepStrictEqual(d.today.classes,[{time:'09:10',course:'Basic Electricity',room:'EE-204'},{time:'—',course:'Seharian',room:''}]);
  assert.deepStrictEqual(d.today.todos.map(t=>t.due),['Terlambat 2 hari','2026-12-08']);
  assert.deepStrictEqual(d.inbox.map(i=>i.source),['AI Study Team','Lentera','Dashboard']);
  assert.deepStrictEqual(d.system.backends.map(b=>b.ok),[true,true,true]);
  assert.deepStrictEqual([d.system.worker_online,d.system.worker_last_seen],[true,'2 menit lalu']);
  assert.deepStrictEqual(d.system.quota,[{provider:'gemini',used:41,limit:null}]);
});
tes('satu gagal → lainnya tetap tampil; backend ditandai bermasalah dengan pesan Indonesia', () => {
  const d = mapRingkasan({lentera:L,study:gagal('unauthorized'),personal:P},NOW);
  assert.strictEqual(d.tugas.length,0); assert.strictEqual(d.keuangan.saldo_twd,4200);
  const b = d.system.backends.find(x=>x.id==='study'); assert.deepStrictEqual([b.ok,/Token ditolak/.test(b.last_error)],[false,true]);
  assert.strictEqual(d.sistem.study.state,'error'); assert.strictEqual(d.sistem.lentera.state,'ok');
});
tes('belum tersambung dibedakan dari error', () => {
  const d = mapRingkasan({lentera:gagal('belum_tersambung'),study:gagal('belum_tersambung'),personal:P},NOW);
  assert.deepStrictEqual([d.sistem.lentera.state,d.sistem.personal.state],['belum_tersambung','ok']);
});
tes('status.error dari backend → tidak ok walau panggilan sukses (mis. jadwal gagal)', () => {
  const P2 = ok({ status: st({error:'jadwal: Sheet hilang'}), keuangan:null, jadwal:null, todo:[], butuhKamu:[] });
  const d = mapRingkasan({lentera:L,study:S,personal:P2},NOW);
  assert.deepStrictEqual([d.system.backends[2].ok,d.system.backends[2].last_error],[false,'jadwal: Sheet hilang']);
  assert.deepStrictEqual([d.keuangan.saldo_twd,d.keuangan.spent_today_twd,d.today.classes.length],[null,null,0]);
});
tes('semua gagal / input kosong / bentuk aneh → tidak crash', () => {
  [undefined,{},{lentera:gagal('timeout'),study:gagal('jaringan'),personal:gagal('belum_deploy')},
   {lentera:ok({}),study:ok({tugas:null,butuhKamu:'x'}),personal:ok({jadwal:'a',todo:5})}].forEach((x)=>{ const d=mapRingkasan(x,NOW); assert.ok(Array.isArray(d.tugas)&&Array.isArray(d.inbox)&&d.system.backends.length===3); });
});
tes('elemen daftar null / bukan objek / tipe aneh → dibuang, tidak crash', () => {
  const k = { lentera:ok({}), study:ok({}), personal:ok({}) };
  const c = { study:{tugas:[null,'x',5,{id:null,judul:undefined,progres:'abc',qc:'zz',deadline:'bukan tanggal'}],butuhKamu:[null,{}]},
    lentera:{antrean:[null,{progres:Infinity,tahap:null}],terbaru:'x',butuhKamu:[0]},
    personal:{jadwal:[null,{mulai:5}],todo:[null,{judul:null}],keuangan:{saldo:'abc',keluarHariIni:null},butuhKamu:[null]} };
  Object.keys(c).forEach((id) => { const d = mapRingkasan(Object.assign({}, k, { [id]: ok(c[id]) }), NOW); assert.ok(d.system.backends.length === 3); });
  const d = mapRingkasan(Object.assign({}, k, { study: ok(c.study) }), NOW);
  assert.deepStrictEqual([d.tugas.length, d.tugas[0].progress, d.tugas[0].qc, d.inbox.length], [1, 0, 'Belum', 1]);
});
console.log(`\n${p} passed, ${f} failed`); process.exit(f?1:0);
