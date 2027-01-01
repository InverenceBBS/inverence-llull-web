(() => {
const T = JSON.parse(document.getElementById('i18n').textContent);
const NS = 'http://www.w3.org/2000/svg', $ = s => document.querySelector(s);
const nf = new Intl.NumberFormat(T.locale, {maximumFractionDigits: 0, useGrouping: 'always'});
const n2 = new Intl.NumberFormat(T.locale, {minimumFractionDigits: 2, maximumFractionDigits: 2});
const eur = s => T.locale === 'es-ES' ? s + '\u00a0€' : '€' + s;
const money = k => eur(nf.format(Math.round(k) * 1000));
const el = (tag, at = {}, parent, text) => {
  const e = ['svg','g','rect','path','line','text','circle'].includes(tag) ? document.createElementNS(NS, tag) : document.createElement(tag);
  for (const k in at) e.setAttribute(k, at[k]);
  if (text != null) e.textContent = text;
  if (parent) parent.append(e);
  return e;
};

/* ---------- 1. A year of sales. All figures are invented. ---------- */
const KEYS = ['base', 'season', 'search', 'online', 'tv'];
const wob = (i, s) => Math.sin(i * 12.9898 + s) * 43758.5453 % 1;
let carry = 0;
const weeks = Array.from({length: 52}, (_, i) => {
  const flight = (i >= 6 && i < 11) || (i >= 19 && i < 23) || (i >= 35 && i < 40) || (i >= 45 && i < 49);
  carry = carry * .68 + (flight ? 34 : 0);                       // advertising keeps working after it ends
  const promo = [2, 25, 26, 46, 50].includes(i) ? 48 : 0;
  return {
    base: 196 + i * .5 + wob(i, 1) * 7,
    season: 26 + 20 * Math.cos((i - 50) / 52 * 2 * Math.PI) + promo + wob(i, 2) * 4,
    search: 27 + carry * .09 + wob(i, 3) * 4,
    online: 40 + 13 * Math.sin(i / 4.4) + wob(i, 4) * 5,
    tv: carry
  };
});
const sum = w => KEYS.reduce((a, k) => a + w[k], 0);
const box = $('#year'), tip = $('#tip');
let split = false, chosen = null;

function drawYear() {
  const W = box.clientWidth, small = W < 620, H = small ? 300 : 400, L = T.k.length > 1 ? 56 : 44, B = 26, P = 8;
  const from = small ? 26 : 0, data = weeks.slice(from), max = 500;
  const step = (W - L) / data.length, bw = Math.min(24, Math.max(4, step - (small ? 4 : 7)));
  const y = v => H - B - v / max * (H - B - P);
  box.querySelector('svg')?.remove();
  const svg = el('svg', {viewBox: `0 0 ${W} ${H}`, role: 'group', 'aria-label': T.chartLabel});
  for (let v = 0; v <= max; v += 100) {
    el('line', {class: 'grid', x1: L, x2: W, y1: y(v), y2: y(v)}, svg);
    el('text', {x: L - 8, y: y(v) + 4, 'text-anchor': 'end'}, svg, v ? v + T.k : '0');
  }
  data.forEach((w, j) => {
    const i = j + from, x = L + j * step, g = el('g', {class: 'wk', 'data-i': i}, svg);
    el('rect', {class: 'hit', x, y: P, width: step, height: H - B - P}, g);
    let acc = 0;
    const parts = KEYS.filter(k => w[k] > 3);
    parts.forEach((k, n) => {
      const y0 = y(acc), y1 = y(acc += w[k]), last = n === parts.length - 1, gap = n ? 2 : 0;
      const h = Math.max(1, y0 - y1 - gap), bx = x + (step - bw) / 2, r = last ? Math.min(3, bw / 2, h) : 0;
      el('path', {class: 'seg-r', style: `--c:var(--${k})`,
        d: `M${bx} ${y1 + h}V${y1 + r}q0 ${-r} ${r} ${-r}H${bx + bw - r}q${r} 0 ${r} ${r}V${y1 + h}z`}, g);
    });
    if (i % 13 === 0) el('text', {x: x + 1, y: H - 6}, svg, T.week + ' ' + (i + 1));
  });
  svg.addEventListener('pointermove', e => { const g = e.target.closest('.wk'); g ? show(+g.dataset.i) : hide(); });
  svg.addEventListener('pointerdown', e => { const g = e.target.closest('.wk'); if (g) show(+g.dataset.i); });
  svg.addEventListener('pointerleave', hide);
  box.prepend(svg);
  box.classList.toggle('is-total', !split);
}
function show(i) {
  chosen = i;
  box.querySelectorAll('.wk').forEach(g => g.classList.toggle('on', +g.dataset.i === i));
  tip.replaceChildren(); tip.hidden = false;
  el('div', {class: 'h'}, tip, T.week + ' ' + (i + 1));
  const row = (v, name, c) => { const d = el('div', {}, tip); el('b', {}, d, money(v)); if (c) el('i', {style: `--c:var(--${c})`}, d); el('span', {}, d, name); };
  if (split) [...KEYS].reverse().forEach(k => row(weeks[i][k], T.series[k], k));
  row(KEYS.reduce((a, k) => a + Math.round(weeks[i][k]), 0), T.total);
  const g = box.querySelector(`.wk[data-i="${i}"] .hit`).getBoundingClientRect(), b = box.getBoundingClientRect();
  const x = g.right - b.left + 10;
  tip.style.transform = `translate(${Math.max(0, x + tip.offsetWidth > b.width ? g.left - b.left - tip.offsetWidth - 10 : x)}px,8px)`;
}
function hide() { tip.hidden = true; chosen = null; box.querySelectorAll('.on').forEach(g => g.classList.remove('on')); }
box.addEventListener('keydown', e => {
  const first = box.clientWidth < 620 ? 26 : 0;
  if (e.key === 'Escape') return hide();
  if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
  e.preventDefault();
  show(Math.min(51, Math.max(first, chosen == null ? first : chosen + (e.key === 'ArrowRight' ? 1 : -1))));
});
box.addEventListener('blur', hide);
function setSplit(v) {
  split = v; box.classList.toggle('is-total', !v);
  $('#legend').style.opacity = v ? 1 : 0; $('#legend').setAttribute('aria-hidden', !v);
  $('#b-total').setAttribute('aria-pressed', !v); $('#b-split').setAttribute('aria-pressed', v);
  if (chosen != null) show(chosen);
}
let auto;
$('#b-total').onclick = () => { clearTimeout(auto); setSplit(false); };
$('#b-split').onclick = () => { clearTimeout(auto); setSplit(true); };
drawYear(); setSplit(false);
if (matchMedia('(prefers-reduced-motion: reduce)').matches) setSplit(true);
else new IntersectionObserver((list, o) => {      // show the total first, then what drove it, once it is on screen
  if (!list.some(x => x.isIntersecting)) return;
  o.disconnect(); auto = setTimeout(() => setSplit(true), 1200);
}, {threshold: .4}).observe(box);

const body = $('#year-table tbody');
for (let q = 0; q < 52; q += 4) {
  const tr = el('tr', {}, body), s = k => weeks.slice(q, q + 4).reduce((a, w) => a + Math.round(w[k]), 0);
  el('th', {scope: 'row'}, tr, `${T.weeks} ${q + 1}–${q + 4}`);
  [...KEYS].reverse().forEach(k => el('td', {}, tr, money(s(k))));
  el('td', {}, tr, money(KEYS.reduce((a, k) => a + s(k), 0)));
}

/* ---------- 2. Budget simulator. Invented response curves. ---------- */
const CH = {tv: {a: 260, k: 45, now: 60}, online: {a: 240, k: 45, now: 25}, search: {a: 130, k: 22, now: 15}};
const ids = Object.keys(CH), MAX = 100;
const f = (c, x) => CH[c].a * (1 - Math.exp(-x / CH[c].k)), next = (c, x) => CH[c].a / CH[c].k * Math.exp(-x / CH[c].k);
const plan = Object.fromEntries(ids.map(c => [c, CH[c].now]));
const media = p => ids.reduce((a, c) => a + f(c, p[c]), 0), today = media(plan);
const VW = 320, VH = 150, px = x => x / MAX * VW, py = v => VH - 1 - v / 250 * (VH - 10);
ids.forEach(c => {
  const svg = el('svg', {viewBox: `0 0 ${VW} ${VH}`, 'aria-hidden': 'true', style: `--c:var(--${c})`}, $(`#p-${c} .plot`));
  const pts = (to) => Array.from({length: 61}, (_, i) => `${px(i / 60 * to)} ${py(f(c, i / 60 * to))}`).join('L');
  el('line', {class: 'grid', x1: 0, x2: VW, y1: VH - 1, y2: VH - 1}, svg);
  CH[c].wash = el('path', {class: 'wash'}, svg); CH[c].pts = pts;
  el('path', {class: 'curve', d: 'M' + pts(MAX)}, svg);
  CH[c].dot = el('circle', {class: 'dot', r: 7}, svg);
  $(`#s-${c}`).addEventListener('input', e => { plan[c] = +e.target.value; paint(); });
});
function paint() {
  ids.forEach(c => {
    const x = plan[c], s = $(`#s-${c}`);
    s.value = x; s.setAttribute('aria-valuetext', money(x));
    $(`#p-${c} output`).textContent = money(x);
    $(`#p-${c} .next b`).textContent = eur(n2.format(next(c, x)));
    CH[c].dot.setAttribute('cx', px(x)); CH[c].dot.setAttribute('cy', py(f(c, x)));
    CH[c].wash.setAttribute('d', `M${px(0)} ${VH - 1}L${CH[c].pts(x)}L${px(x)} ${VH - 1}z`);
  });
  const spend = ids.reduce((a, c) => a + plan[c], 0), d = Math.round(media(plan)) - Math.round(today);
  $('#r-spend').textContent = money(spend);
  $('#r-sales').textContent = money(media(plan));
  $('#r-diff').textContent = (d > 0 ? '+' : d < 0 ? '−' : '') + money(Math.abs(d));
}
function glide(to) {
  const a = {...plan}, t0 = performance.now(), ms = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 600;
  const tick = t => {
    const p = Math.min(1, Math.max(0, (t - t0) / ms)), e = 1 - (1 - p) ** 3;
    ids.forEach(c => plan[c] = p === 1 ? to[c] : Math.round(a[c] + (to[c] - a[c]) * e));
    paint(); if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
$('#best').onclick = () => {                     // give each €1,000 to the channel that returns most
  let left = ids.reduce((a, c) => a + plan[c], 0); const to = {tv: 0, online: 0, search: 0};
  while (left-- > 0) { const c = ids.filter(c => to[c] < MAX).sort((m, n) => next(n, to[n]) - next(m, to[m]))[0]; to[c]++; }
  glide(to);
};
$('#reset').onclick = () => glide(Object.fromEntries(ids.map(c => [c, CH[c].now])));
paint();

/* ---------- 3. Ask demo. Same invented model; the forecast range is invented too. ---------- */
const now = Object.fromEntries(ids.map(c => [c, CH[c].now])), K = 1000;
const fill = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => o[k]);
function pairs(parent, a, b) {                   // today against the scenario, one row per channel
  const max = Math.max(...ids.flatMap(c => [a[c], b[c]]));
  const key = el('p', {class: 'key'}, parent);
  [['k0', T.ask.before], ['k1', T.ask.after]].forEach(([c, t]) => { el('i', {class: c}, key); el('span', {}, key, t); });
  ids.forEach(c => {
    const r = el('div', {class: 'pair', style: `--c:var(--${c})`}, parent);
    el('span', {class: 'n'}, r, T.series[c]);
    [[a[c], 'k0'], [b[c], 'k1']].forEach(([v, k]) => {
      const l = el('div', {class: 'l'}, r);
      el('i', {class: k, style: `width:${v / max * 68}%`}, l); el('span', {}, l, money(v));
    });
  });
}
function forecast(parent) {
  const n = 13, d = weeks.slice(0, n).map((w, i) => { const v = sum(w) * 1.03, e = v * (.035 + i * .004); return {v, lo: v - e, hi: v + e}; });
  const W = 460, H = 190, L = T.k.length > 1 ? 58 : 44, B = 22, x = i => L + i / (n - 1) * (W - L - 8), y = v => H - B - (v - 200) / 250 * (H - B - 8);
  const svg = el('svg', {viewBox: `0 0 ${W} ${H}`, class: 'fc', 'aria-hidden': 'true'}, parent);
  [200, 300, 400].forEach(v => { el('line', {class: 'grid', x1: L, x2: W, y1: y(v), y2: y(v)}, svg); el('text', {x: L - 8, y: y(v) + 4, 'text-anchor': 'end'}, svg, v + T.k); });
  [0, 6, 12].forEach(i => el('text', {x: x(i), y: H - 3, 'text-anchor': i ? (i === 12 ? 'end' : 'middle') : 'start'}, svg, T.week + ' ' + (i + 1)));
  el('path', {class: 'wash', style: '--c:var(--online)', d: 'M' + d.map((p, i) => `${x(i)} ${y(p.hi)}`).join('L') + 'L' + d.map((p, i) => `${x(i)} ${y(p.lo)}`).reverse().join('L') + 'z'}, svg);
  el('path', {class: 'curve', style: '--c:var(--online)', d: 'M' + d.map((p, i) => `${x(i)} ${y(p.v)}`).join('L')}, svg);
  const rule = el('line', {class: 'rule', y1: 4, y2: H - B}, svg), dot = el('circle', {class: 'dot', r: 5, style: '--c:var(--online)'}, svg);
  const out = el('p', {class: 'key'}, parent);
  const pick = i => {
    rule.setAttribute('x1', x(i)); rule.setAttribute('x2', x(i)); dot.setAttribute('cx', x(i)); dot.setAttribute('cy', y(d[i].v));
    out.textContent = fill(T.ask.point, {w: i + 1, v: money(d[i].v), lo: money(d[i].lo), hi: money(d[i].hi)});
  };
  const move = e => { const b = svg.getBoundingClientRect(); pick(Math.min(n - 1, Math.max(0, Math.round(((e.clientX - b.left) / b.width * W - L) / (W - L - 8) * (n - 1))))); };
  svg.addEventListener('pointermove', move); svg.addEventListener('pointerdown', move); pick(6);
  const t = k => money(Math.round(d.reduce((a, p) => a + p[k], 0) / 10) * 10);
  return {v: t('v'), lo: t('lo'), hi: t('hi')};
}
const per = p => Object.fromEntries(ids.map(c => [c, f(c, p[c])]));
const gain = p => Math.round(media(p)) - Math.round(today);
const ASK = {
  simulate(p) { const to = {...now, tv: 45, online: 40}; pairs(p, per(now), per(to)); return {v: money(gain(to))}; },
  optimise(p) { const to = {tv: 41, online: 38, search: 21}; pairs(p, now, to); return {v: money(gain(to))}; },
  forecast
};
function ask(k) {
  document.querySelectorAll('.asks button').forEach(b => b.setAttribute('aria-pressed', b.dataset.ask === k));
  const chart = el('div', {class: 'fig'}), v = ASK[k](chart), a = T.ask[k];
  $('#ask-q').textContent = a.q;
  $('#ask-a').replaceChildren(el('p', {class: 'big'}, null, fill(a.big, v)), el('p', {}, null, fill(a.range, v)), el('p', {class: 'cap'}, null, a.cap), chart);
}
document.querySelectorAll('.asks button').forEach(b => b.onclick = () => ask(b.dataset.ask));
ask('simulate');

/* ---------- 4. Data alone against data plus prior knowledge. Invented figures, real arithmetic. ---------- */
const PRIOR = {m: 1.9, s: .6}, TRUE = 1.7;
function drawBayes() {
  const n = +$('#hist').value, se = 9.5 / Math.sqrt(n), m = TRUE - 1.35 * se * (.35 + .65 * Math.sqrt(13 / n));
  const w = 1 / se ** 2, wp = 1 / PRIOR.s ** 2, bm = (m * w + PRIOR.m * wp) / (w + wp), bs = Math.sqrt(1 / (w + wp));
  const lo = -6.5, hi = 3.5, at = v => (Math.min(hi, Math.max(lo, v)) - lo) / (hi - lo) * 100;
  const e2 = v => (v < -.005 ? '−' : '') + eur(n2.format(Math.abs(v)));
  [['data', m, se], ['both', bm, bs]].forEach(([k, mu, sd]) => {
    const l = mu - 1.645 * sd, h = mu + 1.645 * sd, r = $('#by-' + k);
    r.querySelector('strong').textContent = l < 0 ? T.bayes.no : T.bayes.yes;
    r.querySelector('.rg').textContent = fill(T.bayes.range, {lo: e2(l), hi: e2(h)});
    r.querySelector('.bar i').style.cssText = `left:${at(l)}%;width:${at(h) - at(l)}%`;
    r.querySelector('.bar').style.setProperty('--zero', at(0) + '%');
  });
  const t = fill(n < 52 ? T.bayes.months : n === 52 ? T.bayes.year : T.bayes.years, {n: n < 52 ? Math.round(n / 4.345) : n1.format(n / 52)});
  $('#hist-out').textContent = t; $('#hist').setAttribute('aria-valuetext', t);
}
/* ---------- 5. Your price against a competitor's. Invented effects. ---------- */
const pct = v => (v > 0 ? '+' : v < 0 ? '−' : '') + n1.format(Math.abs(v)) + (T.locale === 'es-ES' ? '\u00a0%' : '%');
function drawPrice() {
  const own = +$('#price-own').value, riv = +$('#price-rival').value;
  const eo = -1.2 * own, er = .9 * riv, all = eo + er;
  [['own', own], ['rival', riv]].forEach(([k, v]) => { $('#out-' + k).textContent = pct(v); $('#price-' + k).setAttribute('aria-valuetext', pct(v)); });
  [['all', all], ['own', eo], ['rival', er]].forEach(([k, v]) => {
    const r = $('#eff-' + k), w = Math.abs(v) / 34 * 50;
    r.querySelector('b').textContent = pct(v);
    r.querySelector('i').style.cssText = `width:${w}%;left:${v < 0 ? 50 - w : 50}%`;
  });
  $('#price-say').textContent = fill(er < 0 ? T.price.lost : er > 0 ? T.price.won : T.price.level, {v: pct(Math.abs(er)).replace('+', '')});
}
const n1 = new Intl.NumberFormat(T.locale, {maximumFractionDigits: 1});
$('#hist').addEventListener('input', drawBayes); drawBayes();
['own', 'rival'].forEach(k => $('#price-' + k).addEventListener('input', drawPrice)); drawPrice();
let w0 = box.clientWidth;
addEventListener('resize', () => { if (box.clientWidth && box.clientWidth !== w0) { w0 = box.clientWidth; hide(); drawYear(); } });
})();
