'use strict';
const $ = (id) => document.getElementById(id);
const PAGE = 150;

const VIEWS = {
  all: ['Keşfet', 'Dünyadaki tüm oyuncular'],
  wonder: ["Wonderkid'ler", '21 yaş ve altı, potansiyeli 75 ve üzeri'],
  mine: ['Takımım', 'Kendi kadronuz ve akademiniz'],
  acad: ['Akademiler', 'Tüm kulüplerin altyapı oyuncuları'],
  free: ['Kulüpsüzler', 'Bonservissiz alınabilecek, kulübü olmayan oyuncular'],
  listed: ['Satılık', 'Kulübünün transfer listesine koyduğu oyuncular. İstenen bonservis tahminidir.'],
  loan: ['Kiralık', 'Kulübünün kiralık listesine koyduğu oyuncular'],
  stars: ['Takip Listem', 'Yer imlerine eklediğiniz oyuncular'],
  changed: ['Gelişenler', 'Son kayıttan bu yana gücü veya potansiyeli değişenler'],
};
const POS_TR = { GK: 'KL', DF: 'DF', MF: 'OS', FW: 'FV' };
// Oyunun rol kodlari FM'deki Turkce kisaltmalarla gosterilir. Sira, filtre ve siralamada kullanilir.
const ROLE_TR = {
  GK: 'KL', DC: 'STP', CB: 'STP', DR: 'SĞB', DL: 'SLB', WBR: 'SĞKB', WBL: 'SLKB', DM: 'MDO',
  MC: 'MO', CM: 'MO', MR: 'SĞO', RM: 'SĞO', ML: 'SLO', LM: 'SLO', AMC: 'MOO', AM: 'MOO',
  AMR: 'SĞK', RW: 'SĞK', AML: 'SLK', LW: 'SLK', ST: 'SNT',
};
const ROLE_ORDER = ['KL', 'STP', 'SĞB', 'SLB', 'SĞKB', 'SLKB', 'MDO', 'MO', 'SĞO', 'SLO', 'MOO', 'SĞK', 'SLK', 'SNT'];
function roleIdx(r) { const i = ROLE_ORDER.indexOf(r); return i < 0 ? ROLE_ORDER.length : i; }
const COLS = [
  { k: 'bm', t: '', w: 34 },
  { k: 'name', t: 'Oyuncu' },
  { k: 'age', t: 'Yaş', num: true },
  { k: 'role', t: 'Mevki' },
  { k: 'nat', t: 'Uyruk' },
  { k: 'rating', t: 'Güç', num: true },
  { k: 'potential', t: 'Potansiyel' },
  { k: 'gap', t: 'Gelişim', num: true },
  { k: 'value', t: 'Değer', num: true },
  { k: 'wage', t: 'Maaş/hf', num: true },
];
function curCols() {
  if (curView !== 'listed') return COLS;
  const i = COLS.findIndex((c) => c.k === 'value');
  return [...COLS.slice(0, i), { k: 'asking', t: 'İstenen', num: true }, ...COLS.slice(i)];
}
const LABELS = {
  pace: 'Hız', accel: 'Hızlanma', stamina: 'Dayanıklılık', strength: 'Güç', aerial: 'Hava Topu', agility: 'Çeviklik', jumping: 'Zıplama',
  passing: 'Pas', crossing: 'Orta', dribbling: 'Dripling', technique: 'Teknik', firstTouch: 'İlk Kontrol', finishing: 'Bitiricilik',
  longShots: 'Uzaktan Şut', heading: 'Kafa', tackling: 'Top Kapma', marking: 'Markaj', freeKick: 'Serbest Vuruş', penalty: 'Penaltı',
  vision: 'Vizyon', offBall: 'Topsuz Oyun', composure: 'Soğukkanlılık', aggression: 'Agresiflik', decisions: 'Karar Verme',
  positioning: 'Pozisyon Alma', workRate: 'Çalışkanlık', reflexes: 'Refleks', handling: 'Top Tutma', gkPositioning: 'Kaleci Pozisyonu', kicking: 'Degaj',
};
const GROUPS = [
  ['Fiziksel', ['pace', 'accel', 'stamina', 'strength', 'agility', 'jumping', 'aerial']],
  ['Teknik', ['passing', 'crossing', 'dribbling', 'technique', 'firstTouch', 'finishing', 'longShots', 'heading', 'tackling', 'marking', 'freeKick', 'penalty']],
  ['Zihinsel', ['vision', 'offBall', 'composure', 'aggression', 'decisions', 'positioning', 'workRate']],
  ['Kaleci', ['reflexes', 'handling', 'gkPositioning', 'kicking']],
];
const RADAR = [
  ['Hız', ['pace', 'accel']], ['Fizik', ['stamina', 'strength', 'aerial', 'jumping']], ['Pas', ['passing', 'vision', 'crossing']],
  ['Teknik', ['dribbling', 'technique', 'firstTouch']], ['Hücum', ['finishing', 'longShots', 'offBall', 'composure']], ['Savunma', ['tackling', 'marking', 'positioning']],
];
const RADAR_GK = [
  ['Refleks', ['reflexes']], ['Top Tutma', ['handling']], ['Pozisyon', ['gkPositioning']], ['Degaj', ['kicking']], ['Fizik', ['strength', 'aerial', 'jumping']], ['Zihin', ['composure', 'decisions']],
];
const KNOWN = new Set(['id', 'name', 'firstName', 'lastName', 'abilityProfile', 'rating', 'potential']);

