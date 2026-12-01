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

  /* ---------- integer filters ---------- */
  // Samples and section outputs saturate at LIMIT, so that a 64-bit accumulator can never overflow.
  const LIMIT = 2 ** 27 - 1, rnd = v => Math.sign(v) * Math.round(Math.abs(v)), sumAbs = a => a.reduce((s, v) => s + Math.abs(v), 0);
  // Band filters: sections of the upper and the lower band edge take turns, so that the gain between sections stays small.
  function alternate(sos) {
    if (sos.length < 2 || sos.every(s => s[0] === s[2] && Math.abs(Math.abs(s[1]) - 2 * Math.abs(s[0])) < 1e-9 * Math.abs(s[0]) || s[2] === 0)) return sos;
    const isReal = s => s[3] * s[3] >= 4 * s[4], angle = s => Math.acos(-s[3] / (2 * Math.sqrt(s[4]))), first = sos.filter(isReal), rest = sos.filter(s => !isReal(s)).sort((a, b) => angle(b) - angle(a));
    if (rest.length % 2) first.push(...rest.splice(rest.length >> 1, 1));
    const half = rest.length / 2, hi = rest.slice(0, half).sort((a, b) => a[4] - b[4]), lo = rest.slice(half).sort((a, b) => a[4] - b[4]);
    return first.concat(...hi.map((h, i) => [h, lo[i]]));
  }
  // Coefficients as integers of the given size with power-of-two scales, as fine as the size and the accumulator allow.
  // IIR sections: b scaled by 2^sb, a1 and a2 by 2^sa, sb >= sa. FIR: scaled by 2^s.
  function quantize(f, bits) {
    const top = 2 ** (bits - 1) - 1, fits = a => a.every(v => Math.abs(v) <= top);
    if (f.fir) {
      let s = 41, c; do { s--; c = f.fir.map(v => rnd(v * 2 ** s)); } while (s > 1 && !(fits(c) && sumAbs(c) * LIMIT + 2 ** s < 2 ** 62));
      return { bits, fir: c, s };
    }
    return { bits, sos: alternate(f.sos).map(([b0, b1, b2, a1, a2]) => {
      for (let sa = 30; sa > 0; sa--) {
        const a = [a1, a2].map(v => rnd(v * 2 ** sa)); if (!fits(a)) continue;
        // The gain at 0 Hz (high-pass: at fs/2) stays exact for the rounded a1 and a2, and zeros at 0 Hz and fs/2 stay exact.
        const tiny = 1e-9 * sumAbs([b0, b1, b2]), z = Math.abs(b0 + b1 + b2) > tiny ? 1 : Math.abs(b0 - b1 + b2) > tiny ? -1 : 0;
        const k = z ? (1 + z * a[0] / 2 ** sa + a[1] / 2 ** sa) / (1 + z * a1 + a2) : 1, b = [b0, b1, b2].map(v => v * k);
        const twice = b0 === b2 && Math.abs(Math.abs(b1) - 2 * Math.abs(b0)) < tiny;
        for (let sb = 40; sb >= sa; sb--) {
          const n = b.map(v => rnd(v * 2 ** sb)); if (twice) n[1] = 2 * Math.sign(b[1]) * Math.sign(b[0]) * n[0];
          if (fits(n) && (sumAbs(n) + sumAbs(a) * 2 ** (sb - sa)) * LIMIT + 2 ** sb < 2 ** 62) return { b: n, a, sb, sa };
        }
      }
      throw new Error('These coefficients do not fit. Use 32-bit integers or floating point.');
    }) };
  }
  // The same coefficients as real numbers, for the response and the stability check.
  const real = q => q.fir ? { fir: q.fir.map(v => v / 2 ** q.s) } : { sos: q.sos.map(s => [...s.b.map(v => v / 2 ** s.sb), ...s.a.map(v => v / 2 ** s.sa)]) };
  // Largest input magnitude for which no section can saturate (sum of the absolute impulse response).
  function safeInput(q) {
    const g = real(q); if (g.fir) return Math.floor(LIMIT / Math.max(1, sumAbs(g.fir)));
    const st = g.sos.map(() => [0, 0]), l1 = g.sos.map(() => 0); let small = 0;
    for (let i = 0; i < 300000 && small < 200; i++) {
      let v = i ? 0 : 1, m = 0;
      g.sos.forEach(([b0, b1, b2, a1, a2], k) => { const s = st[k], y = b0 * v + s[0]; s[0] = b1 * v - a1 * y + s[1]; s[1] = b2 * v - a2 * y; l1[k] += Math.abs(y); m = Math.max(m, Math.abs(y)); v = y; });
      small = m < 1e-10 ? small + 1 : 0;
    }
    return Math.floor(LIMIT / Math.max(1, ...l1));
  }
  // Exactly what the generated integer code computes. Plain numbers are exact up to 2^53; larger sums use BigInt.
  function runInt(q, x) { return runNum(q, x) || runBig(q, x); }
  const clamp = v => v > LIMIT ? LIMIT : v < -LIMIT ? -LIMIT : v;
  function runNum(q, x) {
    if (q.fir) {
      const c = q.fir, N = c.length, p = 2 ** q.s, lim = (2 ** 53 - p) / sumAbs(c), buf = new Array(N).fill(0), out = new Array(x.length); let pos = 0;
      for (let n = 0; n < x.length; n++) {
        const v = clamp(Math.trunc(x[n])); if (Math.abs(v) > lim) return null; buf[pos] = v;
        let acc = p / 2, j = pos; for (let i = 0; i < N; i++) { acc += c[i] * buf[j]; j = j === 0 ? N - 1 : j - 1; }
        pos = pos + 1 === N ? 0 : pos + 1; out[n] = clamp(Math.floor(acc / p));
      }
      return out;
    }
    const S = q.sos.map(s => ({ ...s, p: 2 ** s.sb, k: 2 ** (s.sb - s.sa), lim: (2 ** 53 - 2 ** s.sb) / (sumAbs(s.b) + sumAbs(s.a) * 2 ** (s.sb - s.sa)), x1: 0, x2: 0, y1: 0, y2: 0, e: 2 ** (s.sb - 1) })), out = new Array(x.length);
    for (let n = 0; n < x.length; n++) {
      let v = clamp(Math.trunc(x[n]));
      for (const s of S) {
        if (Math.abs(v) > s.lim) return null;
        const acc = s.b[0] * v + s.b[1] * s.x1 + s.b[2] * s.x2 - (s.a[0] * s.y1 + s.a[1] * s.y2) * s.k + s.e; let y = Math.floor(acc / s.p); s.e = acc - y * s.p;
        if (Math.abs(y) > LIMIT) { y = clamp(y); s.e = s.p / 2; } if (Math.abs(y) > s.lim) return null;
        s.x2 = s.x1; s.x1 = v; s.y2 = s.y1; s.y1 = y; v = y;
      }
      out[n] = v;
    }
    return out;
  }
  function runBig(q, x) {
    const B = BigInt, M = B(LIMIT), sat = v => v > M ? M : v < -M ? -M : v;
    if (q.fir) { const c = q.fir.map(B), s = B(q.s), xs = x.map(v => sat(B(Math.trunc(v)))); return xs.map((_, n) => { let acc = 1n << s - 1n; for (let i = 0; i < c.length && i <= n; i++) acc += c[i] * xs[n - i]; return Number(sat(acc >> s)); }); }
    const S = q.sos.map(s => ({ b: s.b.map(B), a: s.a.map(B), sb: B(s.sb), k: B(s.sb - s.sa), x1: 0n, x2: 0n, y1: 0n, y2: 0n, e: 1n << B(s.sb) - 1n }));
    return x.map(u => { let v = sat(B(Math.trunc(u)));
      for (const s of S) { const acc = s.b[0] * v + s.b[1] * s.x1 + s.b[2] * s.x2 - ((s.a[0] * s.y1 + s.a[1] * s.y2) << s.k) + s.e; let y = acc >> s.sb; s.e = acc - (y << s.sb); if (y > M || y < -M) { y = sat(y); s.e = 1n << s.sb - 1n; } s.x2 = s.x1; s.x1 = v; s.y2 = s.y1; s.y1 = y; v = y; }
      return Number(v); });
  }
  // C and Python for a quantized filter. Same interface as the floating-point code, but with integer samples.
  function generateInt(q, opt) {
    const iir = !!q.sos, K = iir ? q.sos.length : q.fir.length, T = `int${q.bits}_t`, about = opt.about, base = ident(opt.name).replace(/^_+/, '').replace(/^(?=[0-9])/, 'f') || 'my_filter';
    const n = base + '_' + hash([base, T, about, iir ? 'iir' : 'fir', ...(iir ? q.sos.map(s => [...s.b, ...s.a, s.sb, s.sa]) : [q.fir, [q.s]]).flat()].join()), U = n.toUpperCase();
    const wrap = a => { const o = []; for (let i = 0; i < a.length; i += 8) o.push('    ' + a.slice(i, i + 8).join(', ')); return o.join(',\n'); };
    const c = `/* ${n}.h
 * ${about}
 * Arithmetic: integer. ${q.bits}-bit coefficients, 32-bit samples, 64-bit accumulator. No floating point.
 * Pair this with ${n}.py, which computes exactly the same integers.
 *
 * Use:
 *   ${n}_t f;
 *   ${n}_init(&f);
 *   y = ${n}_update(&f, x);      once per sample, x and y are integers such as ADC counts
 *
 * Input within +/-${safeInput(q)} cannot saturate. Larger values are limited to +/-${LIMIT}.
 * The output is rounded to whole counts. For finer output, multiply the input, for example by 16.
 * The names are unique to this design, so several filters can share one program.
 * To filter several channels, give each channel its own ${n}_t.
 *
 * Self-test:
 *   gcc -x c -D${U}_TEST ${n}.h -o t && ./t > c.txt
 *   python3 -c "import ${n} as m; m.${n}_selftest()" > py.txt
 *   diff c.txt py.txt             no output means identical
 */
#ifndef ${U}_H
#define ${U}_H

#include <stdint.h>

#define ${U}_N ${K}
#define ${U}_LIMIT ${LIMIT}

${iir ? `/* Each row is one second-order section: b0, b1, b2 (times 2^sb), a1, a2 (times 2^sa), a0 = 1 */
static const ${T} ${n}_c[${U}_N][5] = {
${q.sos.map(s => '    {' + [...s.b, ...s.a].join(', ') + '}').join(',\n')}
};
/* Scales of each section: sb, sa */
static const uint8_t ${n}_s[${U}_N][2] = {${q.sos.map(s => `{${s.sb}, ${s.sa}}`).join(', ')}};

typedef struct { int32_t x1[${U}_N], x2[${U}_N], y1[${U}_N], y2[${U}_N]; int64_t e[${U}_N]; } ${n}_t;` : `/* Coefficients times 2^${q.s} */
#define ${U}_SHIFT ${q.s}
static const ${T} ${n}_c[${U}_N] = {
${wrap(q.fir)}
};

typedef struct { int32_t buf[${U}_N]; int pos; } ${n}_t;`}

static inline int32_t ${n}_sat(int64_t v) {
    return v > ${U}_LIMIT ? ${U}_LIMIT : v < -${U}_LIMIT ? -${U}_LIMIT : (int32_t)v;
}

static inline void ${n}_init(${n}_t *f) {
    int i;
${iir ? `    for (i = 0; i < ${U}_N; i++) {
        f->x1[i] = f->x2[i] = f->y1[i] = f->y2[i] = 0;
        f->e[i] = (int64_t)1 << (${n}_s[i][0] - 1);
    }
}

