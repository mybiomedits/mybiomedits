/* Pure signal-processing functions. No DOM, so Node can test them too. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DSP = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  // complex numbers are [re, im]
  const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const mul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
  const div = (a, b) => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
  const abs = a => Math.hypot(a[0], a[1]);
  const csqrt = a => { const r = abs(a), s = Math.sqrt(Math.max(0, (r - a[0]) / 2)); return [Math.sqrt(Math.max(0, (r + a[0]) / 2)), a[1] < 0 ? -s : s]; };
  const need = (ok, msg) => { if (!ok) throw new Error(msg); };

  function checkFreq(type, fs, f1, f2) {
    need(fs > 0 && isFinite(fs), 'Sampling rate must be greater than 0.');
    need(f1 > 0 && f1 < fs / 2, `Cutoff must be between 0 and fs/2 (${fs / 2} Hz).`);
    if (type === 'bandpass' || type === 'bandstop')
      need(f2 > f1 && f2 < fs / 2, `Upper cutoff must be above the lower one and below fs/2 (${fs / 2} Hz).`);
  }

  // Butterworth as second-order sections [b0,b1,b2,a1,a2] (a0 = 1).
  // For bandpass/bandstop the resulting order is 2N, the same convention as scipy.signal.butter.
  function butter(type, N, fs, f1, f2) {
    checkFreq(type, fs, f1, f2);
    need(Number.isInteger(N) && N >= 1 && N <= 8, 'Order must be a whole number from 1 to 8.');
    const warp = f => 2 * Math.tan(Math.PI * f / fs), two = type === 'bandpass' || type === 'bandstop';
    const w1 = warp(f1), w2 = two ? warp(f2) : 0, bw = w2 - w1, w0 = Math.sqrt(w1 * w2);
    const poles = [];
    for (let k = 0; k < N; k++) {
      const t = Math.PI * (2 * k + N + 1) / (2 * N);
      const p = [Math.cos(t), 2 * k + 1 === N ? 0 : Math.sin(t)];
      if (type === 'lowpass') poles.push(mul(p, [w1, 0]));
      else if (type === 'highpass') poles.push(div([w1, 0], p));
      else {
        const h = type === 'bandpass' ? mul(p, [bw / 2, 0]) : div([bw / 2, 0], p);
        const r = csqrt(sub(mul(h, h), [w0 * w0, 0]));
        poles.push(add(h, r), sub(h, r));
      }
    }
    const z = poles.map(p => div(add([2, 0], p), sub([2, 0], p)));
    const pairs = z.filter(p => p[1] > 1e-12).map(p => [-2 * p[0], p[0] * p[0] + p[1] * p[1]]);
    const real = z.filter(p => Math.abs(p[1]) <= 1e-12).map(p => p[0]).sort((a, b) => a - b);
    const c = 2 * Math.atan(w0 / 2);
    const num = { lowpass: [1, 2, 1], highpass: [1, -2, 1], bandpass: [1, 0, -1], bandstop: [1, -2 * Math.cos(c), 1] }[type];
    const wref = { lowpass: 0, highpass: Math.PI, bandpass: c, bandstop: 0 }[type];
    const secs = pairs.map(a => [...num, ...a]);
    while (real.length >= 2) { const a = real.shift(), b = real.shift(); secs.push([...num, -(a + b), a * b]); }
    if (real.length) secs.push([1, type === 'lowpass' ? 1 : -1, 0, -real[0], 0]);
    for (const s of secs) { const g = 1 / abs(sosAt([s], wref)); s[0] *= g; s[1] *= g; s[2] *= g; }
    return secs.sort((a, b) => a[4] - b[4]);
  }
  function notch(fs, f0, Q) {
    checkFreq('notch', fs, f0); need(Q > 0, 'Q must be greater than 0.');
    const w = 2 * Math.PI * f0 / fs, beta = Math.tan(w / Q / 2), g = 1 / (1 + beta), c = -2 * Math.cos(w) * g;
    need(w / Q < Math.PI, 'Q is too low for this frequency.');
    return [[g, c, g, c, 2 * g - 1]];
  }
  function ema(fs, fc) { checkFreq('ema', fs, fc); const a = 1 - Math.exp(-2 * Math.PI * fc / fs); return [[a, 0, 0, a - 1, 0]]; }
  const sinc = x => x === 0 ? 1 : Math.sin(Math.PI * x) / (Math.PI * x);
  function windowFn(name, n, N) {
    if (N === 1) return 1;
    const t = 2 * Math.PI * n / (N - 1);
    return { rect: 1, hann: .5 - .5 * Math.cos(t), hamming: .54 - .46 * Math.cos(t), blackman: .42 - .5 * Math.cos(t) + .08 * Math.cos(2 * t) }[name];
  }
  function fir(type, taps, fs, f1, f2, win) {
    checkFreq(type, fs, f1, f2);
    need(Number.isInteger(taps) && taps >= 3 && taps <= 513, 'Taps must be a whole number from 3 to 513.');
    need(taps % 2 || type === 'lowpass' || type === 'bandpass', 'High-pass and band-stop FIR filters need an odd number of taps.');
    const m = (taps - 1) / 2, a = 2 * f1 / fs, b = 2 * (f2 || 0) / fs, lp = (f, k) => f * sinc(f * k), h = [];
    for (let n = 0; n < taps; n++) {
      const k = n - m;
      const v = { lowpass: lp(a, k), highpass: sinc(k) - lp(a, k), bandpass: lp(b, k) - lp(a, k), bandstop: sinc(k) - lp(b, k) + lp(a, k) }[type];
      h.push(v * windowFn(win, n, taps));
    }
    const wr = { lowpass: 0, highpass: Math.PI, bandpass: Math.PI * (a + b) / 2, bandstop: 0 }[type];
    let g = 0; h.forEach((v, n) => g += v * Math.cos(wr * (n - m)));
    return h.map(v => v / g);
  }
  function movingAverage(n) { need(Number.isInteger(n) && n >= 2 && n <= 512, 'Window length must be a whole number from 2 to 512.'); return Array(n).fill(1 / n); }

  function sosAt(sos, w) {
    const z1 = [Math.cos(w), -Math.sin(w)], z2 = [Math.cos(2 * w), -Math.sin(2 * w)];
    return sos.reduce((h, [b0, b1, b2, a1, a2]) => mul(h, div(
      [b0 + b1 * z1[0] + b2 * z2[0], b1 * z1[1] + b2 * z2[1]],
      [1 + a1 * z1[0] + a2 * z2[0], a1 * z1[1] + a2 * z2[1]])), [1, 0]);
  }
  function firAt(h, w) { let r = 0, i = 0; h.forEach((v, n) => { r += v * Math.cos(w * n); i -= v * Math.sin(w * n); }); return [r, i]; }
  const at = (f, w) => f.sos ? sosAt(f.sos, w) : firAt(f.fir, w);
  const stable = sos => sos.every(s => Math.abs(s[4]) < 1 && Math.abs(s[3]) < 1 + s[4]);
  function run(f, x, r = v => v) { // same operation order as the generated C and Python
    if (f.sos) {
      const st = f.sos.map(() => [0, 0]);
      return x.map(v => {
        v = r(v);
        f.sos.forEach(([b0, b1, b2, a1, a2], i) => {
          const s = st[i], y = r(r(b0 * v) + s[0]);
          s[0] = r(r(r(b1 * v) - r(a1 * y)) + s[1]);
          s[1] = r(r(b2 * v) - r(a2 * y));
          v = y;
        });
        return v;
      });
    }
    const buf = f.fir.map(() => 0); let p = 0; const N = buf.length;
    return x.map(v => {
      buf[p] = r(v); let acc = 0, j = p;
      for (let i = 0; i < N; i++) { acc = r(acc + r(f.fir[i] * buf[j])); j = j === 0 ? N - 1 : j - 1; }
      p = p + 1 === N ? 0 : p + 1;
      return acc;
    });
  }

  /* ---------- code generation ---------- */
  const ident = (s, d = 'my_filter') => { s = String(s).trim().replace(/[^A-Za-z0-9_]/g, '_'); if (!s) s = d; return /^[0-9]/.test(s) ? '_' + s : s; };
  function lit(v) { let s = v === 0 ? '0.0' : v.toPrecision(17); return /[.e]/.test(s) ? s : s + '.0'; }
  // 32-bit FNV-1a
  function hash(s) { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193); return (h >>> 0).toString(16).padStart(8, '0'); }
  // f: {sos}|{fir}; single: true = float32. Coefficients are rounded once, here, so both languages load equal values.
  function generate(f, opt) {
    const F = opt.single, q = F ? Math.fround : v => v;
    // Every global name starts with n: the user's name plus a hash of the name and the design, so files can be combined.
    const base = ident(opt.name).replace(/^_+/, '').replace(/^(?=[0-9])/, 'f') || 'my_filter';
    const n = base + '_' + hash([base, F ? 'float' : 'double', opt.about, f.sos ? 'iir' : 'fir', ...(f.sos || [f.fir]).flat().map(v => lit(q(v)))].join()), U = n.toUpperCase();
    const L = v => lit(q(v)), C = v => L(v) + (F ? 'f' : ''), T = F ? 'float' : 'double', zero = F ? '0.0f' : '0.0';
    const about = opt.about, iir = !!f.sos, K = iir ? f.sos.length : f.fir.length;
    const wrap = (a, per) => { const o = []; for (let i = 0; i < a.length; i += per) o.push('    ' + a.slice(i, i + per).join(', ')); return o.join(',\n'); };
    const c = `/* ${n}.h
 * ${about}
 * Arithmetic: ${F ? 'float (32-bit)' : 'double (64-bit)'}. Pair this with ${n}.py, which performs the same
 * operations in the same order.
 *
 * Use:
 *   ${n}_t f;
 *   ${n}_init(&f);
 *   y = ${n}_update(&f, x);      once per sample
 *
 * The names are unique to this design, so several filters can share one program.
 * To filter several channels, give each channel its own ${n}_t.
 *
 * For bit-identical results compile with -ffp-contract=off and without -ffast-math.${F ? '' : `
 * On AVR Arduino boards (Uno, Nano, Mega) double is only 32 bits: use the float version there.`}
 *
 * Self-test:
 *   gcc -x c -ffp-contract=off -D${U}_TEST ${n}.h -o t && ./t > c.txt
 *   python3 -c "import ${n} as m; m.${n}_selftest()" > py.txt
 *   diff c.txt py.txt             no output means identical
 */
#ifndef ${U}_H
#define ${U}_H

#define ${U}_N ${K}

${iir ? `/* Each row is one second-order section: b0, b1, b2, a1, a2 (a0 = 1) */
static const ${T} ${n}_c[${U}_N][5] = {
${f.sos.map(s => '    {' + s.map(C).join(', ') + '}').join(',\n')}
};

typedef struct { ${T} s1[${U}_N], s2[${U}_N]; } ${n}_t;

static inline void ${n}_init(${n}_t *f) {
    int i;
    for (i = 0; i < ${U}_N; i++) { f->s1[i] = ${zero}; f->s2[i] = ${zero}; }
}

/* Transposed direct form II */
static inline ${T} ${n}_update(${n}_t *f, ${T} x) {
    int i;
    for (i = 0; i < ${U}_N; i++) {
        const ${T} *c = ${n}_c[i];
        ${T} y = c[0] * x + f->s1[i];
        f->s1[i] = (c[1] * x - c[3] * y) + f->s2[i];
        f->s2[i] = c[2] * x - c[4] * y;
        x = y;
    }
    return x;
}` : `static const ${T} ${n}_c[${U}_N] = {
${wrap(f.fir.map(C), 3)}
};

typedef struct { ${T} buf[${U}_N]; int pos; } ${n}_t;

static inline void ${n}_init(${n}_t *f) {
    int i;
    for (i = 0; i < ${U}_N; i++) f->buf[i] = ${zero};
    f->pos = 0;
}

static inline ${T} ${n}_update(${n}_t *f, ${T} x) {
    ${T} acc = ${zero};
    int i, j = f->pos;
    f->buf[j] = x;
    for (i = 0; i < ${U}_N; i++) {
        acc = acc + ${n}_c[i] * f->buf[j];
        j = (j == 0) ? ${U}_N - 1 : j - 1;
    }
    f->pos = (f->pos + 1 == ${U}_N) ? 0 : f->pos + 1;
    return acc;
}`}

#endif

#ifdef ${U}_TEST
#include <stdio.h>
int main(void) {
    ${n}_t f;
    long seed = 1;
    int i;
    ${n}_init(&f);
    for (i = 0; i < 1000; i++) {
        seed = (seed * 75 + 74) % 65537;
        printf("%.17g\\n", (double)${n}_update(&f, (${T})(seed - 32768)));
    }
    return 0;
}
#endif
`;
    const W = e => F ? `${n}_f32(${e})` : e;
    const py = `"""${n}.py
${about}
Arithmetic: ${F ? 'float32, rounded after every operation as C does' : 'float64'}. Pair this with ${n}.h, which
performs the same operations in the same order. Standard library only.

Use:
    state = ${n}_init()
    y = ${n}_update(state, x)         # once per sample
    ys = ${n}_process(state, xs)      # or a whole list

The names are unique to this design, so several filters can share one program.
To filter several channels, give each channel its own state.
"""
${F ? `import ctypes


def ${n}_f32(v):
    return ctypes.c_float(v).value

` : ''}
${iir ? `# Each row is one second-order section: b0, b1, b2, a1, a2 (a0 = 1)
${n}_COEF = [
${f.sos.map(s => '    (' + s.map(L).join(', ') + '),').join('\n')}
]` : `${n}_COEF = [
${wrap(f.fir.map(L), 3)}
]`}


def ${n}_init():
    """Return a new state, at rest."""
${iir ? `    return {"s1": [0.0] * ${K}, "s2": [0.0] * ${K}}` : `    return {"buf": [0.0] * ${K}, "pos": 0}`}


def ${n}_update(state, x):
${iir ? `    """Filter one sample. Transposed direct form II."""
    s1, s2 = state["s1"], state["s2"]
    x = ${F ? `${n}_f32(x)` : 'float(x)'}
    for i, (b0, b1, b2, a1, a2) in enumerate(${n}_COEF):
        y = ${W(`${W('b0 * x')} + s1[i]`)}
        s1[i] = ${W(`${F ? W(`${W('b1 * x')} - ${W('a1 * y')}`) : '(b1 * x - a1 * y)'} + s2[i]`)}
        s2[i] = ${W(`${W('b2 * x')} - ${W('a2 * y')}`)}
        x = y
    return x` : `    """Filter one sample."""
    buf, j = state["buf"], state["pos"]
    buf[j] = ${F ? `${n}_f32(x)` : 'float(x)'}
    acc = 0.0
    for c in ${n}_COEF:
        acc = ${W(`acc + ${W('c * buf[j]')}`)}
        j = ${K - 1} if j == 0 else j - 1
    state["pos"] = 0 if state["pos"] + 1 == ${K} else state["pos"] + 1
    return acc`}


def ${n}_process(state, samples):
    return [${n}_update(state, v) for v in samples]


def ${n}_selftest():
    state = ${n}_init()
    seed = 1
    for _ in range(1000):
        seed = (seed * 75 + 74) % 65537
        print("%.17g" % ${n}_update(state, seed - 32768))
`;
    return { name: n, c, py };
  }

  /* ---------- spectrum ---------- */
  function fft(re, im) {
    const n = re.length;
    for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
    for (let len = 2; len <= n; len <<= 1) for (let k = 0; k < len / 2; k++) {
      const a = -2 * Math.PI * k / len, c = Math.cos(a), s = Math.sin(a);
      for (let i = k; i < n; i += len) { const j = i + len / 2, r = re[j] * c - im[j] * s, q = re[j] * s + im[j] * c; re[j] = re[i] - r; im[j] = im[i] - q; re[i] += r; im[i] += q; }
    }
  }
  // Single-sided amplitude spectrum: mean removed, Hann window, zero-padded.
  function spectrum(x, fs) {
    let n = 1; while (n < x.length) n <<= 1;
    const m = x.reduce((a, b) => a + b, 0) / x.length, re = new Float64Array(n), im = new Float64Array(n); let ws = 0;
    x.forEach((v, i) => { const w = windowFn('hann', i, x.length); re[i] = (v - m) * w; ws += w; });
    fft(re, im);
    const f = [], a = [];
    for (let i = 0; i <= n / 2; i++) { f.push(i * fs / n); a.push(Math.hypot(re[i], im[i]) / ws * (i && i < n / 2 ? 2 : 1)); }
    return { f, a };
  }

  // Oscilloscope trigger. push(i, v) takes every row i with the trigger channel's value v.
  // phase: off, armed, fired (collecting the rows after the trigger), stopped (single sweep done).
  // at: the newest trigger row. shown: the trigger row of the last complete sweep. since: row of the last arming.
  function trigger() {
    const t = { edge: 'rising', level: NaN, hyst: 0, post: 500, single: false, phase: 'off', at: -1, shown: -1, since: 0 };
    let below = false, above = false;
    t.arm = i => { t.phase = 'armed'; t.since = i; below = above = false; };
    t.push = (i, v) => {
      if (t.phase === 'armed' && isFinite(v)) {
        if ((t.edge !== 'falling' && below && v >= t.level) || (t.edge !== 'rising' && above && v <= t.level)) { t.phase = 'fired'; t.at = i; }
        if (v < t.level && v <= t.level - t.hyst) below = true;
        if (v > t.level && v >= t.level + t.hyst) above = true;
      }
      if (t.phase === 'fired' && i >= t.at + t.post) { t.shown = t.at; if (t.single) t.phase = 'stopped'; else t.arm(i + 1); }
    };
    return t;
  }

  /* ---------- synthetic signals ---------- */
  function rng(seed) { let s = seed >>> 0; return () => { s = s + 0x6D2B79F5 >>> 0; let t = Math.imul(s ^ s >>> 15, s | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const bump = (t, m, s) => Math.exp(-((t - m) ** 2) / (2 * s * s));
  function synth(o) {
    const r = rng(o.seed || 1), gauss = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
    const n = Math.round(o.fs * o.seconds), T = 60 / o.bpm, x = [];
    let hp = 0, prev = 0;
    for (let i = 0; i < n; i++) {
      const t = i / o.fs, p = t % T; let v = 0;
      if (o.kind === 'ecg') { // wave centres in s relative to R; amplitudes in mV
        const k = Math.min(1, Math.sqrt(T / 0.8));
        for (const d of [-1, 0, 1]) { const u = p - 0.4 * T - d * T;
          v += .15 * bump(u, -.17 * k, .022) - .12 * bump(u, -.03, .009) + 1.1 * bump(u, 0, .011) - .25 * bump(u, .03, .01) + .3 * bump(u, .26 * k, .045 * k); }
      } else if (o.kind === 'ppg') { for (const d of [-1, 0, 1]) { const u = (p - d * T) / T; v += bump(u, .28, .09) + .4 * bump(u, .55, .12); } }
      else if (o.kind === 'emg') { const g = gauss(), h = g - prev; prev = g; hp = .6 * hp + .4 * h; v = hp * (t % 2 > .6 && t % 2 < 1.4 ? .6 : .03); }
      else if (o.kind === 'eeg') v = 20 * Math.sin(2 * Math.PI * 10 * t) * (.6 + .4 * Math.sin(2 * Math.PI * .4 * t)) + 8 * Math.sin(2 * Math.PI * 20 * t + 1) + 10 * Math.sin(2 * Math.PI * 5.5 * t + 2);
      else if (o.kind === 'resp') v = Math.sin(2 * Math.PI * t / T);
      else if (o.kind === 'square') v = p < T / 2 ? 1 : -1;
      else v = Math.sin(2 * Math.PI * o.freq * t);
      const ref = o.kind === 'eeg' ? 20 : 1;
      x.push(v + ref * ((o.mains || 0) * Math.sin(2 * Math.PI * (o.mainsHz || 50) * t) + (o.wander || 0) * Math.sin(2 * Math.PI * .25 * t) + (o.noise || 0) * gauss()));
    }
    return x;
  }
  return { butter, notch, ema, fir, movingAverage, at, stable, run, generate, ident, spectrum, trigger, synth };
});
