/* Reads labelled segments from PhysioNet through its LightWAVE server. Needs physionet-index.js. */
(function (root) {
  'use strict';
  const URL_ = 'https://physionet.org/lightwave/server?', cache = new Map();
  const fsOf = (db, rec) => db.records[rec][1];
  const signals = (db, rec) => db.sets[db.records[rec][3]]; // [name, ticks per sample, unit]
  // Windows of len seconds that carry the label. Point labels (beats) and short intervals are centered.
  // Long intervals give several windows. The order takes one window from each interval in turn.
  function windows(db, label, len, per = 5) {
    const L = db.labels.find(l => l[0] === label), rounds = []; if (!L) return [];
    for (const [rec, a, b] of L[1]) {
      const f = fsOf(db, rec), total = db.records[rec][2], n = Math.round(len * f); if (n < 1 || n > total) continue;
      const point = a === b, full = !point && b - a >= n, k = full ? Math.min(per, Math.floor((b - a) / n)) : 1;
      for (let j = 0; j < k; j++) {
        let s = full ? Math.floor(a + (b - a - n) * (k === 1 ? 0 : j / (k - 1))) : Math.round((a + b) / 2 - n / 2);
        s = Math.max(0, Math.min(total - n, s));
        (rounds[j] = rounds[j] || []).push({ rec, start: s, n, cover: point ? 'beat' : full ? 'full' : 'part', dur: (b - a) / f });
      }
    }
    // Within a round, alternate between records.
    for (const r of rounds) if (r) { const seen = {}; r.forEach(w => { w.k = seen[w.rec] = (seen[w.rec] || 0) + 1; }); r.sort((p, q) => p.k - q.k); }
    const all = rounds.flat(), part = all.filter(w => w.cover === 'part'); return all.filter(w => w.cover !== 'part').concat(part);
  }
  async function get(params) {
    const url = URL_ + params.map(([k, v]) => k + '=' + encodeURIComponent(v)).join('&');
    if (cache.has(url)) return cache.get(url);
    let r;
    try { r = await fetch(url, { signal: AbortSignal.timeout ? AbortSignal.timeout(60000) : undefined }); } catch (e) { throw new Error('PhysioNet did not answer. Check the internet connection and try again.'); }
    if (!r.ok) throw new Error('PhysioNet answered with error ' + r.status + '. Try again later.');
    const d = await r.json(); if (cache.size > 60) cache.delete(cache.keys().next().value); cache.set(url, d); return d;
  }
  // Returns { fs, ch: [{ name, unit, y, gaps }] } in physical units. Missing samples hold the previous value.
  async function load(db, w, names) {
    const f = fsOf(db, w.rec), all = signals(db, w.rec), tps = names.map(n => (all.find(s => s[0] === n) || [])[1]);
    if (!names.length) throw new Error('Select at least one signal.');
    if (tps.includes(undefined)) throw new Error('This record does not have every selected signal.');
    if (tps.some(t => t !== tps[0])) throw new Error('The selected signals have different sampling rates. Select one rate at a time.');
    const T = tps[0], edf = db.seconds || /\.edf$/.test(db.records[w.rec][0]), start = Math.floor(w.start / T) * T, want = Math.floor(w.n / T), got = names.map(() => []);
    if (want < 2) throw new Error('This signal is sampled too slowly for this length.');
    const meta = [];
    while (got[0].length < want) {
      const t = start + got[0].length * T, left = (want - got[0].length) * T;
      // EDF records can only be read from a frame boundary: 30 s in Sleep-EDF, 1 s in the others.
      const q = edf ? (db.db.startsWith('sleep-edfx') ? 30 : 1) : 0, sec = q ? Math.floor(t / f / q) * q : 0;
      const t0 = q ? Math.round(sec * f) : t, dt = q ? Math.min(90, Math.ceil((t + left - t0) / f / q) * q) : Math.min(100, Math.max(1, Math.ceil(left / f)));
      const d = await get([['action', 'fetch'], ['db', db.db], ['record', db.records[w.rec][0]], ...names.map(n => ['signal', n]), ['t0', q ? sec : 's' + t], ['dt', dt]]);
      const S = d.fetch && d.fetch.signal; if (!S) throw new Error('PhysioNet returned no data for this segment.');
      let add = Infinity;
      const vals = names.map((n, i) => {
        const s = S.find(x => x.name === n); if (!s || s.t0 !== t0) throw new Error('PhysioNet returned an unexpected segment.');
        meta[i] = s; let v = 0; const o = s.samp.map(x => v += x).slice((t - t0) / T); add = Math.min(add, o.length); return o;
      });
      if (!(add > 0) || (add === 1 && want - got[0].length > 1)) throw new Error('PhysioNet returned fewer samples than requested.');
      vals.forEach((v, i) => { for (let k = 0; k < add; k++) got[i].push(v[k]); });
    }
    return { fs: f / T, start, ch: names.map((name, i) => {
      const m = meta[i]; let gaps = 0, last = null; const raw = got[i].slice(0, want), y = raw.map(v => { if (v === -32768) { gaps++; return last; } return last = (v - m.base) / m.gain; });
      const first = y.find(v => v !== null); if (first === undefined) throw new Error(name + ' has no valid samples here. Choose another segment.');
      for (let k = 0; k < y.length && y[k] === null; k++) y[k] = first;
      return { name: name.trim().replace(/,$/, ''), unit: m.units || 'mV', y, gaps, gain: m.gain, base: m.base };
    }) };
  }
  const api = { windows, load, signals, fsOf };
  if (typeof module === 'object') module.exports = api; else root.PN = api;
})(this);
