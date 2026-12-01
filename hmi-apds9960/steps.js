"use strict";
// Builds every step page from explain.js: toolbar, panels that open inside the page, animated illustration, program flow, and states.
const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const PANELS = { kode: "Lihat kode", kabel: "Rangkaian", data: "Data serial", uji: "User test" };
const OPEN = {};                                       // which panels are open on each page
const STORY = { t: 0, i: -1, playing: !matchMedia("(prefers-reduced-motion: reduce)").matches, last: 0, shown: "" };
const INK = "#16222e", MUTED = "#556270", BLUE = "#0f62ac", IR = "#c22020", BACK = "#7b1fa2";

// ------------------------------------------------------------------ pictures (SVG text)
const R = (x, y, w, h, fill, r = 0, more = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${more}/>`;
const X = (x, y, t, size = 17, fill = INK, anchor = "middle", more = "") => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="${anchor}" dominant-baseline="central" ${more}>${esc(t)}</text>`;
const LINE = (x1, y1, x2, y2, c, w = 3, more = "") => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${c}" stroke-width="${w}" fill="none" ${more}/>`;
function ARROW(x1, y1, x2, y2, c, w = 4, opacity = 1) {
  const a = Math.atan2(y2 - y1, x2 - x1), h = [.45, -.45].map(d => `L${(x2 - 14 * Math.cos(a + d)).toFixed(1)} ${(y2 - 14 * Math.sin(a + d)).toFixed(1)}`).join("");
  return `<g opacity="${opacity}"><path d="M${x1} ${y1}L${x2} ${y2}" stroke="${c}" stroke-width="${w}"/><path d="M${x2} ${y2}${h}Z" fill="${c}"/></g>`;
}
function pcScreen(p) {                                   // what the PC shows
  const rows = (p.out || "").split("|"), bg = p.oc || (p.dark ? "#0a0f14" : "#fff"), ink = p.oc === "#e02020" ? "#fff" : p.dark && !p.oc ? "#ffc98a" : INK;
  const size = p.big ? 64 : rows.some(r => r.length > 11) ? 18 : 22;
  return R(388, 20, 160, 112, "#2d3339", 8) + R(396, 28, 144, 88, bg, 3) + rows.map((r, i) => X(468, 73 + 28 * (i - (rows.length - 1) / 2), r, size, ink, "middle", 'font-weight="700"')).join("")
    + R(456, 132, 24, 14, "#8d959c") + R(430, 144, 76, 7, "#8d959c", 3) + (p.hold ? X(468, 170, p.barText, 16, MUTED) + R(398, 184, 140, 14, "#dde4ea", 4) + R(398, 184, 1.4 * Math.min(100, p.hold), 14, BLUE, 4) : "")
    + (p.say ? [14, 26, 38].map(r => `<path d="M${548} ${73 - r}a${r} ${r} 0 0 1 0 ${2 * r}" fill="none" stroke="${BLUE}" stroke-width="4"/>`).join("") : "");
}
const MODULE = LINE(20, 298, 370, 298, "#9aa7b4", 3) + R(120, 278, 170, 14, "#5b2c83", 3) + R(182, 264, 46, 15, "#222", 3) + X(76, 284, "sensor", 16, MUTED);
function hand(x, y, c = "#e8b48e") {
  return `<g>${R(x - 130, y - 40, 135, 40, c, 16, 'stroke="#a86f45" stroke-width="2"')}${[0, 1, 2, 3].map(i => R(x - 8, y - 40 + i * 10, 112 - Math.abs(i - 1.5) * 14, 10, c, 5, 'stroke="#a86f45" stroke-width="2"')).join("")}</g>`;
}
const SCENE = {
  hand(p) {
    const cm = Math.min(18, 3.6 * Math.sqrt(255 / Math.max(1, p.v))), y = 258 - cm * 11, k = Math.max(.12, Math.min(1, p.v / 160));
    return MODULE + hand(190, y) + ARROW(195, 262, 180, y + 4, IR, 4, .9) + ARROW(232, y + 4, 215, 262, BACK, 2 + 7 * k, k)
      + X(96, 262 - cm * 4, "inframerah", 16, IR) + (p.v > 40 ? X(300, 248, "pantulan", 16, BACK) : "") + X(200, 318, "nilai " + Math.round(p.v), 19, INK, "middle", 'font-weight="700"') + pcScreen(p);
  },
  light(p) {
    const k = Math.min(1, p.L / 900);
    return MODULE + `<circle cx="205" cy="54" r="${(26 + 46 * k).toFixed(1)}" fill="#ffd34d" opacity="${(.28 * k).toFixed(2)}"/><circle cx="205" cy="54" r="24" fill="${k > .05 ? "#ffd34d" : "#8d959c"}" stroke="#b08a00" stroke-width="3"/>`
      + X(96, 54, "lampu ruang", 16, MUTED) + [-34, 0, 34].map(d => ARROW(205 + d, 88, 205 + d / 4, 256, "#b08a00", 4, Math.max(.06, k))).join("") + (p.sh ? hand(190, 190) : "")
      + (p.cut ? LINE(294, 268, 316, 300, IR, 6) + LINE(316, 268, 294, 300, IR, 6) + X(330, 252, "kabel lepas", 16, IR) : "") + X(200, 318, p.cut ? "tidak ada data" : "clear " + Math.round(p.L), 19, INK, "middle", 'font-weight="700"') + pcScreen(p);
  },
  card(p) {
    const y = 250 - p.d * 10, near = p.d < 4, light = p.col === "#ffffff";
    return MODULE + `<circle cx="52" cy="54" r="22" fill="#ffd34d" stroke="#b08a00" stroke-width="3"/>` + X(60, 16, "cahaya ruang", 16, MUTED) + ARROW(72, 70, 150, Math.max(90, y - 14), "#b08a00", 4, .7)
      + (p.box ? R(145, y - 50, 120, 50, p.col, 6, 'stroke="#333" stroke-width="2"') + X(205, y - 25, "obat", 17, "#fff") : R(135, y - 12, 140, 12, p.col, 2, 'stroke="#333" stroke-width="2"'))
      + (near ? ARROW(205, y + 2, 205, 262, light ? "#8d959c" : p.col, 8, .9) : "") + (near ? "" : X(205, 246, "kosong", 16, MUTED)) + pcScreen(p);
  },
  top(p) {
    const q = diodes(p), box = (n, x, y) => { const k = Math.min(1, q[n] / 200); return R(x - 27, y - 27, 54, 54, `rgb(${[219 - 196 * k, 233 - 133 * k, 246 - 75 * k].map(Math.round)})`, 6, `stroke="${INK}" stroke-width="2"`) + X(x, y, n, 22, k > .45 ? "#fff" : INK, "middle", 'font-weight="700"'); };
    const hx = 180 + p.x * 46, hy = 164 + p.y * 40, over = Math.abs(p.x) < 3.4 && Math.abs(p.y) < 3.4, v = Math.abs(p.vy) > Math.abs(p.vx);
    const fingers = [-24, -8, 8, 24].map(d => R(hx + d - 7, hy - 78, 14, 54, "#e8b48e", 7, 'stroke="#a86f45" stroke-width="2"')).join("");
    return R(80, 64, 200, 200, "#5b2c83", 10) + box("U", 180, 104) + box("D", 180, 224) + box("L", 120, 164) + box("R", 240, 164) + X(180, 284, "sensor dilihat dari atas", 16, MUTED)
      + `<g opacity="${over ? .62 : .9}">${fingers}${R(hx - 36, hy - 34, 72, 74, "#e8b48e", 22, 'stroke="#a86f45" stroke-width="2"')}</g>`
      + (p.vx ? ARROW(hx + (v ? 0 : 44 * Math.sign(p.vx)), hy + 2, hx + 96 * Math.sign(p.vx), hy + 2, "#ff9d00", 7) : "") + (p.vy ? ARROW(hx, hy + (p.vy > 0 ? 46 : -84), hx, hy + (p.vy > 0 ? 92 : -128), "#ff9d00", 7) : "")
      + X(180, 312, `U ${q.U}   D ${q.D}   L ${q.L}   R ${q.R}`, 18, INK, "middle", 'font-weight="700" xml:space="preserve"') + pcScreen(p);
  },
  usb(p) {
    const cx = p.dir > 0 ? 150 + 200 * p.m : 350 - 200 * p.m, w = (p.msg || "").length * 9.4 + 20;
    return LINE(120, 190, 395, 190, "#4c5560", 9) + R(40, 120, 86, 140, "#26292c", 8) + R(60, 108, 46, 26, "#b4bbc1", 5) + X(83, 190, "ESP32", 15, "#fff") + X(83, 208, "C3", 15, "#fff") + `<circle cx="83" cy="240" r="9" fill="${p.led ? "#4aa3ff" : "#333b44"}" stroke="#fff"/>` + X(83, 282, "LED", 16, MUTED)
      + X(258, 222, "kabel USB", 16, MUTED) + R(395, 100, 150, 110, "#2d3339", 8) + R(404, 108, 132, 88, "#fff", 3) + X(470, 140, "Chrome", 19, INK, "middle", 'font-weight="700"') + X(470, 166, "Web Serial", 16, MUTED) + R(376, 210, 186, 12, "#8d959c", 4) + X(470, 246, "PC", 17, MUTED)
      + (p.msg ? R(cx - w / 2, 128, w, 34, p.dir > 0 ? "#d9e8fa" : "#ffe7b0", 6, `stroke="${p.dir > 0 ? BLUE : "#a87800"}" stroke-width="2"`) + X(cx, 145, p.msg, 16) + (p.dir > 0 ? ARROW(cx, 174, cx + 34, 174, BLUE, 4) : ARROW(cx, 174, cx - 34, 174, "#a87800", 4)) : "");
  },
  i2c(p) {
    const cx = p.dir > 0 ? 160 + 190 * p.m : 350 - 190 * p.m, w = (p.msg || "").length * 10 + 22, pull = x => LINE(x, 70, x, 92, "#e07b00", 3) + R(x - 8, 92, 16, 46, "#dcbf8a", 3, 'stroke="#8a6d1b"') + LINE(x, 138, x, x < 350 ? 190 : 235, "#e07b00", 3);
    return R(30, 130, 96, 150, "#26292c", 8) + X(78, 190, "ESP32", 16, "#fff") + X(78, 210, "C3", 16, "#fff") + LINE(126, 190, 420, 190, "#d3262c", 5) + LINE(126, 235, 420, 235, "#7a4a3f", 5) + X(146, 178, "SDA", 16, "#d3262c", "start") + X(146, 250, "SCL", 16, "#7a4a3f", "start")
      + R(420, 120, 120, 160, "#5b2c83", 8) + R(456, 168, 48, 66, "#222", 4) + X(480, 146, "APDS-9960", 17, "#fff") + X(480, 258, "0x39", 18, "#fff")
      + (p.pu ? LINE(310, 70, 400, 70, "#e07b00", 4) + pull(320) + pull(385) + X(352, 50, "3,3 V", 17, "#e07b00") + X(300, 115, "pull-up", 16, MUTED, "end") : "")
      + (p.msg ? R(cx - w / 2, 140, w, 34, p.dir > 0 ? "#d9e8fa" : "#d6efd6", 6, `stroke="${p.dir > 0 ? BLUE : "#1b7a1b"}" stroke-width="2"`) + X(cx, 157, p.msg, 17, INK, "middle", 'font-weight="700"') : "");
  },
};
// the four photodiodes: a hand on the left lights R, a hand on the right lights L (same model as the simulator)
function diodes(p) {
  const f = (dx, dy) => Math.round(230 * Math.exp(-((p.x - dx) ** 2 + (p.y - dy) ** 2) / 4.5)), o = .9;
  return { L: f(o, 0), R: f(-o, 0), U: f(0, o), D: f(0, -o) };
}
const ratio = (a, b) => Math.min(a, b) < 20 ? null : Math.round(100 * (a - b) / (a + b));
const CH = { x: 52, y: 34, w: 368, h: 244 };
const cx = t => CH.x + t * CH.w, frame0 = (title, foot = "waktu →") => R(CH.x, CH.y, CH.w, CH.h, "#fff", 0, 'stroke="#cbd3db" stroke-width="2"') + X(CH.x, 16, title, 17, MUTED, "start") + (foot ? X(CH.x + CH.w, 300, foot, 16, MUTED, "end") : "");
function line(points, c, w = 3, more = "") {
  let d = "", up = true;
  for (const [x, y] of points) { if (y === null) { up = true; continue; } d += (up ? "M" : "L") + x.toFixed(1) + " " + y.toFixed(1); up = false; }
  return `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" ${more}/>`;
}
const CHART = {
  hand(st, k, p) {
    const y = v => CH.y + CH.h - Math.min(255, v) / 255 * CH.h, pts = st.samples.map((q, i) => [cx(i / (st.samples.length - 1)), q.scene === "hand" ? y(q.v) : null]);
    return frame0("Proximity (0–255)") + (p.band ? R(CH.x, y(p.band[1]), CH.w, y(p.band[0]) - y(p.band[1]), "#d6efd6") + X(CH.x + 8, y((p.band[0] + p.band[1]) / 2), "target", 16, "#1b7a1b", "start") : "")
      + (st.marks || []).map(([v, t, c]) => LINE(CH.x, y(v), CH.x + CH.w, y(v), c, 2, 'stroke-dasharray="8 6"') + X(CH.x + CH.w - 6, y(v) - 11, t, 16, c, "end", 'paint-order="stroke" stroke="#fff" stroke-width="5"')).join("")
      + line(pts, "#c9d6e2", 2) + line(pts.slice(0, Math.max(1, Math.round(k * (pts.length - 1)) + 1)), BLUE, 4) + `<circle cx="${cx(k)}" cy="${y(p.v)}" r="8" fill="${BLUE}"/>`;
  },
  light(st, k, p) {
    const y = v => CH.y + CH.h - Math.min(1100, v) / 1100 * CH.h, at = i => cx(i / (st.samples.length - 1)), n = Math.round(k * (st.samples.length - 1));
    const raw = st.samples.map((q, i) => [at(i), q.cut ? null : y(q.L)]), soft = st.samples.map((q, i) => [at(i), q.cut ? null : y(q.soft)]);
    const b = st.bright ? st.samples.map((q, i) => [at(i), CH.y + CH.h - (q.cut ? 100 : 20 + 80 * Math.min(1, Math.max(0, (Math.log10(Math.max(q.soft, 10)) - 1) / 2))) / 100 * CH.h * .98]) : null;
    return frame0("Clear") + (st.marks || []).map(([v, t, c]) => LINE(CH.x, y(v), CH.x + CH.w, y(v), c, 2, 'stroke-dasharray="8 6"') + X(CH.x + CH.w - 6, y(v) - 11, t, 16, c, "end", 'paint-order="stroke" stroke="#fff" stroke-width="5"')).join("")
      + line(raw, "#c9d6e2", 2) + line(soft.slice(0, n + 1), BLUE, 4) + (b ? line(b.slice(0, n + 1), "#c25a00", 3, 'stroke-dasharray="3 4"') + X(CH.x + CH.w, 16, "brightness layar 0–100 %", 16, "#c25a00", "end") : X(CH.x + CH.w, 16, "nilai filtered", 16, BLUE, "end")) + (soft[n][1] === null ? "" : `<circle cx="${cx(k)}" cy="${soft[n][1]}" r="8" fill="${BLUE}"/>`);
  },
  top(st, k) {
    const y = v => CH.y + CH.h / 2 - v / 100 * CH.h / 2, n = Math.round(k * (st.samples.length - 1));
    const f = (a, b) => st.samples.map((q, i) => { const d = diodes(q), r = q.scene === "top" ? ratio(d[a], d[b]) : null; return [cx(i / (st.samples.length - 1)), r === null ? null : y(r)]; });
    const lr = f("L", "R"), ud = f("U", "D");
    return frame0("Ratio dua photodiode (%)") + LINE(CH.x, y(0), CH.x + CH.w, y(0), "#9aa7b4", 2) + X(CH.x - 6, y(100), "100", 15, MUTED, "end") + X(CH.x - 6, y(0), "0", 15, MUTED, "end") + X(CH.x - 6, y(-100), "−100", 15, MUTED, "end")
      + line(lr, "#d5dfe9", 2) + line(ud, "#efe0d2", 2) + line(lr.slice(0, n + 1), BLUE, 5) + line(ud.slice(0, n + 1), "#c25a00", 3) + LINE(cx(k), CH.y, cx(k), CH.y + CH.h, "#9aa7b4", 2, 'stroke-dasharray="4 5"') + X(CH.x + CH.w - 70, 16, "LR", 17, BLUE, "end", 'font-weight="700"') + X(CH.x + CH.w, 16, "UD", 17, "#c25a00", "end", 'font-weight="700"');
  },
  card(st, k, p) {
    const base = 262, names = ["Merah", "Hijau", "Biru"], cols = ["#c22020", "#1b7a1b", "#0f62ac"], samples = [["MERAH", 55, 22, 23], ["HIJAU", 24, 45, 31], ["BIRU", 19, 31, 50], ["KUNING", 42, 38, 20]];
    let s = frame0("Persen warna setelah dibagi putih", "");
    if (p.rgb) {
      s += p.rgb.map((v, i) => R(86 + i * 112, base - v * 3, 70, v * 3, cols[i]) + X(121 + i * 112, base - v * 3 - 14, v + " %", 19, INK, "middle", 'font-weight="700"') + X(121 + i * 112, 296, names[i], 17, MUTED)).join("");
      const best = samples.map(q => [q[0], Math.hypot(q[1] - p.rgb[0], q[2] - p.rgb[1], q[3] - p.rgb[2])]).sort((a, b) => a[1] - b[1])[0];
      s += p.col === "#ffffff" ? X(236, 56, "putih: ketiganya sama", 18, MUTED) : X(236, 56, "terdekat " + best[0] + ", jarak " + best[1].toFixed(1).replace(".", ",") + (best[1] > 12 ? " > 12" : " ≤ 12"), 18, best[1] > 12 ? IR : "#1b7a1b", "middle", 'font-weight="700"');
    } else s += X(236, 156, "tidak ada kartu", 18, MUTED);
    return s + LINE(CH.x, base, CH.x + CH.w, base, "#9aa7b4", 2);
  },
  log(st, k, p) { return R(30, 20, 400, 290, "#10181f", 6) + p.logs.slice(-9).map((t, i) => X(46, 46 + i * 30, t, 18, t.startsWith("kirim") ? "#ffd27a" : "#e4edf5", "start", 'font-family="Consolas, monospace"')).join(""); },
  grid3(st, k, p) { return X(236, 16, "Papan di layar", 17, MUTED) + PHRASES.map((t, i) => { const x = 30 + i % 3 * 138, y = 34 + Math.floor(i / 3) * 90, on = i === p.pos, w = t.split(" "), rows = w.length > 2 ? [w.slice(0, 1).join(" "), w.slice(1).join(" ")] : w; return R(x, y, 130, 82, on ? p.say ? "#d6efd6" : "#d9e8fa" : "#fff", 6, `stroke="${on ? BLUE : "#cbd3db"}" stroke-width="${on ? 4 : 2}"`) + rows.map((r, j) => X(x + 65, y + 41 + 22 * (j - (rows.length - 1) / 2), r, 17, INK, "middle", on ? 'font-weight="700"' : "")).join(""); }).join(""); },
  keys(st, k, p) { return X(30, 24, "Diketik: " + (p.typed || "") + "▏", 22, INK, "start", 'font-weight="700"') + KEYS.map((t, i) => { const r = Math.floor(i / 6), c = i % 6, on = r === p.row && (p.col < 0 || c === p.col), x = 30 + c * 67, y = 48 + r * 52; return R(x, y, 62, 46, on ? "#ffc845" : r === p.row ? "#fff1c9" : "#fff", 4, 'stroke="#cbd3db" stroke-width="2"') + X(x + 31, y + 23, t, t.length > 1 ? 14 : 19, INK, "middle", on ? 'font-weight="700"' : ""); }).join(""); },
};
CHART.usb = CHART.i2c = CHART.log;

// ------------------------------------------------------------------ story: values at time t
const START = { scene: "hand", chart: "", v: 10, x: -5, y: 0, d: 16, L: 800, hold: 0, m: 0, dir: 1, msg: "", out: "", oc: "", node: "", at: 0, pos: 4, row: 0, col: -1, typed: "", rgb: null, band: null, dark: 0, sh: 0, cut: 0, say: 0, led: 0, pu: 0, big: 0, box: 0, barText: "ditahan", vx: 0, vy: 0 };
const MOVES = ["v", "x", "y", "d", "L", "hold", "m"];
const ease = u => .5 - .5 * Math.cos(Math.PI * u);
function prepare(e) {
  const st = { ends: [], starts: [], at: [], T: 0, marks: e.marks, bright: e.bright };
  let p = { ...START, logs: [] };
  for (const [sec, , change] of e.story) {
    const a = { ...p, logs: p.logs, vx: 0, vy: 0 }, b = { ...a };
    for (const [k, v] of Object.entries(change)) { if (MOVES.includes(k) && Array.isArray(v)) { a[k] = v[0]; b[k] = v[1]; } else a[k] = b[k] = v; }
    if (Array.isArray(change.x)) a.vx = b.vx = change.x[1] - change.x[0];
    if (Array.isArray(change.y)) a.vy = b.vy = change.y[1] - change.y[0];
    if (!("log" in change)) delete b.log;
    if (change.log) { b.logs = [...p.logs, change.log]; a.logs = change.msg && !change.log.startsWith("kirim") ? p.logs : b.logs; }
    st.starts.push(a); st.ends.push(b); st.at.push(st.T); st.T += sec;
    p = { ...b };
  }
  st.T += .01;
  const N = 260; let soft = null;
  st.samples = Array.from({ length: N + 1 }, (_, i) => { const q = value(e, st, st.T * i / N); soft = soft === null || q.cut ? q.L : soft + (1 - .7 ** (st.T / N / .103)) * (q.L - soft); return { ...q, soft }; });
  return st;
}
const phase = (st, t) => { let i = st.at.length - 1; while (i > 0 && st.at[i] > t) i--; return i; };
function value(e, st, t) {
  const i = phase(st, t), sec = e.story[i][0], u = Math.min(1, (t - st.at[i]) / sec), a = st.starts[i], b = st.ends[i], p = { ...(u < 1 ? a : b) };
  for (const k of MOVES) p[k] = a[k] + (b[k] - a[k]) * ease(u);
  if (u >= .999) p.vx = p.vy = 0;
  return p;
}

// ------------------------------------------------------------------ state diagram
function diagram(d) {
  const W = 830, H = d.h || 205, w = t => Math.max(110, t.length * 10.4 + 26), B = 46, f = v => v.toFixed(1);
  const cut = ([x, y, t], tx, ty) => { const dx = tx - x, dy = ty - y, k = Math.min((w(t) / 2 + 4) / Math.abs(dx || 1e-6), (B / 2 + 4) / Math.abs(dy || 1e-6)); return [x + dx * k, y + dy * k]; };
  let lines = "", labels = "";
  for (const [a, b, t, bend = 0, at = .5] of d.edges) {     // bend < 0: to the left-hand side of the arrow, as seen by someone who follows it
    const A = d.nodes[a], Z = d.nodes[b], dx = Z[0] - A[0], dy = Z[1] - A[1], n = Math.hypot(dx, dy), nx = -dy / n, ny = dx / n;
    const c = [(A[0] + Z[0]) / 2 + nx * bend, (A[1] + Z[1]) / 2 + ny * bend], p = cut(A, ...c), q = cut(Z, ...c), g = Math.atan2(q[1] - c[1], q[0] - c[0]);
    const head = [.42, -.42].map(u => `L${f(q[0] - 13 * Math.cos(g + u))} ${f(q[1] - 13 * Math.sin(g + u))}`).join("");
    lines += `<path d="M${f(p[0])} ${f(p[1])}Q${f(c[0])} ${f(c[1])} ${f(q[0])} ${f(q[1])}" fill="none" stroke="#6b7a88" stroke-width="2.5"/><path d="M${f(q[0])} ${f(q[1])}${head}Z" fill="#6b7a88"/>`;
    if (!t) continue;
    const on = k => (1 - at) ** 2 * p[k] + 2 * at * (1 - at) * c[k] + at * at * q[k], flat = Math.abs(dy) < 30, steep = Math.abs(dx) < 30, up = bend ? Math.sign(bend) : flat ? -Math.sign(dx) : 0;
    labels += X(f(on(0) + (steep ? nx * up * 10 : 0)), f(on(1) + (flat ? ny * up * 13 : 0)), t, 15, INK, steep && up ? (nx * up > 0 ? "start" : "end") : "middle", 'paint-order="stroke" stroke="#fff" stroke-width="5" stroke-linejoin="round"');
  }
  const boxes = Object.entries(d.nodes).map(([id, [x, y, t]]) => `<g data-node="${id}">${R(x - w(t) / 2, y - B / 2, w(t), B, "#fff", 8, 'stroke="#6b7a88" stroke-width="2"')}${X(x, y, t, 17, INK, "middle", 'font-weight="700"')}</g>`).join("");
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="State diagram">${lines}${boxes}${labels}</svg>`;
}

// ------------------------------------------------------------------ the page of one step
function buildStep(id, e) {
  const sec = $(id), old = [...sec.childNodes], usable = e.file && id !== "uji";
  const panels = Object.keys(PANELS).filter(k => !(k === "data" && !e.data) && !(k === "uji" && !e.test));
  sec.classList.add("step");
  sec.innerHTML = `<div class="phead">${PROJECTS[id] ? '<button data-tab="daftar">← Proyek</button>' : ""}<h2>${esc(e.title)}</h2><button class="primary" data-install="${e.file}">Upload program${usable ? "" : " 05"}</button>${panels.map(k => `<button data-panel="${k}" aria-expanded="false">${PANELS[k]}</button>`).join("")}</div>
    <p class="warn" data-warn hidden></p>
    <div class="goal card"><p><b>Yang dilakukan:</b> ${esc(e.goal)}</p>${e.how ? `<p><b>Cara memakai:</b> ${esc(e.how)}</p><p class="hint">Pengguna: ${esc(e.user)}. Fungsi sensor: ${esc(e.sensor)}.</p>` : ""}</div>
    <div class="body"><div class="dock"></div><div class="mainCol"><div class="output"></div><div class="explain card"><h2>Cara kerja</h2>
      <div class="story"><div class="pics"><svg class="scene" viewBox="0 0 570 330" role="img" aria-label="Ilustrasi eksperimen"></svg><svg class="chart" viewBox="0 0 450 330" role="img" aria-label="Sinyal pada ilustrasi"></svg></div>
        <p class="cap"></p><div class="ctl"><button class="playstory">Pause</button>${e.story.map((_, i) => `<button class="chip" data-phase="${i}" aria-label="Bagian ${i + 1}">${i + 1}</button>`).join("")}</div></div>
      <h3>Flowchart</h3><ol class="flow">${e.flow.map(([t, d, code], i) => `<li><button ${code ? `data-jump="${esc(code)}" title="Buka kode bagian ini"` : "disabled"}><b>${i + 1}. ${esc(t)}</b><span>${esc(d)}</span><output></output>${code ? "<i>kode</i>" : ""}</button></li>`).join("")}</ol>
      ${e.states ? `<h3>State Diagram <span class="src"></span></h3><div class="states">${diagram(e.states)}</div>` : ""}
      <h3>Coba dan amati</h3><table class="try"><thead><tr><th>Yang dicoba</th><th>Yang seharusnya terlihat</th><th>Mengapa</th></tr></thead><tbody>${e.tryit.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>
      ${e.challenge ? `<p class="challenge"><b>Tantangan:</b> ${esc(e.challenge)}</p>` : ""}
      <details class="terms"><summary>Istilah pada halaman ini</summary><dl>${e.terms.map(([t, d]) => `<dt>${esc(t)}</dt><dd>${esc(d)}</dd>`).join("")}</dl></details>
    </div></div></div>`;
  sec.querySelector(".output").append(...old);
  OPEN[id] = new Set();
  e.st = prepare(e);
}
for (const [id, e] of Object.entries(EXPLAIN)) buildStep(id, e);
OPEN.pasang = new Set();
window.STEPS = { EXPLAIN, OPEN };                       // for the tests

// ------------------------------------------------------------------ panels: one copy of each, moved into the page that shows it
function dock() {
  const open = OPEN[tab] || new Set();
  for (const k of Object.keys(PANELS)) {
    const el = $(k + "Panel"), home = k === "kabel" && tab === "rangkaian" ? "kabelHome" : k === "uji" && tab === "uji" ? "ujiHome" : null;
    const to = home ? $(home) : open.has(k) ? $(tab).querySelector(".dock") : $("panels");
    if (el.parentElement !== to || to !== $("panels")) to.append(el);
    el.classList.toggle("docked", to.classList.contains("dock"));
  }
  document.querySelectorAll(`#${tab} .phead [data-panel]`).forEach(b => b.setAttribute("aria-expanded", open.has(b.dataset.panel)));
  document.querySelector("main").classList.toggle("wide", open.size > 0 || tab === "rangkaian");
  $(tab).classList.toggle("split", open.size > 0);
  if (open.has("kode") && window.SOURCE && EXPLAIN[tab] && CODE.program !== EXPLAIN[tab].file) openCode(EXPLAIN[tab].file);
  if (open.has("kode") && window.SOURCE) { $("kodeLabel").hidden = tab !== "pasang"; marks(); }
  if (EXPLAIN[tab] && EXPLAIN[tab].test) $("ujiSensor").value = EXPLAIN[tab].test;
  $("ujiPilih").hidden = tab !== "uji"; if (tab === "uji") ujiProgram();
}
function panel(k, on) {
  if (!OPEN[tab]) return;
  const want = on ?? !OPEN[tab].has(k);
  if (want) OPEN[tab].add(k); else OPEN[tab].delete(k);
  dock();
  if (want) $(k + "Panel").scrollIntoView({ block: "nearest", behavior: "smooth" });
}
const fileOf = (program, f) => f || program + ".ino";
function jump(where) {                                 // "file|text": open the code here and select that line
  if (!window.SOURCE) return;
  const [f, text] = [where.slice(0, where.indexOf("|")), where.slice(where.indexOf("|") + 1)], program = EXPLAIN[tab].file;
  panel("kode", true);
  if (CODE.program !== program) openCode(program);
  openFile(fileOf(program, f));
  selectText(text);
}
document.addEventListener("click", ev => {
  const b = ev.target.closest("button");
  if (!b) return;
  if (b.dataset.panel) panel(b.dataset.panel, b.classList.contains("shutPanel") ? false : undefined);
  if (b.dataset.jump) jump(b.dataset.jump);
  if (b.dataset.phase !== undefined) { STORY.t = EXPLAIN[tab].st.at[+b.dataset.phase] + (STORY.playing ? 0 : EXPLAIN[tab].story[+b.dataset.phase][0] * .999); STORY.shown = ""; }
  if (b.classList.contains("playstory")) { STORY.playing = !STORY.playing; STORY.shown = ""; }
});

// ------------------------------------------------------------------ data panel
function drawData() {
  const kinds = EXPLAIN[tab].data || [], key = tab;
  if ($("dataTabel").dataset.k !== key) {
    $("dataTabel").dataset.k = key;
    $("dataTabel").tBodies[0].replaceChildren(...kinds.map(([k, t]) => { const r = document.createElement("tr"); for (const x of [k, t, ""]) r.append(Object.assign(document.createElement("td"), { textContent: x })); return r; }));
  }
  [...$("dataTabel").rows].slice(1).forEach((r, i) => { const t = s.last[kinds[i][0]] || "---"; if (r.cells[2].textContent !== t) r.cells[2].textContent = t; });
  const text = monText(MON.rows.slice(-14)) || "Belum ada data. Tekan Hubungkan USB atau Demo/Simulasi.";
  if ($("dataLog").textContent !== text) $("dataLog").textContent = text;
}

// ------------------------------------------------------------------ every 40 ms: illustration, live numbers, highlighted state
function stepFrame(fresh) {
  const e = EXPLAIN[tab];
  if (!e || document.hidden) return;
  if (OPEN[tab].has("data")) drawData();
  const sec = $(tab), t = performance.now() / 1000, dt = Math.min(.2, t - STORY.last), st = e.st;
  STORY.last = t;
  if (STORY.tab !== tab) { STORY.tab = tab; STORY.t = 0; STORY.shown = ""; }
  if (STORY.playing) STORY.t = (STORY.t + dt) % st.T;
  const p = value(e, st, STORY.t), i = phase(st, STORY.t), box = sec.querySelector(".story").getBoundingClientRect(), seen = box.bottom > 0 && box.top < innerHeight;
  if (seen && (STORY.playing || STORY.drawn !== tab + STORY.t)) {
    STORY.drawn = tab + STORY.t;
    sec.querySelector(".scene").innerHTML = SCENE[p.scene](p);
    sec.querySelector(".chart").innerHTML = CHART[p.chart || p.scene](st, STORY.t / st.T, p);
  }
  const mark = tab + i + STORY.playing;
  if (STORY.shown !== mark) {
    STORY.shown = mark;
    sec.querySelector(".cap").textContent = i + 1 + ". " + e.story[i][1];
    sec.querySelector(".playstory").textContent = STORY.playing ? "Pause" : "Play";
    sec.querySelectorAll(".chip").forEach((c, k) => c.setAttribute("aria-current", k === i));
    sec.querySelectorAll(".flow li").forEach((li, k) => li.classList.toggle("on", k === p.at));
  }
  sec.querySelectorAll(".flow output").forEach((o, k) => { const f = e.flow[k][3], v = f && fresh ? f() : null, text = !f ? "" : v === null || v === undefined || v === "" ? "---" : String(v); if (o.textContent !== text) o.textContent = text; });
  if (e.states) {
    const live = fresh ? e.states.now() : null, on = live || p.node;
    sec.querySelectorAll(".states [data-node]").forEach(g => { const c = g.dataset.node !== on ? "" : live ? "live" : "demo"; if (g.getAttribute("class") !== c) g.setAttribute("class", c); });
    const src = live ? "hijau: state board sekarang" : "biru: state pada ilustrasi";
    if (sec.querySelector(".src").textContent !== src) sec.querySelector(".src").textContent = src;
  }
}
