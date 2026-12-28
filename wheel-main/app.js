// id, name, year, body, power, price (USD), horsepower, combined mpg, seats, description
const CARS = [
  ['venza', 'Venza', 2024, 'SUV', 'Hybrid', 35070, 219, 39, 5, 'A two-row hybrid SUV with standard all-wheel drive. Quiet in the city and easy on fuel.'],
  ['camry', 'Camry', 2025, 'Sedan', 'Hybrid', 28400, 225, 51, 5, 'The family sedan, now hybrid only. Plenty of rear legroom and very low running costs.'],
  ['rav4', 'RAV4', 2024, 'SUV', 'Petrol', 28675, 203, 30, 5, 'A compact SUV that handles school runs and gravel roads equally well.'],
  ['land-cruiser', 'Land Cruiser', 2024, 'SUV', 'Hybrid', 55950, 326, 23, 5, 'Built for rough ground, with full-time four-wheel drive and locking differentials.'],
  ['grand-highlander', 'Grand Highlander', 2024, 'SUV', 'Petrol', 43070, 265, 24, 8, 'Three rows that adults can actually use, with room for luggage behind them.'],
  ['highlander-hybrid', 'Highlander Hybrid', 2024, 'SUV', 'Hybrid', 40720, 243, 36, 8, 'Three rows and hybrid economy in a size that still fits a normal garage.'],
  ['sienna', 'Sienna', 2024, 'Minivan', 'Hybrid', 37685, 245, 36, 8, 'Sliding doors, eight seats and hybrid economy. Hard to beat for big families.'],
  ['prius-prime', 'Prius Prime', 2024, 'Hatchback', 'Plug-in hybrid', 32975, 220, 52, 5, 'Charge it at home and do most daily trips on electricity alone.'],
  ['gr-corolla', 'GR Corolla', 2024, 'Hatchback', 'Petrol', 36500, 300, 24, 5, 'A rally-bred hot hatch with a manual gearbox and all-wheel drive.'],
  ['corolla-hatchback', 'Corolla Hatchback', 2024, 'Hatchback', 'Petrol', 23505, 169, 35, 5, 'Small outside, practical inside, and simple to park.'],
  ['corolla-hybrid', 'Corolla Hybrid', 2024, 'Sedan', 'Hybrid', 23500, 138, 50, 5, 'The least expensive way here to drive a hybrid every day.'],
  ['mirai', 'Mirai', 2023, 'Sedan', 'Hydrogen', 49500, 182, 74, 5, 'A fuel-cell sedan that refuels in minutes and emits only water. Check for a hydrogen station near you first.'],
].map(([id, name, year, body, power, price, hp, mpg, seats, about]) => ({ id, name, year, body, power, price, hp, mpg, seats, about }));
const BODIES = ['SUV', 'Sedan', 'Hatchback', 'Minivan'], POWERS = ['Hybrid', 'Petrol', 'Plug-in hybrid', 'Hydrogen'];
const MAX = 60000, TIMES = ['10:00', '11:30', '13:00', '14:30', '16:00'];

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const usd = (n) => '$' + Math.round(n).toLocaleString('en-US');
const car = (id) => CARS.find((c) => c.id === id);
const load = (k) => { try { return JSON.parse(localStorage.getItem('wheel-' + k)) || []; } catch { return []; } };
const data = { saved: load('saved').filter(car), compare: load('compare').filter(car), bookings: load('bookings').filter((b) => car(b.car)) };
const keep = (k) => { try { localStorage.setItem('wheel-' + k, JSON.stringify(data[k])); } catch { /* private mode: lasts until the page closes */ } chrome(); };
const blank = () => ({ q: '', body: [], power: [], max: MAX, seats: 0, sort: 'price' });
let filter = blank();

const monthly = (price, down, months, rate) => {
  const p = Math.max(0, price - down), r = rate / 1200;
  return r ? (p * r) / (1 - (1 + r) ** -months) : p / months;
};
const from = (c) => usd(monthly(c.price, c.price * .2, 60, 6));
const HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5S3.5 15.4 3.5 9.3A4.6 4.6 0 0 1 12 6.8a4.6 4.6 0 0 1 8.500 2.500c0 6.100-8.500 11.200-8.500 11.200Z"/></svg>';

let timer;
function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(timer); timer = setTimeout(() => e.classList.remove('on'), 2600); }