let rows = [], view = [], page = 0, sortKey = 'potential', sortDir = -1, selected = null, curView = 'all', curPos = '';
let prevStats = new Map(), deltas = new Map(), firstLoad = true;
let stars = new Set(JSON.parse(localStorage.getItem('wlfStars') || '[]'));
let lastMtime = null, loading = false;

let worker;
fetch('worker.js').then((r) => r.text()).then((src) => {
  worker = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' })));
  worker.onmessage = onWorker;
  poll();
  setInterval(poll, 2000);
});

// ---------- yardımcılar ----------
function color(v) {
  if (v == null) return '#5b6678';
  if (v >= 85) return '#4cb86a'; if (v >= 75) return '#8be05a'; if (v >= 65) return '#d8d04a';
  if (v >= 50) return '#f2a53c'; return '#ff6b6b';
}
function ovr(v) { return v == null ? '' : `<span class="ovr" style="background:${color(v)}1f;color:${color(v)}">${v}</span>`; }
function fmt(n) { return n == null ? '–' : n.toLocaleString('tr-TR'); }
// Kayittaki maaslar haftalik euro. FM'deki gibi 10 binden sonrasi B (bin), milyondan sonrasi M.
function money(n) {
  if (n == null) return '–';
  const a = Math.abs(n), f = (v, d) => v.toLocaleString('tr-TR', { maximumFractionDigits: d });
  if (a >= 1e6) return '€' + f(n / 1e6, a >= 1e7 ? 1 : 2) + 'M';
  if (a >= 1e4) return '€' + f(n / 1e3, 1) + 'B';
  return '€' + f(n, 0);
}
function esc(s) { return String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
function fold(s) { return String(s || '').toLocaleLowerCase('tr-TR'); }
function initials(n) { const p = String(n || '?').trim().split(/\s+/); return ((p[0] || '')[0] + ((p.length > 1 ? p[p.length - 1] : '')[0] || '')).toUpperCase(); }
function posCls(p) { return POS_TR[p] ? 'pos-' + p : 'pos-x'; }
function setStatus(kind, text) { $('dot').className = 'pulse ' + kind; $('statusText').textContent = text; }
function toast(text) {
  const t = $('toast'); t.innerHTML = `<i></i>${esc(text)}`; t.classList.add('show');
  clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 3500);
}
function splash(text) { $('splashText').textContent = text; }