/* Direct form I. e keeps the rounding remainder for the next sample. */
static inline int32_t ${n}_update(${n}_t *f, int32_t x) {
    int i;
    x = ${n}_sat(x);
    for (i = 0; i < ${U}_N; i++) {
        const ${T} *c = ${n}_c[i];
        int sb = ${n}_s[i][0], sa = ${n}_s[i][1];
        int64_t acc, y;
        acc = (int64_t)c[0] * x + (int64_t)c[1] * f->x1[i] + (int64_t)c[2] * f->x2[i];
        acc -= ((int64_t)c[3] * f->y1[i] + (int64_t)c[4] * f->y2[i]) * ((int64_t)1 << (sb - sa));
        acc += f->e[i];
        y = acc >> sb;
        f->e[i] = acc - y * ((int64_t)1 << sb);
        if (y > ${U}_LIMIT || y < -${U}_LIMIT) {
            y = ${n}_sat(y);
            f->e[i] = (int64_t)1 << (sb - 1);
        }
        f->x2[i] = f->x1[i];
        f->x1[i] = x;
        f->y2[i] = f->y1[i];
        f->y1[i] = x = (int32_t)y;
    }
    return x;
}` : `    for (i = 0; i < ${U}_N; i++) f->buf[i] = 0;
    f->pos = 0;
}