function chrome() {
  for (const k of ['saved', 'bookings']) { const b = $(`[data-count=${k}]`); b.hidden = !data[k].length; b.textContent = data[k].length; }
  const t = $('#tray'), n = data.compare.length;
  t.hidden = !n || location.hash.startsWith('#/compare');
  t.innerHTML = `<span>${data.compare.map((id) => car(id).name).join(', ')}</span><button class="link" data-clear>Clear</button>${n > 1 ? '<a class="btn" href="#/compare">Compare cars</a>' : '<b>Pick one more to compare</b>'}`;
}

const card = (c) => `<article class="car">
  <div class="pic"><img src="img/${c.id}.webp" alt="${c.year} ${c.name}" loading="lazy"></div>
  <button class="heart" data-save="${c.id}" aria-pressed="${data.saved.includes(c.id)}" aria-label="Save ${c.name}">${HEART}</button>
  <h3><a href="#/car/${c.id}">${c.name} ${c.year}</a></h3>
  <p class="meta">${c.body}, ${c.power.toLowerCase()}, ${c.seats} seats</p>
  <p class="price">${usd(c.price)} <small>or about ${from(c)}/month</small></p>
  <label class="opt"><input type="checkbox" data-compare="${c.id}" ${data.compare.includes(c.id) ? 'checked' : ''}>Compare</label></article>`;

function home() {
  return `<section class="hero"><img src="img/venza.webp" alt=""><div class="wrap"><h1>Find a car that fits your life</h1>
    <p>Set your budget, compare up to three cars side by side, then book a test drive.</p>
    <form class="finder" id="finder"><label>Body<select name="body"><option value="">Any</option>${BODIES.map((b) => `<option>${b}</option>`).join('')}</select></label>
      <label>Seats<select name="seats"><option value="0">Any</option><option value="8">8 seats</option></select></label>
      <label><span class="label">Budget up to <output>${usd(MAX)}</output></span><input type="range" name="max" min="22000" max="${MAX}" step="1000" value="${MAX}"></label>
      <button class="btn">Show ${CARS.length} cars</button></form></div></section>
  <section class="block wrap"><h2>Start with what you need</h2><div class="needs">
    <a href="#/cars?seats=8"><img src="img/sienna.webp" alt="" loading="lazy"><span>Room for eight</span></a>
    <a href="#/cars?power=Hybrid"><img src="img/camry.webp" alt="" loading="lazy"><span>Low fuel costs</span></a>
    <a href="#/cars?max=30000"><img src="img/corolla-hatchback.webp" alt="" loading="lazy"><span>Under $30,000</span></a></div></section>
  <section class="block wrap" style="padding-top:0"><div class="row"><h2>Easiest on fuel</h2><a href="#/cars">See all ${CARS.length} cars</a></div>
    <div class="grid">${[...CARS].filter((c) => c.power !== 'Hydrogen').sort((a, b) => b.mpg - a.mpg).slice(0, 4).map(card).join('')}</div></section>`;
}

const match = (c, f, skip) => (skip === 'body' || !f.body.length || f.body.includes(c.body)) && (skip === 'power' || !f.power.length || f.power.includes(c.power))
  && c.price <= f.max && c.seats >= f.seats && `${c.name} ${c.year} ${c.body} ${c.power}`.toLowerCase().includes(f.q.trim().toLowerCase());
const SORT = { price: (a, b) => a.price - b.price, dear: (a, b) => b.price - a.price, mpg: (a, b) => b.mpg - a.mpg, hp: (a, b) => b.hp - a.hp };