// ---------- veri ----------
function onWorker(e) {
  const m = e.data;
  if (m.type === 'loaded') {
    setLoading(false);
    deltas = new Map();
    if (prevStats.size) for (const r of m.rows) {
      const p = prevStats.get(r.id);
      if (p) { const dr = (r.rating ?? 0) - p.r, dp = (r.potential ?? 0) - p.p; if (dr || dp) deltas.set(r.id, { dr, dp }); }
    }
    prevStats = new Map(m.rows.map((r) => [r.id, { r: r.rating ?? 0, p: r.potential ?? 0 }]));
    rows = m.rows; unemployed = !!m.unemployed;
    for (const r of rows) r.role = ROLE_TR[r.role] || r.role;
    for (const r of rows) { r.gap = (r.potential ?? 0) - (r.rating ?? 0); const dl = deltas.get(r.id); r.chg = dl ? Math.abs(dl.dr) + Math.abs(dl.dp) : 0; }
    fillSelect('fRole', [...new Set(rows.map((r) => r.role))].filter(Boolean).sort((a, b) => roleIdx(a) - roleIdx(b) || a.localeCompare(b, 'tr')));
    fillSelect('fNat', [...new Set(rows.map((r) => r.nat))].filter(Boolean).sort());
    setStatus('live', 'Canlı');
    $('meta').innerHTML = [
      m.manager && `<div>Menajer <b>${esc(m.manager)}</b></div>`,
      m.myTeamName ? `<div>Takım <b>${esc(m.myTeamName)}</b></div>` : m.unemployed && '<div>Takım <b>Kulüpsüz</b></div>',
      m.today && `<div>Oyun tarihi <b>${esc(m.today)}</b></div>`,
      saveInfo && `<div>Kayıt saati <b>${new Date(saveInfo.mtime).toLocaleString('tr-TR', { dateStyle: 'short', timeStyle: 'short' })}</b></div>`,
      `<div>Okundu <b>${new Date().toLocaleTimeString('tr-TR')}</b></div>`,
    ].filter(Boolean).join('');
    updateCounts();
    apply(false);
    if (selected) openDetail(selected);
    if (firstLoad) { firstLoad = false; $('splash').classList.add('hide'); }
    else toast(forced && !deltas.size ? 'Kayıt yeniden okundu, değişiklik yok' : `Yeni kayıt yüklendi · ${deltas.size} oyuncu değişti`);
    forced = false;
  } else if (m.type === 'error') {
    setLoading(false); lastMtime = null; forced = false;
    setStatus('err', 'Okunamadı, tekrar denenecek');
    if (firstLoad) splash('Kayıt okunamadı, tekrar deneniyor… (' + m.message + ')');
  } else if (m.type === 'detail') {
    renderDetail(m.id, m.player);
  }
}

let saveInfo = null, forced = false, unemployed = false;

function refresh() {
  if (loading) return;
  forced = true; lastMtime = null;
  poll();
}

function setLoading(on) {
  loading = on;
  $('btnRefresh').disabled = on;
  $('btnRefresh').classList.toggle('spin', on);
}

async function poll() {
  try {
    const info = await (await fetch('/info', { cache: 'no-store' })).json();
    if (!info.exists) {
      setStatus('err', 'Kayıt bulunamadı');
      if (firstLoad) splash('Kariyer kaydı bulunamadı. Oyunda bir kariyer başlatıp kaydedin.');
      return;
    }
    if (info.mtime !== lastMtime && !loading) {
      if (lastMtime !== null && Date.now() - info.mtime < 1500) return; // oyun hâlâ yazıyor olabilir
      lastMtime = info.mtime; saveInfo = info; setLoading(true);
      setStatus('busy', 'Kayıt okunuyor…');
      if (firstLoad) splash(`Kariyer kaydı okunuyor… (${(info.size / 1048576).toFixed(1)} MB)`);
      try {
        const res = await fetch('/save', { cache: 'no-store' });
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const buf = await res.arrayBuffer();
        if (firstLoad) splash('Oyuncular analiz ediliyor…');
        const format = (res.headers.get('content-type') || '').includes('deflate-raw') ? 'deflate-raw' : '';
        worker.postMessage({ type: 'load', buf, format }, [buf]);
      } catch (err) {
        setLoading(false); lastMtime = null; forced = false;
        setStatus('err', 'Okunamadı, tekrar denenecek');
      }
    }
  } catch (e) {
    setStatus('err', 'Bağlantı yok');
  }
}

function fillSelect(id, values) {
  const s = $(id), cur = s.value;
  s.innerHTML = '<option value="">Hepsi</option>' + values.map((v) => `<option>${esc(v)}</option>`).join('');
  s.value = values.includes(cur) ? cur : '';
}