static inline int32_t ${n}_update(${n}_t *f, int32_t x) {
    int64_t acc = (int64_t)1 << (${U}_SHIFT - 1);
    int i, j = f->pos;
    f->buf[j] = ${n}_sat(x);
    for (i = 0; i < ${U}_N; i++) {
        acc += (int64_t)${n}_c[i] * f->buf[j];
        j = (j == 0) ? ${U}_N - 1 : j - 1;
    }
    f->pos = (f->pos + 1 == ${U}_N) ? 0 : f->pos + 1;
    return ${n}_sat(acc >> ${U}_SHIFT);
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
        printf("%ld\\n", (long)${n}_update(&f, (int32_t)(seed - 32768)));
    }
    return 0;
}
#endif
`;
    const py = `"""${n}.py
${about}
Arithmetic: integer. ${q.bits}-bit coefficients. Pair this with ${n}.h, which computes exactly the same integers.
Standard library only.

Use:
    state = ${n}_init()
    y = ${n}_update(state, x)         # once per sample, x and y are integers such as ADC counts
    ys = ${n}_process(state, xs)      # or a whole list

Input within +/-${safeInput(q)} cannot saturate. Larger values are limited to +/-${LIMIT}.
The output is rounded to whole counts. For finer output, multiply the input, for example by 16.
The names are unique to this design, so several filters can share one program.
To filter several channels, give each channel its own state.
"""
${n}_LIMIT = ${LIMIT}
${iir ? `# Each row is one second-order section: b0, b1, b2 (times 2^sb), a1, a2 (times 2^sa), sb, sa
${n}_COEF = [
${q.sos.map(s => '    (' + [...s.b, ...s.a, s.sb, s.sa].join(', ') + '),').join('\n')}
]` : `# Coefficients times 2^${q.s}
${n}_SHIFT = ${q.s}
${n}_COEF = [
${wrap(q.fir)}
]`}


