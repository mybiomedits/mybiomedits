(function () {
  'use strict';
  const $ = id => document.getElementById(id), S = window.SITE, inTool = location.pathname.includes('/tools/'), root = inTool ? '../' : '';
  const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
  const home = root + 'index.html';
  const brand = el('a', { href: home }); brand.append(el('b', { textContent: S.title })); const tag = el('span', { className: 'tagline', textContent: S.intro });
  if (S.subline) tag.append(el('br'), el('small', { className: 'muted', textContent: S.subline }));
  document.body.prepend(el('header', { className: 'top' }, el('div', { className: 'wrap' }, brand, tag,
    el('nav', {}, ...[['tools', 'Tools']].map(([h, t]) => el('a', { href: home + '#' + h, textContent: t }))))));

  if (inTool) { // breadcrumb above the tool's heading
    const tool = S.tools.find(t => location.pathname.includes('/' + t.id)), here = el('span', { textContent: tool ? tool.name : document.title });
    here.setAttribute('aria-current', 'page');
    const crumbs = el('nav', { className: 'crumbs' }, el('a', { href: home, textContent: 'Home' }), el('a', { href: home + '#tools', textContent: 'Tools' }), here);
    crumbs.setAttribute('aria-label', 'Breadcrumb'); document.querySelector('main').prepend(crumbs);
  }

  // Visitor statistics (GoatCounter, no cookies), only on the real site. Events carry an action name, never user data.
  const page = location.pathname.split('/').pop().replace('.html', '') || 'index';
  if (S.goatcounter && location.hostname === 'lab.yzd.my.id') {
    window.goatcounter = { path: p => p.replace(/index\.html$/, '') };
    const s = el('script', { async: true, src: 'https://gc.zgo.at/count.js' }); s.dataset.goatcounter = `https://${S.goatcounter}.goatcounter.com/count`; document.head.append(s);
  }
  const count = (...parts) => { try { const p = parts.join('/'); window.goatcounter?.count?.({ path: p, title: p, event: true }); } catch (e) { /* statistics must never break a tool */ } };

  // Origin and license lines for generated source files. c: comment mark. data: license note for data that is not ours.
  const stamp = (c = '//', data = '') => ['Generated at lab.yzd.my.id', `Generator: https://lab.yzd.my.id/tools/${page}.html`, 'Copyright (c) 2026 YazidLab', 'SPDX-License-Identifier: MIT',
    'License text: https://lab.yzd.my.id/LICENSE.txt', ...(data ? ['The MIT license covers the code. ' + data] : [])].map(l => c + ' ' + l + '\n').join('') + '\n';

  function download(name, data, type = 'text/plain') {
    count('download', page, name.split('.').pop(), ...(page === 'filter-generator' ? [$('family').value, $('prec').value] : []));
    const u = URL.createObjectURL(new Blob([data], { type })), a = el('a', { href: u, download: name });
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 5000);
  }
  async function copy(text, btn) {
    count('copy', page);
    let ok = true;
    try { await navigator.clipboard.writeText(text); } catch (e) { ok = false; }
    const t = btn.dataset.t = btn.dataset.t || btn.textContent;
    btn.textContent = ok ? 'Copied' : 'Copy blocked, select the text'; setTimeout(() => btn.textContent = t, 1500);
  }
  const num = id => { const v = $(id).value.trim(), n = Number(v); if (v === '' || !isFinite(n)) throw new Error('Fill in every number.'); return n; };
  // Runs fn on every input and shows its errors in #err (or the given element).
  function live(ids, fn, errId = 'err', clear) {
    const go = () => { try { fn(); $(errId).textContent = ''; } catch (e) { $(errId).textContent = e.message; if (clear) clear(); } };
    ids.forEach(i => $(i).addEventListener('input', go)); go(); return go;
  }
  const css = v => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
  function ticks(a, b, n) {
    const raw = (b - a) / n, p = 10 ** Math.floor(Math.log10(raw)), s = [1, 2, 5, 10].find(k => k * p >= raw) * p, o = [];
    for (let i = Math.ceil(a / s - 1e-9); i * s <= b + s * 1e-9; i++) o.push(+(i * s).toPrecision(10)); return o;
  }
  // series: [{x:[],y:[],color?,name?}]. Long series are drawn as per-pixel min/max so peaks survive. Named series get a legend.
  // o: x and y (ranges), logx (logarithmic x axis; needs x above 0), xl and yl (labels), vline (x value), hline (y value), cursor (x value whose readings the legend shows).
  function plot(cv, series, o = {}) {
    cv._args = [series, o];
    const W = cv.clientWidth, H = cv.clientHeight, r = devicePixelRatio || 1; if (!W) return;
    if (cv.width !== Math.round(W * r)) cv.width = Math.round(W * r); if (cv.height !== Math.round(H * r)) cv.height = Math.round(H * r);
    const g = cv.getContext('2d'); g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, W, H);
    let [x0, x1] = o.x || [Infinity, -Infinity], [y0, y1] = o.y || [Infinity, -Infinity];
    for (const s of series) for (let i = 0; i < s.x.length; i++) {
      if (!o.x) { x0 = Math.min(x0, s.x[i]); x1 = Math.max(x1, s.x[i]); }
      if (!o.y && (!o.x || (s.x[i] >= x0 && s.x[i] <= x1)) && isFinite(s.y[i])) { y0 = Math.min(y0, s.y[i]); y1 = Math.max(y1, s.y[i]); }
    }
    if (!isFinite(x0) || !isFinite(x1)) return; if (x0 === x1) x1 = x0 + 1;
    if (!isFinite(y0)) { y0 = 0; y1 = 1; } if (y0 === y1) { y0 -= 1; y1 += 1; }
    if (!o.y) { const m = (y1 - y0) * .06; y0 -= m; y1 += m; }
    const L = 62, R = W - 14, T = 26, B = H - 40, lx = o.logx && x0 > 0, X = v => L + (lx ? Math.log(Math.max(v, 1e-300) / x0) / Math.log(x1 / x0) : (v - x0) / (x1 - x0)) * (R - L), Y = v => B - (v - y0) / (y1 - y0) * (B - T);
    g.font = '12px ' + css('--ui'); g.strokeStyle = css('--line'); g.fillStyle = css('--muted'); g.lineWidth = 1;
    const line = (a, b, c, d) => { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); };
    g.textAlign = 'center'; const decades = Math.log10(x1 / x0), logTicks = () => { const o = []; for (let k = Math.floor(Math.log10(x0)); k <= Math.log10(x1); k++) for (const m of (R - L) / decades > 150 ? [1, 2, 5] : (R - L) / decades > 80 ? [1, 3] : [1]) { const t = +(m * 10 ** k).toPrecision(3); if (t >= x0 && t <= x1) o.push(t); } return o; };
    for (const t of lx ? logTicks() : ticks(x0, x1, Math.max(2, W / 110))) { line(X(t), T, X(t), B); g.fillText(t, Math.min(X(t), W - 16), B + 15); }
    g.textAlign = 'right'; for (const t of ticks(y0, y1, 5)) { line(L, Y(t), R, Y(t)); g.fillText(Math.abs(t) >= 1e6 ? t.toExponential(1) : t, L - 6, Y(t) + 4); }
    g.textAlign = 'center'; g.fillText(o.xl || '', (L + R) / 2, H - 7); g.textAlign = 'left'; g.fillText(o.yl || '', L, 16);
    const val = v => isFinite(v) ? +v.toPrecision(5) : '---', inX = v => Number.isFinite(v) && v >= x0 && v <= x1, cur = inX(o.cursor) ? o.cursor : null;
    let tx = L + (o.yl ? g.measureText(o.yl).width + 14 : 0);
    for (const s of series) if (s.name) {
      g.fillStyle = css(s.color || '--accent'); g.fillRect(tx, 10, 12, 4); let t = s.name;
      if (cur !== null) { let a = 0, b = s.x.length - 1; while (b - a > 1) { const m = a + b >> 1; if (s.x[m] <= cur) a = m; else b = m; } const k = s.x[b] - cur < cur - s.x[a] ? b : a; t += ': ' + (s.x[k] === undefined || Math.abs(s.x[k] - cur) > (x1 - x0) / 50 ? '---' : val(s.y[k])); }
      g.fillStyle = css('--fg'); g.fillText(t, tx + 17, 16); tx += g.measureText(t).width + 31;
    }
    if (cur !== null) { const t = 'x = ' + val(cur), w = g.measureText(t).width; if (tx + w < R) { g.fillStyle = css('--fg'); g.fillText(t, R - w, 16); } }
    g.save(); g.beginPath(); g.rect(L, T, R - L, B - T); g.clip(); g.lineWidth = 1.5; g.lineJoin = 'round';
    for (const s of series) {
      g.strokeStyle = css(s.color || '--accent'); g.beginPath(); let px = null, lo, hi, last, pen = false;
      const flush = () => { if (px === null) return; pen ? g.lineTo(px, lo) : g.moveTo(px, lo); pen = true; if (hi !== lo) g.lineTo(px, hi); if (last !== hi) g.lineTo(px, last); };
      for (let i = 0; i < s.x.length; i++) {
        if (s.x[i + 1] < x0 || s.x[i - 1] > x1 || (lx && s.x[i] <= 0) || !isFinite(s.y[i])) continue;
        const exact = X(s.x[i]), p = s.x.length > W ? Math.round(exact) : exact, y = Y(Math.max(-1e30, s.y[i]));
        if (p !== px) { flush(); px = p; lo = hi = last = y; } else { lo = Math.min(lo, y); hi = Math.max(hi, y); last = y; }
      }
      flush(); g.stroke();
    }
    g.restore();
    const px = v => Math.min(R, Math.max(L, X(v))), py = v => Math.min(B, Math.max(T, Y(v)));
    g.strokeStyle = g.fillStyle = css('--fg'); g.lineWidth = 1;
    if (inX(o.vline)) { g.setLineDash([2, 4]); line(px(o.vline), T, px(o.vline), B); }
    if (Number.isFinite(o.hline)) { // at the edge with an arrow when the value is outside the range
      const t = (o.hline > y1 ? '↑ ' : o.hline < y0 ? '↓ ' : '') + val(o.hline), w = g.measureText(t).width, h = py(o.hline);
      g.setLineDash([7, 4]); line(L, h, R, h); const ty = h - T < 20 ? h + 4 : h - 20; g.fillStyle = css('--panel'); g.fillRect(R - w - 10, ty, w + 8, 16); g.fillStyle = css('--fg'); g.textAlign = 'left'; g.fillText(t, R - w - 6, ty + 12);
    }
    g.setLineDash([]); if (cur !== null) { g.strokeStyle = css('--muted'); line(px(cur), T, px(cur), B); }
    cv._map = { x: p => lx ? x0 * (x1 / x0) ** ((p - L) / (R - L)) : x0 + (p - L) / (R - L) * (x1 - x0), y: p => y0 + (B - Math.min(B, Math.max(T, p))) / (B - T) * (y1 - y0), Y: py };
  }
  // Hovering over one of the canvases shows the readings at that x position in all of them.
  function link(list) {
    const at = x => list.forEach(c => { if (c._args) { c._args[1].cursor = x; plot(c, ...c._args); } });
    for (const c of list) { c.onpointermove = e => c._map && at(c._map.x(e.offsetX)); c.onpointerleave = () => at(null); }
  }
  const redraw = () => document.querySelectorAll('canvas').forEach(c => c._args && plot(c, ...c._args));
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(redraw, 100); });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', redraw);
  // Parses CSV text into { names, cols }. Decimal comma is accepted when ';' or tab separates columns.
  function parseCSV(text) {
    const rows = text.split(/\r?\n/).filter(l => l.trim() && !l.startsWith('#')); if (!rows.length) throw new Error('The file is empty.');
    const sep = [';', '\t', ','].find(s => rows[0].includes(s)), cell = v => Number(sep !== ',' ? v.trim().replace(',', '.') : v.trim());
    const split = l => (sep ? l.split(sep) : l.trim().split(/\s+/));
    const first = split(rows[0]), head = first.some(v => v.trim() === '' || isNaN(cell(v)));
    if (head) rows.shift();
    const cols = first.map(() => []); let bad = 0;
    for (const l of rows) { const v = split(l), n = first.map((_, i) => v[i] === undefined || !v[i].trim() ? NaN : cell(v[i])); if (n.some(k => !isFinite(k))) { bad++; continue; } n.forEach((k, i) => cols[i].push(k)); }
    if (!cols[0].length) throw new Error('No numeric rows found.');
    return { names: first.map((v, i) => head ? v.trim() : 'column ' + (i + 1)), cols, bad };
  }
  window.Lab = { $, el, download, copy, num, live, count, stamp, plot, link, parseCSV, css };
})();