function inView(r, v) {
  switch (v) {
    case 'wonder': return (r.age ?? 99) <= 21 && (r.potential ?? 0) >= 75;
    case 'mine': return r.mine;
    case 'acad': return r.acad;
    case 'free': return r.free;
    case 'listed': return r.listed;
    case 'loan': return r.loanListed;
    case 'stars': return stars.has(r.id);
    case 'changed': return deltas.has(r.id);
    default: return true;
  }
}
function updateCounts() {
  const c = { all: 0, wonder: 0, mine: 0, acad: 0, free: 0, listed: 0, loan: 0, stars: 0, changed: 0 };
  for (const r of rows) for (const k in c) if (inView(r, k)) c[k]++;
  $('cAll').textContent = fmt(c.all); $('cWonder').textContent = fmt(c.wonder); $('cMine').textContent = fmt(c.mine);
  $('cAcad').textContent = fmt(c.acad); $('cFree').textContent = fmt(c.free);
  $('cListed').textContent = fmt(c.listed); $('cLoan').textContent = fmt(c.loan); $('cStars').textContent = fmt(c.stars); $('cChanged').textContent = c.changed ? fmt(c.changed) : '';
}

// ---------- liste ----------
function apply(resetPage = true) {
  const q = fold($('fName').value);
  const role = $('fRole').value, nat = $('fNat').value;
  const aMin = +$('fAgeMin').value || null, aMax = +$('fAgeMax').value || null;
  const rMin = +$('fRat').value || null, pMin = +$('fPot').value || null, wMax = +$('fWage').value || null;
  view = rows.filter((r) => inView(r, curView) &&
    (!q || fold(r.name).includes(q) || fold(r.club).includes(q)) &&
    (!curPos || r.pos === curPos) && (!role || r.role === role) && (!nat || r.nat === nat) &&
    (aMin == null || (r.age ?? 0) >= aMin) && (aMax == null || (r.age ?? 99) <= aMax) &&
    (rMin == null || (r.rating ?? 0) >= rMin) && (pMin == null || (r.potential ?? 0) >= pMin) &&
    (wMax == null || (r.wage ?? 0) <= wMax));
  const k = sortKey, d = sortDir;
  view.sort((a, b) => {
    const x = k === 'bm' ? +stars.has(a.id) : a[k], y = k === 'bm' ? +stars.has(b.id) : b[k];
    if (x == null && y == null) return 0; if (x == null) return 1; if (y == null) return -1;
    if (k === 'role') return (roleIdx(x) - roleIdx(y) || x.localeCompare(y, 'tr')) * d;
    return (typeof x === 'string' ? x.localeCompare(y, 'tr') : x - y) * d;
  });
  if (resetPage) { page = 0; $('tablewrap').scrollTop = 0; }
  page = Math.min(page, Math.max(0, Math.ceil(view.length / PAGE) - 1));
  renderStats();
  render();
}

function renderStats() {
  const n = view.length;
  if (!n) { $('stats').innerHTML = ''; return; }
  let sr = 0, sp = 0, young = 0, best = null;
  for (const r of view) { sr += r.rating ?? 0; sp += r.potential ?? 0; if ((r.age ?? 99) <= 21) young++; if (!best || (r.potential ?? 0) > (best.potential ?? 0)) best = r; }
  $('stats').innerHTML = `
    <div class="stat"><b>${fmt(n)}</b><span>Oyuncu</span></div>
    <div class="stat"><b style="color:${color(Math.round(sr / n))}">${(sr / n).toFixed(1)}</b><span>Ort. güç</span></div>
    <div class="stat"><b style="color:${color(Math.round(sp / n))}">${(sp / n).toFixed(1)}</b><span>Ort. potansiyel</span></div>
    <div class="stat"><b>${fmt(young)}</b><span>21 yaş altı</span></div>`;
}