def ${n}_sat(v):
    return max(-${n}_LIMIT, min(${n}_LIMIT, v))


def ${n}_init():
    """Return a new state, at rest."""
${iir ? `    return {"x1": [0] * ${K}, "x2": [0] * ${K}, "y1": [0] * ${K}, "y2": [0] * ${K},
            "e": [1 << (c[5] - 1) for c in ${n}_COEF]}` : `    return {"buf": [0] * ${K}, "pos": 0}`}


def ${n}_update(state, x):
${iir ? `    """Filter one sample. Direct form I; e keeps the rounding remainder for the next sample."""
    x1, x2, y1, y2, e = state["x1"], state["x2"], state["y1"], state["y2"], state["e"]
    x = ${n}_sat(int(x))
    for i, (b0, b1, b2, a1, a2, sb, sa) in enumerate(${n}_COEF):
        acc = b0 * x + b1 * x1[i] + b2 * x2[i]
        acc -= (a1 * y1[i] + a2 * y2[i]) << (sb - sa)
        acc += e[i]
        y = acc >> sb
        e[i] = acc - (y << sb)
        if not -${n}_LIMIT <= y <= ${n}_LIMIT:
            y = ${n}_sat(y)
            e[i] = 1 << (sb - 1)
        x2[i], x1[i] = x1[i], x
        y2[i], y1[i] = y1[i], y
        x = y
    return x` : `    """Filter one sample."""
    buf, j = state["buf"], state["pos"]
    buf[j] = ${n}_sat(int(x))
    acc = 1 << (${n}_SHIFT - 1)
    for c in ${n}_COEF:
        acc += c * buf[j]
        j = ${K - 1} if j == 0 else j - 1
    state["pos"] = 0 if state["pos"] + 1 == ${K} else state["pos"] + 1
    return ${n}_sat(acc >> ${n}_SHIFT)`}


def ${n}_process(state, samples):
    return [${n}_update(state, v) for v in samples]


def ${n}_selftest():
    state = ${n}_init()
    seed = 1
    for _ in range(1000):
        seed = (seed * 75 + 74) % 65537
        print("%d" % ${n}_update(state, seed - 32768))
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
  return { butter, notch, ema, fir, movingAverage, at, stable, run, generate, quantize, real, safeInput, runInt, generateInt, ident, spectrum, trigger, synth };
});
