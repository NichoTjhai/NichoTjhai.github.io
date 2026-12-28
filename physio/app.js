// Exercise figures: each joint has a start, a halfway and an end position.
const FIG = {
  bridge: { head: [30, 118], neck: [46, 121], hip: [[100, 122], [100, 109], [100, 95]], knee: [[136, 88], [137, 86], [137, 84]], foot: [142, 126], elbow: [72, 126], hand: [96, 127], move: 'body' },
  chest: { head: [30, 118], neck: [46, 121], hip: [100, 122], knee: [[136, 88], [118, 76], [94, 84]], foot: [[144, 126], [146, 98], [124, 74]], knee2: [138, 90], foot2: [150, 126], elbow: [[72, 126], [72, 108], [68, 100]], hand: [[96, 127], [100, 96], [98, 84]], move: 'leg' },
  raise: { head: [22, 118], neck: [38, 121], hip: [92, 122], knee: [[132, 122], [130, 107], [125, 94]], foot: [[172, 124], [167, 91], [157, 65]], knee2: [122, 90], foot2: [132, 126], elbow: [64, 126], hand: [88, 127], move: 'leg' },
  extend: { head: [78, 30], neck: [80, 48], hip: [82, 92], knee: [122, 92], foot: [[122, 128], [147, 117], [158, 92]], elbow: [72, 72], hand: [92, 88], prop: [[60, 100, 108, 100], [66, 100, 66, 130], [102, 100, 102, 130], [60, 100, 60, 56]], move: 'shin' },
  arm: { head: [100, 34], neck: [100, 50], hip: [100, 86], knee: [100, 108], foot: [100, 128], elbow: [[104, 70], [120, 52], [106, 30]], hand: [[107, 90], [140, 52], [112, 10]], move: 'arm' },
  swing: { head: [66, 50], neck: [80, 58], hip: [124, 70], knee: [127, 100], foot: [122, 128], elbow: [[70, 78], [80, 80], [90, 78]], hand: [[60, 99], [80, 102], [100, 99]], elbow2: [62, 74], hand2: [46, 80], prop: [[24, 86, 58, 86], [32, 86, 32, 130], [50, 86, 50, 130]], move: 'arm' },
  tilt: { bust: true, head: [[78, 62], [100, 54], [122, 62]], drop: 112 },
  shrug: { bust: true, head: [100, 54], drop: [[116, 0], [107, 0], [98, 0]] },
};
const at = (p, t) => Array.isArray(p[0]) ? [0, 1].map((i) => p[0][i] * (1 - t) * (1 - 2 * t) + 4 * p[1][i] * t * (1 - t) + p[2][i] * t * (2 * t - 1)) : p;
function draw(k, t = 1) {
  const f = FIG[k], g = (n) => at(f[n], t).map((v) => v.toFixed(1)).join(','), line = (ns, c = '') => `<polyline class="${c}" points="${ns.map(g).join(' ')}"/>`;
  if (f.bust) {
    const y = Array.isArray(f.drop) ? at(f.drop, t)[0] : f.drop, [hx, hy] = at(f.head, t), m = k === 'shrug' ? 'move' : '';
    return `<polyline class="${k === 'tilt' ? 'move' : ''}" points="100,104 ${hx},${hy}"/><polyline class="${m}" points="52,142 56,${y} 100,${Math.min(y, 106)} 144,${y} 148,142"/><circle cx="${hx}" cy="${hy}" r="22"/>`;
  }
  const legs = f.move === 'leg' ? line(['hip', 'knee', 'foot'], 'move') : f.move === 'shin' ? line(['hip', 'knee']) + line(['knee', 'foot'], 'move') : line(['hip', 'knee', 'foot']);
  const [hx, hy] = at(f.head, t);
  return `${(f.prop || []).map((p) => `<line class="prop" x1="${p[0]}" y1="${p[1]}" x2="${p[2]}" y2="${p[3]}"/>`).join('')}<line class="prop" x1="8" y1="135" x2="192" y2="135"/>
    ${f.knee2 ? line(['hip', 'knee2', 'foot2'], 'far') : ''}${f.elbow2 ? line(['neck', 'elbow2', 'hand2'], 'far') : ''}${line(['neck', 'hip'], f.move === 'body' ? 'move' : '')}${legs}${line(['neck', 'elbow', 'hand'], f.move === 'arm' ? 'move' : 'far')}<circle cx="${hx}" cy="${hy}" r="12"/>`;
}
const fig = (k, live) => `<svg class="fig" viewBox="0 0 200 148" aria-hidden="true" ${live ? `data-live="${k}"` : ''}>${draw(k)}</svg>`;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
(function tick(ms) {
  if (!still) document.querySelectorAll('[data-live]').forEach((s) => { s.innerHTML = draw(s.dataset.live, (1 - Math.cos(ms / 1000 * 1.8)) / 2); });
  requestAnimationFrame(tick);
})(0);