function render() {
  $('thead').innerHTML = curCols().map((c) => `<th data-k="${c.k}" class="${c.num ? 'num' : ''} ${sortKey === c.k ? 'sorted' : ''}" ${c.w ? `style="width:${c.w}px"` : ''}>${c.t}${sortKey === c.k ? (sortDir < 0 ? ' ↓' : ' ↑') : ''}</th>`).join('');
  const slice = view.slice(page * PAGE, page * PAGE + PAGE);
  $('tbody').innerHTML = slice.map((r, i) => {
    const dl = deltas.get(r.id);
    const d = (v) => v ? `<span class="delta ${v > 0 ? 'up' : 'down'}">${v > 0 ? '+' : ''}${v}</span>` : '';
    const rat = r.rating ?? 0, pot = r.potential ?? 0;
    return `<tr data-id="${esc(r.id)}" class="${r.mine ? 'mine' : ''} ${selected === r.id ? 'sel' : ''}">
      <td><span class="bm ${stars.has(r.id) ? 'on' : ''}" data-bm="${esc(r.id)}" title="Takip listesine ekle">★</span></td>
      <td><div class="who"><div class="av" style="background:${color(pot)}">${esc(initials(r.name))}</div>
        <div><div class="n">${esc(r.name)}${r.acad ? '<span class="tag">AKADEMİ</span>' : ''}${r.listed ? '<span class="tag sale">SATILIK</span>' : r.loanListed ? '<span class="tag loan">KİRALIK</span>' : ''}</div><div class="c">${esc(r.club || 'Kulüpsüz')}</div></div></div></td>
      <td class="num">${r.age ?? '–'}</td>
      <td><span class="pos ${posCls(r.pos)}">${esc(r.role || r.pos)}</span></td>
      <td>${esc(r.nat)}</td>
      <td class="num">${ovr(r.rating)}${d(dl && dl.dr)}</td>
      <td><div class="grow"><div class="track"><i class="p" style="width:${pot}%"></i><i class="r" style="width:${rat}%"></i></div><b style="color:${color(pot)}">${r.potential ?? ''}</b>${d(dl && dl.dp)}</div></td>
      <td class="num" style="color:${r.gap >= 20 ? 'var(--g1)' : r.gap >= 10 ? 'var(--text)' : 'var(--muted)'}">${r.gap > 0 ? '+' + r.gap : r.gap}</td>
      ${curView === 'listed' ? `<td class="num">~${money(r.asking)}</td>` : ''}
      <td class="num">${money(r.value)}</td>
      <td class="num">${money(r.wage)}</td></tr>`;
  }).join('');
  const pages = Math.max(1, Math.ceil(view.length / PAGE));
  $('count').textContent = `${fmt(view.length)} oyuncu`;
  $('page').textContent = `${page + 1} / ${pages}`;
  const empty = rows.length && !view.length;
  $('empty').className = 'empty' + (empty ? ' show' : '');
  $('empty').textContent = curView === 'stars' ? 'Takip listeniz boş. Bir oyuncunun yanındaki ★ işaretine tıklayarak ekleyin.'
    : curView === 'mine' && unemployed ? 'Şu an bir kulübün yok. Bir takımla anlaşınca kadron burada görünecek.'
    : curView === 'free' ? 'Şu an kulüpsüz oyuncu yok.'
    : curView === 'listed' ? 'Şu an transfer listesinde oyuncu yok.'
    : curView === 'loan' ? 'Şu an kiralık listesinde oyuncu yok. Bir kulüp oyuncusunu kiralığa çıkarınca burada görünecek.'
    : curView === 'changed' ? 'Henüz değişen oyuncu yok. Oyunda ilerleyip kaydettikçe burada görünecek.' : 'Filtrelere uyan oyuncu bulunamadı.';
}

// ---------- detay ----------
function openDetail(id) { selected = id; worker.postMessage({ type: 'detail', id }); }
function closeDetail() { selected = null; $('detail').classList.remove('open'); render(); }

function ring(v, label) {
  const c = 2 * Math.PI * 26, p = Math.max(0, Math.min(100, v ?? 0)) / 100;
  return `<div class="ring"><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="26" stroke="#ffffff14" stroke-width="6"/>
    <circle cx="32" cy="32" r="26" stroke="${color(v)}" stroke-width="6" stroke-dasharray="${c * p} ${c}" transform="rotate(-90 32 32)"/>
    <text x="32" y="38" text-anchor="middle" fill="#e9eef5" stroke="none" font-size="18" font-weight="800">${v ?? '–'}</text></svg><div class="lbl">${label}</div></div>`;
}