function cars() {
  const opts = (k, list) => list.map((v) => `<label class="opt"><input type="checkbox" name="${k}" value="${v}" ${filter[k].includes(v) ? 'checked' : ''}>${v}<small data-n="${k}:${v}"></small></label>`).join('');
  return `<div class="wrap browse"><details id="fold" ${matchMedia('(min-width: 901px)').matches ? 'open' : ''}><summary>Filters</summary><form class="filters" id="filters">
    <label>Search<input type="search" name="q" value="${esc(filter.q)}" placeholder="Camry, SUV, hybrid"></label>
    <label><span class="label">Budget up to <output>${usd(filter.max)}</output></span><input type="range" name="max" min="22000" max="${MAX}" step="1000" value="${filter.max}"></label>
    <fieldset><legend>Body</legend>${opts('body', BODIES)}</fieldset><fieldset><legend>Power</legend>${opts('power', POWERS)}</fieldset>
    <label class="opt"><input type="checkbox" name="seats" ${filter.seats ? 'checked' : ''}>8 seats only</label></form></details>
    <div><div class="row"><h1 id="total" aria-live="polite" style="font-size:1.8rem"></h1><label style="display:flex;align-items:center;gap:10px;white-space:nowrap">Sort by<select id="sort" style="margin:0">
      ${[['price', 'Lowest price'], ['dear', 'Highest price'], ['mpg', 'Fuel economy'], ['hp', 'Power']].map(([v, t]) => `<option value="${v}" ${filter.sort === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label></div><div id="results"></div></div></div>`;
}
function results() {
  const list = CARS.filter((c) => match(c, filter)).sort(SORT[filter.sort]);
  $('#total').textContent = `${list.length} ${list.length === 1 ? 'car' : 'cars'}`;
  $('#results').innerHTML = list.length ? `<div class="grid">${list.map(card).join('')}</div>`
    : '<div class="empty"><h2>No cars match</h2><p>Try a higher budget or fewer filters.</p><button class="btn" data-reset>Clear filters</button></div>';
  $$('[data-n]').forEach((e) => { const [k, v] = e.dataset.n.split(':'); e.textContent = CARS.filter((c) => c[k] === v && match(c, filter, k)).length; });
}

function detail(c) {
  return `<div class="wrap detail"><a href="#/cars">All cars</a><div class="main"><div><img class="photo" src="img/${c.id}.webp" alt="${c.year} ${c.name}">
    <dl class="specs"><div><dt>Power</dt><dd>${c.hp} hp</dd></div><div><dt>Economy</dt><dd>${c.mpg} mpg${c.power === 'Hydrogen' ? 'e' : ''}</dd></div><div><dt>Seats</dt><dd>${c.seats}</dd></div><div><dt>Runs on</dt><dd>${c.power}</dd></div></dl>
    <p class="about">${c.about}</p></div>
    <div><h1>${c.name}</h1><p class="meta">${c.year} ${c.body}</p><p class="price" style="font-size:1.5rem;font-weight:500;margin-top:8px">${usd(c.price)}</p>
      <div class="acts"><a class="btn" href="#/book/${c.id}">Book a test drive</a><button class="btn line" data-save="${c.id}" data-text aria-pressed="${data.saved.includes(c.id)}">${data.saved.includes(c.id) ? 'Saved' : 'Save'}</button>
      <label class="opt" style="display:flex;align-items:center;gap:8px"><input type="checkbox" data-compare="${c.id}" ${data.compare.includes(c.id) ? 'checked' : ''}>Compare</label></div>
      <form class="calc" id="calc" data-price="${c.price}"><h2>Monthly payment</h2>
        <label><span class="label">Down payment <output></output></span><input type="range" name="down" min="0" max="${Math.round(c.price * .8 / 500) * 500}" step="500" value="${Math.round(c.price * .2 / 500) * 500}"></label>
        <label><span class="label">Loan length <output></output></span><input type="range" name="months" min="12" max="84" step="12" value="60"></label>
        <label><span class="label">Interest per year <output></output></span><input type="range" name="rate" min="0" max="15" step="0.5" value="6"></label>
        <p aria-live="polite"><span class="total"></span><br><small></small></p></form></div></div></div>`;
}
function calc() {
  const f = $('#calc'), price = +f.dataset.price, [down, months, rate] = ['down', 'months', 'rate'].map((k) => +f.elements[k].value), m = monthly(price, down, months, rate), o = $$('output', f);
  o[0].textContent = usd(down); o[1].textContent = `${months / 12} ${months === 12 ? 'year' : 'years'}`; o[2].textContent = `${rate}%`;
  $('.total', f).textContent = usd(m); $('small', f).textContent = `a month. ${usd(Math.max(0, m * months - (price - down)))} interest in total. An estimate, not an offer.`;
}

function compare() {
  const list = data.compare.map(car);
  if (list.length < 2) return '<div class="wrap empty"><h1>Compare cars</h1><p>Tick Compare on two or three cars and they show up here side by side.</p><a class="btn" href="#/cars">Browse cars</a></div>';
  const row = (t, get, best) => { const v = list.map(get), b = best && Math[best](...v.map((x) => x[0])), tie = best && v.every((x) => x[0] === b); return `<tr><th scope="row">${t}</th>${v.map((x) => `<td class="${best && !tie && x[0] === b ? 'best' : ''}">${x[1]}</td>`).join('')}</tr>`; };
  return `<div class="wrap detail"><h1>Compare cars</h1><div class="scroll" tabindex="0" role="region" aria-label="Comparison table"><table><thead><tr><td></td>${list.map((c) => `<th scope="col"><img src="img/${c.id}.webp" alt=""><a href="#/car/${c.id}">${c.name} ${c.year}</a><br><button class="link" data-drop="${c.id}">Remove</button></th>`).join('')}</tr></thead><tbody>
    ${row('Price', (c) => [c.price, usd(c.price)], 'min')}${row('About per month', (c) => [c.price, from(c)])}${row('Fuel economy', (c) => [c.mpg, `${c.mpg} mpg${c.power === 'Hydrogen' ? 'e' : ''}`], 'max')}${row('Power', (c) => [c.hp, `${c.hp} hp`], 'max')}${row('Seats', (c) => [c.seats, c.seats], 'max')}${row('Body', (c) => [0, c.body])}${row('Runs on', (c) => [0, c.power])}
    <tr><th scope="row">Next step</th>${list.map((c) => `<td><a class="btn" href="#/book/${c.id}">Test drive</a></td>`).join('')}</tr></tbody></table></div></div>`;
}

const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const day = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return iso(d); };
const nice = (s) => new Date(s + 'T12:00').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
function book(c) {
  return `<div class="wrap book"><div><img src="img/${c.id}.webp" alt="${c.year} ${c.name}"><h2 style="margin-top:18px">${c.name} ${c.year}</h2><p class="meta">Drives take about 45 minutes. Bring your driving licence.</p></div>
    <form id="book" data-car="${c.id}" novalidate><h1>Book a test drive</h1>
      <div><label>Your name<input name="name" autocomplete="name"></label><p class="err" data-err="name"></p></div>
      <div><label>Phone number<input name="phone" type="tel" autocomplete="tel"></label><p class="err" data-err="phone"></p></div>
      <div><label>Date<input name="date" type="date" min="${day(1)}" max="${day(60)}" value="${day(1)}"></label><p class="err" data-err="date"></p></div>
      <fieldset><legend class="label">Time</legend><div class="slots"></div><p class="err" data-err="time"></p></fieldset><button class="btn">Book test drive</button></form></div>`;
}
function slots() {
  const f = $('#book'), taken = data.bookings.filter((b) => b.date === f.elements.date.value).map((b) => b.time);
  $('.slots', f).innerHTML = TIMES.map((t) => `<label><input type="radio" name="time" value="${t}" ${taken.includes(t) ? 'disabled' : ''}><span>${t}</span></label>`).join('');
}
function submitBooking(f) {
  const v = Object.fromEntries(new FormData(f)), e = {};
  if (v.name.trim().length < 2) e.name = 'Enter your name.';
  if (!/^\+?[\d\s()-]{8,18}$/.test(v.phone.trim())) e.phone = 'Enter a phone number with at least 8 digits.';
  if (!v.date || v.date < day(1) || v.date > day(60)) e.date = 'Choose a date in the next 60 days, from tomorrow.';
  if (!v.time) e.time = 'Choose a time.';
  $$('[data-err]', f).forEach((p) => { const k = p.dataset.err, i = f.elements[k]; p.textContent = e[k] || ''; if (i?.setAttribute) i.setAttribute('aria-invalid', !!e[k]); });
  const first = Object.keys(e)[0];
  if (first) return (first === 'time' ? $('.slots input:not(:disabled)', f) : f.elements[first])?.focus();
  data.bookings.push({ id: Date.now(), car: f.dataset.car, name: v.name.trim(), date: v.date, time: v.time });
  keep('bookings'); toast('Test drive booked'); location.hash = '#/bookings';
}
function bookings() {
  const list = [...data.bookings].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  if (!list.length) return '<div class="wrap empty"><h1>Test drives</h1><p>You have no test drives booked. Pick a car and choose a time that suits you.</p><a class="btn" href="#/cars">Browse cars</a></div>';
  return `<div class="wrap detail"><h1>Test drives</h1>${list.map((b) => { const c = car(b.car); return `<div class="trip"><img src="img/${c.id}.webp" alt=""><div><h3>${c.name} ${c.year}</h3><p>${nice(b.date)}, ${esc(b.time)}</p><p class="meta">Booked for ${esc(b.name)}</p></div><button class="link" data-cancel="${+b.id}">Cancel booking</button></div>`; }).join('')}</div>`;
}
const saved = () => data.saved.length ? `<div class="wrap detail"><h1>Saved cars</h1><div class="grid">${data.saved.map((id) => card(car(id))).join('')}</div></div>`
  : '<div class="wrap empty"><h1>Saved cars</h1><p>Tap the heart on a car to keep it here. Saved cars stay on this device.</p><a class="btn" href="#/cars">Browse cars</a></div>';

let first = true;
function route() {
  const [path, query] = location.hash.slice(2).split('?'), [page, id] = path.split('/'), v = $('#view'), c = car(id);
  if (page === 'cars' && query) {
    const q = new URLSearchParams(query);
    filter = { ...blank(), body: q.getAll('body').filter((b) => BODIES.includes(b)), power: q.getAll('power').filter((p) => POWERS.includes(p)), max: Math.min(MAX, +q.get('max') || MAX), seats: +q.get('seats') || 0 };
  }
  const pages = { cars, compare, bookings, saved, car: c && (() => detail(c)), book: c && (() => book(c)) };
  v.innerHTML = (pages[page] || home)();
  if (page === 'cars') results();
  if ($('#calc')) calc();
  if ($('#book')) slots();
  $$('.top nav a').forEach((a) => a.getAttribute('href') === '#/' + page ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  document.title = `${$('h1', v)?.textContent || 'Cars'} | WHeel`;
  chrome();
  if (!first) { scrollTo(0, 0); v.focus({ preventScroll: true }); }
  first = false;
}

document.addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  const d = b.dataset;
  if (d.save) {
    const on = !data.saved.includes(d.save);
    data.saved = on ? [...data.saved, d.save] : data.saved.filter((x) => x !== d.save);
    keep('saved'); b.setAttribute('aria-pressed', on); if ('text' in d) b.textContent = on ? 'Saved' : 'Save';
    toast(on ? `${car(d.save).name} saved` : `${car(d.save).name} removed from saved cars`);
    if (location.hash === '#/saved') route();
  } else if (d.drop) { data.compare = data.compare.filter((x) => x !== d.drop); keep('compare'); route(); }
  else if ('clear' in d) { data.compare = []; keep('compare'); $$('[data-compare]').forEach((i) => { i.checked = false; }); }
  else if ('reset' in d) { filter = blank(); route(); }
  else if (d.cancel) { data.bookings = data.bookings.filter((x) => x.id !== +d.cancel); keep('bookings'); toast('Booking cancelled'); route(); }
});
document.addEventListener('input', (e) => {
  const t = e.target, f = t.form;
  if (f?.id === 'finder') {
    const body = f.elements.body.value, n = CARS.filter((c) => match(c, { ...blank(), body: body ? [body] : [], seats: +f.elements.seats.value, max: +f.elements.max.value })).length;
    $('output', f).textContent = usd(f.elements.max.value); $('.btn', f).textContent = n ? `Show ${n} ${n === 1 ? 'car' : 'cars'}` : 'No cars match'; $('.btn', f).disabled = !n;
  } else if (f?.id === 'filters') {
    const d = new FormData(f);
    filter = { ...filter, q: d.get('q'), max: +d.get('max'), body: d.getAll('body'), power: d.getAll('power'), seats: d.get('seats') ? 8 : 0 };
    $('output', f).textContent = usd(filter.max); results();
  } else if (f?.id === 'calc') calc();
  else if (f?.id === 'book' && t.name === 'date') slots();
});
document.addEventListener('change', (e) => {
  const t = e.target, id = t.dataset.compare;
  if (t.id === 'sort') { filter.sort = t.value; results(); }
  if (!id) return;
  if (t.checked && data.compare.length >= 3) { t.checked = false; return toast('You can compare three cars at a time'); }
  data.compare = t.checked ? [...data.compare, id] : data.compare.filter((x) => x !== id);
  keep('compare');
});
document.addEventListener('submit', (e) => {
  e.preventDefault();
  const f = e.target;
  if (f.id === 'finder') { const q = new URLSearchParams(); if (f.elements.body.value) q.set('body', f.elements.body.value); if (+f.elements.seats.value) q.set('seats', 8); q.set('max', f.elements.max.value); location.hash = '#/cars?' + q; }
  if (f.id === 'book') submitBooking(f);
});
addEventListener('hashchange', route);
route();