const MOVES = {
  tilt: ['Miringkan kepala', 'Duduk tegak. Miringkan kepala ke kiri dan kanan perlahan, bahu tetap rileks.'], shrug: ['Angkat bahu', 'Angkat kedua bahu ke arah telinga, tahan dua detik, lalu turunkan perlahan.'],
  arm: ['Angkat lengan', 'Berdiri tegak. Angkat lengan lurus ke depan sampai di atas kepala, lalu turunkan.'], swing: ['Ayunan lengan', 'Bertumpu pada meja, badan condong. Biarkan lengan berayun pelan ke depan dan belakang.'],
  bridge: ['Angkat pinggul', 'Berbaring dengan lutut ditekuk. Angkat pinggul sampai lurus dengan paha, lalu turunkan.'], chest: ['Lutut ke dada', 'Berbaring telentang. Tarik satu lutut ke dada, tahan sebentar, lalu kembalikan.'],
  raise: ['Angkat kaki lurus', 'Tekuk satu lutut. Angkat kaki yang lurus perlahan, lalu turunkan tanpa menghentak.'], extend: ['Luruskan lutut', 'Duduk di kursi. Luruskan satu lutut sampai kaki sejajar, lalu turunkan perlahan.'],
};
const PARTS = { leher: ['Leher', ['tilt', 'shrug', 'arm']], bahu: ['Bahu', ['arm', 'swing', 'shrug']], punggung: ['Punggung', ['bridge', 'chest', 'raise']], lutut: ['Lutut', ['extend', 'raise', 'bridge']] };
const DOCS = [
  { id: 1, name: 'Rani Wijayanti', init: 'RW', spec: 'Punggung', years: 9, mode: 'Online dan klinik', fee: 180000 }, { id: 2, name: 'Bagas Pradana', init: 'BP', spec: 'Lutut', years: 6, mode: 'Online', fee: 150000 },
  { id: 3, name: 'Citra Maharani', init: 'CM', spec: 'Bahu', years: 11, mode: 'Klinik', fee: 220000 }, { id: 4, name: 'Dion Saputra', init: 'DS', spec: 'Leher', years: 5, mode: 'Online', fee: 140000 }, { id: 5, name: 'Elsa Putri', init: 'EP', spec: 'Punggung', years: 7, mode: 'Online', fee: 165000 },
];
const HOURS = ['09.00', '10.30', '13.00', '15.30', '19.00'];

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`), app = document.getElementById('app'), $ = (s) => app.querySelector(s);
const iso = (n = 0) => { const d = new Date(); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const fmt = (s, o) => new Date(s + 'T12:00').toLocaleDateString('id-ID', o), rp = (n) => 'Rp' + n.toLocaleString('id-ID');
const fresh = () => ({ name: '', part: '', pain: {}, done: {}, visit: null });
const sample = () => ({ name: 'Sinta', part: 'punggung', pain: Object.fromEntries([7, 7, 6, 6, 5, 4].map((v, i) => [iso(i - 6), v])), done: Object.fromEntries([3, 2, 3, 3, 1, 3].map((n, i) => [iso(i - 6), PARTS.punggung[1].slice(0, n)])), visit: null });
let me = fresh(); try { const s = JSON.parse(localStorage.getItem('physio')); if (s && PARTS[s.part]) me = { ...fresh(), ...s }; } catch { /* mulai baru */ }
const save = () => { try { localStorage.setItem('physio', JSON.stringify(me)); } catch { /* tanpa penyimpanan */ } };
const plan = () => PARTS[me.part][1], doneToday = () => (me.done[iso()] || []).filter((m) => plan().includes(m));

const ICON = { beranda: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>', konsul: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>', progres: '<path d="M4 19V5M4 19h16M8 15l4-4 3 2 5-6"/>' };
const tabs = (on) => `<nav class="tabs" aria-label="Menu utama">${[['beranda', 'Beranda'], ['konsul', 'Konsultasi'], ['progres', 'Progres']].map(([k, t]) => `<button data-go="${k}" ${k === on ? 'aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>${t}</button>`).join('')}</nav>`;
const INTRO = [['bridge', 'Latihan yang pas untuk tubuhmu', 'Program harian singkat sesuai bagian yang sakit, dipandu gerakan demi gerakan.'], ['extend', 'Konsultasi tanpa antre', 'Pilih fisioterapis, tentukan jam, lalu bertemu online atau di klinik.'], ['arm', 'Lihat perubahannya', 'Catat rasa sakit tiap hari dan lihat apakah latihannya membantu.']];
const painWord = (n) => n === 0 ? 'Tidak sakit' : n < 4 ? 'Ringan' : n < 7 ? 'Sedang' : 'Berat';

const SCREENS = {
  awal: (i = 0) => `<div class="intro"><div class="art">${fig(INTRO[i][0], true)}</div><div class="say"><div class="dots" role="img" aria-label="Langkah ${i + 1} dari 3">${INTRO.map((_, n) => `<i class="${n === i ? 'on' : ''}"></i>`).join('')}</div><h1>${INTRO[i][1]}</h1><p class="muted">${INTRO[i][2]}</p>
    ${i < 2 ? `<button class="btn" data-go="awal" data-arg="${i + 1}">Lanjut</button><button class="txt" data-go="masuk">Lewati</button>` : '<button class="btn" data-go="daftar">Buat akun</button><button class="txt" data-go="masuk">Saya sudah punya akun</button>'}</div></div>`,
  masuk: () => `<div class="scr"><h1>Selamat datang kembali</h1><p class="muted">Ini purwarupa, jadi tidak perlu kata sandi. Coba akun contoh yang sudah berisi satu minggu latihan.</p><div class="push"></div><button class="btn" data-demo>Masuk dengan akun contoh</button><button class="btn alt" data-go="daftar">Buat akun baru</button></div>`,
  daftar: () => `<div class="scr"><button class="txt back" data-go="masuk">Kembali</button><h1>Buat akun</h1><form id="daftar" novalidate><label class="f">Nama panggilan<input name="name" autocomplete="off" maxlength="24"></label><p class="err" data-e="name"></p>
    <div class="pair"><div><label class="f">Tinggi (cm)<input name="tall" inputmode="numeric" maxlength="3"></label><p class="err" data-e="tall"></p></div><div><label class="f">Berat (kg)<input name="heavy" inputmode="numeric" maxlength="3"></label><p class="err" data-e="heavy"></p></div></div><button class="btn">Lanjut</button></form><p class="note">Tinggi dan berat dipakai fisioterapis untuk menyesuaikan beban latihan.</p></div>`,
  nilai: () => `<div class="scr"><h1>Bagian mana yang sakit?</h1><form id="nilai"><fieldset class="pick"><legend class="muted">Pilih satu, bisa diganti nanti.</legend>${Object.entries(PARTS).map(([k, [t, m]]) => `<label><input type="radio" name="part" value="${k}" ${k === (me.part || 'punggung') ? 'checked' : ''}><span>${fig(m[0])}${t}</span></label>`).join('')}</fieldset>
    <label class="f" style="margin-top:14px">Seberapa sakit hari ini?<input type="range" name="pain" min="0" max="10" value="${me.pain[iso()] ?? 5}" style="border:0;padding:0"></label><p aria-live="polite"><span class="big" data-num></span> <span class="muted" data-word></span></p><p class="err" data-warn style="min-height:0"></p><button class="btn">Buat program saya</button></form></div>`,
  beranda: () => { const d = doneToday(), next = plan().find((m) => !d.includes(m)), v = me.visit && DOCS.find((x) => x.id === me.visit.doc); return `<div class="scr"><div><p class="muted">${fmt(iso(), { weekday: 'long', day: 'numeric', month: 'long' })}</p><h1>Halo, ${esc(me.name || 'teman')}</h1></div>
    <div class="today"><h2>${next ? `Program ${PARTS[me.part][0].toLowerCase()} hari ini` : 'Latihan hari ini selesai'}</h2><div class="bar" role="img" aria-label="${d.length} dari ${plan().length} selesai"><i style="width:${d.length / plan().length * 100}%"></i></div><p>${next ? `${d.length} dari ${plan().length} gerakan, sisa sekitar ${(plan().length - d.length) * 2} menit` : 'Kerja bagus. Istirahat dulu, lanjut lagi besok.'}</p>${next ? `<button class="btn" data-go="latihan" data-arg="${next}">${d.length ? 'Lanjutkan' : 'Mulai latihan'}</button>` : '<button class="btn" data-go="progres">Catat rasa sakit</button>'}</div>
    <div class="list">${plan().map((m) => `<button class="item" data-go="latihan" data-arg="${m}"><span class="th">${fig(m)}</span><span><b>${MOVES[m][0]}</b><small>2 set, 30 detik</small></span>${d.includes(m) ? '<span class="done">Selesai</span>' : ''}</button>`).join('')}</div>
    ${v ? `<div class="visit"><b>${v.name}</b><p>${fmt(me.visit.date, { weekday: 'long', day: 'numeric', month: 'long' })}, ${me.visit.hour}</p><button class="txt" data-cancel>Batalkan janji</button></div>` : ''}<button class="txt" data-go="nilai" style="align-self:flex-start">Ganti bagian tubuh</button><p class="note">Hentikan latihan jika sakitnya bertambah. Aplikasi ini tidak menggantikan pemeriksaan dokter.</p></div>${tabs('beranda')}`; },
  latihan: (m) => `<div class="play"><div class="art"><button class="txt" data-go="beranda">Tutup</button>${fig(m, true)}</div><div class="scr"><div><h1>${MOVES[m][0]}</h1><p class="muted" style="margin-top:6px">${MOVES[m][1]}</p></div><div class="push"></div><p data-set aria-live="polite">Set 1 dari 2</p><p class="clock" data-clock role="timer">0.30</p><div class="push"></div><button class="btn" data-run="${m}">Mulai</button><button class="btn alt" data-finish="${m}">Tandai selesai</button></div></div>`,
  konsul: () => `<div class="scr"><h1>Pilih fisioterapis</h1><fieldset class="chips" aria-label="Keahlian">${['Semua', ...Object.values(PARTS).map((p) => p[0])].map((s, i) => `<label><input type="radio" name="spec" value="${s}" ${i ? '' : 'checked'}><span>${s}</span></label>`).join('')}</fieldset><div class="list" data-docs></div></div>${tabs('konsul')}`,
  janji: (id) => { const d = DOCS.find((x) => x.id === +id); return `<div class="scr"><button class="txt back" data-go="konsul">Kembali</button><div style="display:flex;gap:14px;align-items:center"><span class="face">${d.init}</span><div><h1 style="font-size:1.25rem">${d.name}</h1><p class="muted">${d.spec}, ${d.years} tahun pengalaman</p></div></div><p>${d.mode}. ${rp(d.fee)} untuk 45 menit.</p>
    <form id="janji" data-doc="${d.id}"><b>Tanggal</b><fieldset class="chips" aria-label="Tanggal">${[1, 2, 3, 4, 5, 6].map((n) => `<label><input type="radio" name="date" value="${iso(n)}" ${n === 1 ? 'checked' : ''}><span>${fmt(iso(n), { weekday: 'short' })}<br>${fmt(iso(n), { day: 'numeric', month: 'short' })}</span></label>`).join('')}</fieldset><b style="margin-top:12px">Jam</b><fieldset class="chips wrap" aria-label="Jam" data-hours></fieldset><p class="err"></p><button class="btn">Buat janji</button></form><p class="note">${me.visit ? 'Janji baru akan menggantikan janji yang sudah ada.' : 'Bayar setelah sesi selesai.'}</p></div>`; },
  progres: () => { const days = [6, 5, 4, 3, 2, 1, 0].map((n) => iso(-n)), pts = days.map((d, i) => [22 + i * 48, me.pain[d]]).filter((p) => p[1] !== undefined), y = (v) => 128 - v * 11, total = Object.values(me.done).reduce((a, d) => a + d.length, 0); let streak = 0; for (let n = me.done[iso()]?.length ? 0 : 1; me.done[iso(-n)]?.length; n++) streak++;
    const diff = pts.length > 1 ? pts[0][1] - pts.at(-1)[1] : 0;
    return `<div class="scr"><h1>${diff > 0 ? `Rasa sakit turun ${diff} poin` : 'Progres kamu'}</h1><svg class="chart" viewBox="0 0 332 156" role="img" aria-label="Rasa sakit tujuh hari terakhir: ${pts.map((p) => p[1]).join(', ')}">${[0, 5, 10].map((v) => `<line x1="22" x2="312" y1="${y(v)}" y2="${y(v)}" stroke="#d8dbec"/><text x="0" y="${y(v) + 4}">${v}</text>`).join('')}<polyline points="${pts.map(([x, v]) => `${x},${y(v)}`).join(' ')}" fill="none" stroke="#14196f" stroke-width="3" stroke-linejoin="round"/>${pts.map(([x, v]) => `<circle cx="${x}" cy="${y(v)}" r="5" fill="#14196f"/>`).join('')}${days.map((d, i) => `<text x="${22 + i * 48}" y="151" text-anchor="middle">${fmt(d, { weekday: 'short' })}</text>`).join('')}</svg>
    <form id="catat"><label class="f">Rasa sakit hari ini<input type="range" name="pain" min="0" max="10" value="${me.pain[iso()] ?? pts.at(-1)?.[1] ?? 5}" style="border:0;padding:0"></label><p aria-live="polite"><span class="big" data-num></span> <span class="muted" data-word></span></p><p class="err" data-warn style="min-height:0"></p><button class="btn">${me.pain[iso()] === undefined ? 'Simpan catatan' : 'Perbarui catatan'}</button></form>
    <div class="nums"><div><span class="big">${streak}</span><p class="muted">hari berturut-turut</p></div><div><span class="big">${total}</span><p class="muted">gerakan selesai</p></div></div><button class="txt" data-reset style="align-self:flex-start">Mulai dari awal</button></div>${tabs('progres')}`; },
};

let timer;
function go(name, arg) {
  clearInterval(timer);
  if (['beranda', 'latihan', 'konsul', 'janji', 'progres'].includes(name) && !me.part) me = sample();
  app.innerHTML = SCREENS[name](name === 'awal' ? +arg || 0 : arg);
  if ($('[data-num]')) pain();
  if ($('[data-docs]')) docs('Semua');
  if ($('#janji')) hours();
  app.focus({ preventScroll: true });
}
function pain() { const n = +$('[name=pain]').value; $('[data-num]').textContent = n; $('[data-word]').textContent = painWord(n); $('[data-warn]').textContent = n > 7 ? 'Untuk sakit seberat ini, sebaiknya konsultasi dulu sebelum latihan.' : ''; }
function docs(s) { $('[data-docs]').innerHTML = DOCS.filter((d) => s === 'Semua' || d.spec === s).map((d) => `<button class="item doc" data-go="janji" data-arg="${d.id}"><span class="face">${d.init}</span><span><b>${d.name}</b><small>${d.spec}, ${d.mode.toLowerCase()}</small></span><small>${rp(d.fee)}</small></button>`).join(''); }
function hours() { const f = $('#janji'), day = +f.elements.date.value.slice(-2), id = +f.dataset.doc; $('[data-hours]').innerHTML = HOURS.map((h, i) => `<label><input type="radio" name="hour" value="${h}" ${(day + id + i) % 3 ? '' : 'disabled'}><span>${h}</span></label>`).join(''); }
function finish(m) { me.done[iso()] = [...new Set([...(me.done[iso()] || []), m])]; save(); go('beranda'); }
function run(b) {
  if (timer && b.dataset.on) { clearInterval(timer); timer = 0; delete b.dataset.on; b.textContent = 'Lanjut'; return; }
  let left = +(b.dataset.left ?? 30), set = +(b.dataset.set ?? 1);
  b.dataset.on = 1; b.textContent = 'Jeda';
  timer = setInterval(() => {
    left--;
    if (left < 0) { if (set === 2) return finish(b.dataset.run); set = 2; left = 30; $('[data-set]').textContent = 'Set 2 dari 2'; }
    b.dataset.left = left; b.dataset.set = set; $('[data-clock]').textContent = `0.${String(left).padStart(2, '0')}`;
  }, 1000);
}

document.addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.jump) go(d.jump, d.jump === 'latihan' ? (me.part ? plan()[0] : 'bridge') : undefined);
  else if (d.go) go(d.go, d.arg);
  else if ('demo' in d) { me = sample(); save(); go('beranda'); }
  else if (d.run) run(b); else if (d.finish) finish(d.finish);
  else if ('cancel' in d) { me.visit = null; save(); go('beranda'); }
  else if ('reset' in d) { me = fresh(); try { localStorage.removeItem('physio'); } catch { /* tidak tersimpan */ } go('awal'); }
});
document.addEventListener('input', (e) => { if (e.target.name === 'pain') pain(); if (e.target.name === 'spec') docs(e.target.value); if (e.target.name === 'date') hours(); });
document.addEventListener('submit', (e) => {
  e.preventDefault(); const f = e.target, v = Object.fromEntries(new FormData(f));
  if (f.id === 'daftar') {
    const er = { name: v.name.trim() ? '' : 'Isi nama panggilanmu.', tall: v.tall >= 100 && v.tall <= 230 ? '' : 'Isi 100 sampai 230.', heavy: v.heavy >= 25 && v.heavy <= 250 ? '' : 'Isi 25 sampai 250.' };
    for (const k in er) { $(`[data-e=${k}]`).textContent = er[k]; f.elements[k].setAttribute('aria-invalid', !!er[k]); }
    const bad = Object.keys(er).find((k) => er[k]); if (bad) return f.elements[bad].focus();
    me = { ...fresh(), name: v.name.trim() }; go('nilai');
  } else if (f.id === 'nilai') { me.part = v.part; me.pain[iso()] = +v.pain; save(); go('beranda'); }
  else if (f.id === 'catat') { me.pain[iso()] = +v.pain; save(); go('progres'); }
  else if (f.id === 'janji') { if (!v.hour) { $('.err').textContent = 'Pilih jam dulu.'; return; } me.visit = { doc: +f.dataset.doc, date: v.date, hour: v.hour }; save(); go('beranda'); }
});
go(me.part ? 'beranda' : 'awal');