function radar(all, gk) {
  const axes = (gk ? RADAR_GK : RADAR).map(([l, ks]) => {
    const vs = ks.map((k) => all[k]).filter((x) => typeof x === 'number');
    return [l, vs.length ? Math.round(vs.reduce((a, b) => a + b, 0) / vs.length) : 0];
  });
  const cx = 150, cy = 130, R = 92, n = axes.length;
  const pt = (i, r) => { const a = -Math.PI / 2 + (i * 2 * Math.PI) / n; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; };
  let grid = '';
  for (const f of [0.25, 0.5, 0.75, 1]) grid += `<polygon points="${axes.map((_, i) => pt(i, R * f).join(',')).join(' ')}" stroke="#ffffff12" stroke-width="1"/>`;
  const spokes = axes.map((_, i) => `<line x1="${cx}" y1="${cy}" x2="${pt(i, R)[0]}" y2="${pt(i, R)[1]}" stroke="#ffffff10" stroke-width="1"/>`).join('');
  const shape = axes.map(([, v], i) => pt(i, (R * v) / 100).join(',')).join(' ');
  const labels = axes.map(([l, v], i) => {
    const [x, y] = pt(i, R + 22);
    return `<text x="${x}" y="${y}" text-anchor="middle" fill="#8592a6" stroke="none" font-size="11">${l}</text><text x="${x}" y="${y + 13}" text-anchor="middle" fill="${color(v)}" stroke="none" font-size="12" font-weight="700">${v}</text>`;
  }).join('');
  return `<svg viewBox="0 0 300 260">${grid}${spokes}<polygon points="${shape}" fill="#4cb86a" fill-opacity=".2" stroke="#4cb86a" stroke-width="2"/>
    ${axes.map(([, v], i) => { const [x, y] = pt(i, (R * v) / 100); return `<circle cx="${x}" cy="${y}" r="3" fill="#e9eef5" stroke="none"/>`; }).join('')}${labels}</svg>`;
}

function attrRow(label, v) {
  return `<div class="attr"><span>${esc(label)}</span><b style="color:${color(v)}">${v}</b><div class="bar"><i style="width:${Math.max(0, Math.min(100, v))}%;background:${color(v)}"></i></div></div>`;
}

function renderDetail(id, p) {
  const el = $('detail');
  if (!p) { el.classList.remove('open'); return; }
  const r = rows.find((x) => x.id === id) || {};
  const ap = p.abilityProfile || {};
  const all = Object.assign({}, ap.values || {}, ap.components || {});
  const gk = r.pos === 'GK';
  const used = new Set();
  let groups = '';
  const order = gk ? [GROUPS[3], GROUPS[0], GROUPS[2], GROUPS[1]] : GROUPS;
  for (const [title, keys] of order) {
    const items = keys.filter((k) => k in all);
    items.forEach((k) => used.add(k));
    if (items.length) groups += `<div class="dsec"><h3>${title}</h3>${items.map((k) => attrRow(LABELS[k] || k, all[k])).join('')}</div>`;
  }
  const rest = Object.keys(all).filter((k) => !used.has(k));
  if (rest.length) groups += `<div class="dsec"><h3>Diğer</h3>${rest.map((k) => attrRow(LABELS[k] || k, all[k])).join('')}</div>`;
  const extra = Object.entries(p).filter(([k]) => !KNOWN.has(k))
    .map(([k, v]) => `<div>${esc(k)}</div><div>${esc(typeof v === 'object' ? JSON.stringify(v) : v)}</div>`).join('');
  const wf = r.weakFoot != null ? '★'.repeat(Math.max(0, Math.min(5, r.weakFoot))) + '☆'.repeat(Math.max(0, 5 - r.weakFoot)) : '–';
  const gap = (p.potential ?? 0) - (p.rating ?? 0);
  el.innerHTML = `<div class="dwrap">
    <div class="dhead" style="--hc:${color(p.potential)}">
      <button class="dclose" id="dclose">✕</button>
      <h2 class="dname">${esc(p.name)}</h2>
      <div class="dsub"><span class="pos ${posCls(r.pos)}">${esc(r.role || r.pos || '')}</span> &nbsp;${esc(r.club || 'Kulüpsüz')} · ${esc(r.nat || '')}</div>
      <div class="rings">${ring(p.rating, 'Güç')}${ring(p.potential, 'Potansiyel')}
        <div class="ring"><svg viewBox="0 0 64 64"><text x="32" y="40" text-anchor="middle" fill="${gap > 0 ? '#4cb86a' : '#8592a6'}" stroke="none" font-size="22" font-weight="800">${gap > 0 ? '+' : ''}${gap}</text></svg><div class="lbl">Gelişim</div></div></div>
    </div>
    ${Object.keys(all).length ? `<div class="dsec"><h3>Profil</h3><div class="radar">${radar(all, gk)}</div></div>` : ''}
    <div class="dsec"><h3>Bilgiler</h3><div class="facts">
      <div class="fact"><span>Yaş</span><b>${r.age ?? '–'}</b></div>
      <div class="fact"><span>Boy</span><b>${r.height ? r.height + ' cm' : '–'}</b></div>
      <div class="fact"><span>Ayak</span><b>${r.foot === 'L' ? 'Sol' : r.foot === 'R' ? 'Sağ' : esc(r.foot || '–')}</b></div>
      <div class="fact"><span>Zayıf ayak</span><b style="color:var(--warn)">${wf}</b></div>
      <div class="fact"><span>Değer</span><b>${money(r.value)}</b></div>
      ${r.listed ? `<div class="fact"><span>İstenen bonservis</span><b>~${money(r.asking)}</b><small>tahmini, pazarlıkta ±%5</small></div>` : ''}
      ${r.clause != null ? `<div class="fact"><span>Serbest kalma bedeli</span><b>${money(r.clause)}</b></div>` : ''}
      <div class="fact"><span>Sözleşme bitişi</span><b>${p.contractEnd ? esc(new Date(p.contractEnd).toLocaleDateString('tr-TR')) : '–'}</b></div>
      <div class="fact"><span>Maaş</span><b>${r.wage != null ? '€' + fmt(r.wage) + ' /hf' : '–'}</b>${r.wage != null ? `<small>yıllık ${money(r.wage * 52)}</small>` : ''}</div>
      <div class="fact"><span>Potansiyele ulaşma</span><b>${r.reach != null ? '%' + Math.round(r.reach * 100) : '–'}</b></div>
    </div></div>
    ${groups || '<div class="dsec"><div class="dsub">Bu oyuncu için ayrıntılı yetenek verisi yok.</div></div>'}
    <details class="raw"><summary>Tüm kayıt bilgileri</summary><div class="kv">${extra}</div></details>
  </div>`;
  $('dclose').onclick = closeDetail;
  el.classList.add('open');
  render();
}

// ---------- olaylar ----------
$('nav').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  for (const x of $('nav').children) x.classList.toggle('on', x === b);
  curView = b.dataset.view;
  $('viewTitle').textContent = VIEWS[curView][0]; $('viewSub').textContent = VIEWS[curView][1];
  if (curView === 'changed') { sortKey = 'chg'; sortDir = -1; }
  else if (sortKey === 'asking' && curView !== 'listed') { sortKey = 'potential'; sortDir = -1; }
  apply();
});
$('posSeg').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  for (const x of $('posSeg').children) x.classList.toggle('on', x === b);
  curPos = b.dataset.pos; apply();
});
$('btnRefresh').onclick = refresh;
$('btnAdv').onclick = () => { $('adv').classList.toggle('open'); $('btnAdv').classList.toggle('on'); };
$('thead').addEventListener('click', (e) => {
  const th = e.target.closest('th'); if (!th) return;
  const k = th.dataset.k;
  if (sortKey === k) sortDir = -sortDir; else { sortKey = k; sortDir = ['name', 'nat', 'role'].includes(k) ? 1 : -1; }
  apply();
});
$('tbody').addEventListener('click', (e) => {
  const s = e.target.closest('[data-bm]');
  if (s) {
    const id = s.dataset.bm;
    if (stars.has(id)) { stars.delete(id); toast('Takip listesinden çıkarıldı'); } else { stars.add(id); toast('Takip listesine eklendi'); }
    localStorage.setItem('wlfStars', JSON.stringify([...stars]));
    updateCounts(); if (curView === 'stars') apply(false); else render();
    return;
  }
  const tr = e.target.closest('tr'); if (tr) openDetail(tr.dataset.id);
});
let deb;
for (const id of ['fName', 'fAgeMin', 'fAgeMax', 'fRat', 'fPot', 'fWage'])
  $(id).addEventListener('input', () => { clearTimeout(deb); deb = setTimeout(apply, 180); });
for (const id of ['fRole', 'fNat']) $(id).addEventListener('change', () => apply());
$('btnReset').onclick = () => {
  for (const id of ['fName', 'fAgeMin', 'fAgeMax', 'fRat', 'fPot', 'fWage', 'fRole', 'fNat']) $(id).value = '';
  apply();
};
$('prev').onclick = () => { if (page > 0) { page--; render(); $('tablewrap').scrollTop = 0; } };
$('next').onclick = () => { if ((page + 1) * PAGE < view.length) { page++; render(); $('tablewrap').scrollTop = 0; } };
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && selected) closeDetail();
  if ((e.ctrlKey && e.key === 'f') || (e.key === '/' && document.activeElement.tagName !== 'INPUT')) { e.preventDefault(); $('fName').focus(); }
});
