"use strict";
let frozen = null;                        // screenshots: the recording stops at this time
const now = () => frozen ?? performance.now() / 1000;
const put = (id, text) => { if ($(id).textContent !== String(text)) $(id).textContent = text; };
const TABS = { rangkaian: "Rangkaian", serial: "Serial monitor", scan: "0. I2C scanner", mulai: "Cek sensor", dekat: "1. Proximity", cahaya: "2. Cahaya", warna: "3. Warna", gesture: "4. Gesture", proyek: "5. Gabungan", daftar: "10 Proyek", pasang: "Upload program", uji: "User test" };
const PROGRAM = { rangkaian: "000", mulai: "00", serial: "0000", scan: "000", dekat: "01", cahaya: "02", warna: "03", gesture: "04", proyek: "05", daftar: "p01", pasang: "00", uji: "04" };
for (const id of Object.keys(PROJECTS)) PROGRAM[id] = id;
const ARAH = { KANAN: "→", KIRI: "←", ATAS: "↑", BAWAH: "↓", "TIDAK JELAS": "?" };
const KARTU = [["MERAH", "Panggil perawat", "#c22020"], ["HIJAU", "Makanan", "#1b7a1b"], ["BIRU", "Air minum", "#0f62ac"], ["KUNING", "Toilet", "#e0b000"]];

let s, mode = "off", lastLine = 0, lastData = 0, tab = "rangkaian", isFresh = false;
function reset() {
  s = { last: {}, raw: null, g: null, lift: false, decided: false, modules: {}, prox: null, near: false, progress: 0, lamp: false, nurse: "", light: null, bright: true, trace: [], rgb: null, pct: null, diff: 0, calibrated: false, card: false, guess: -1, picked: -1, cardText: "",
        page: 1, text: 100, gesture: "", open: null, image: 1, zoom: 1, cmd: "", history: [], u: {}, scanning: [], found: [], near10: -1, voice: !document.getElementById("p7v") || document.getElementById("p7v").checked };
}
reset();

// ------------------------------------------------------------------ one line from the MCU
function onLine(line) {
  const f = line.trim().split(",");
  const n = f.map(Number);
  s.last[f[0][0] === "#" ? "#" : f[0]] = line.trim();
  const ok = (len, from) => f.length === len && n.slice(from).every(Number.isFinite);
  if (f[0] === "P" && ok(6, 1)) {
    s.raw = n[2];
    s.prox = n[3];
    s.near = n[4] === 1;
    s.progress = n[5];
    s.near10 = n[4];
  }
  else if (f[0] === "L" && ok(5, 1)) { s.light = n[3]; s.bright = n[4] === 1; s.trace.push([n[1] / 1000, n[2], n[3]]); if (s.trace.length > 400) s.trace.shift(); }
  else if (f[0] === "W" && ok(12, 1)) { s.rgb = n.slice(2, 5); s.pct = n.slice(5, 8); s.diff = n[8]; s.guess = n[9]; s.card = n[10] === 1; s.calibrated = n[11] === 1; if (!s.card) { s.picked = -1; s.decided = false; if (s.check !== "COCOK") s.check = ""; } }
  else if (f[0] === "S" && ok(5, 1)) { s.modules.ID_NILAI = "0x" + n[2].toString(16).toUpperCase().padStart(2, "0"); s.modules.PROXIMITY = n[3]; s.modules.CLEAR = n[4]; }
  else if (f[0] === "K" && ok(3, 1)) { s.open = n[2] === 1; note(s.open ? "Kunci terbuka" : "Terkunci"); }
  else if (f[0] === "C" && f.length === 3) onCommand(f[2]);
  else if (f[0] === "E" && f.length === 3) onEvent(f[2]);
  else if (f[0] === "I" && f.length === 3) s.modules[f[1]] = f[2] === "1";
  else if (f[0] === "U" && f.length === 4 && Number.isFinite(n[3])) {
    const p = PROJECTS[tab], first = s.u[f[2]] === undefined, changed = s.u[f[2]] !== n[3];
    s.u[f[2]] = n[3];
    if (f[2] === "MULAI") s.scanning = [];
    if (f[2] === "modul I2C ditemukan") s.scanning.push(n[3]);
    if (f[2] === "JUMLAH") s.found = s.scanning;
    if (p && p.value) p.value(f[2], n[3], changed || f[2] === "UCAP", n[1]);
  }
  else if (f[0] === "G" && ok(5, 1)) s.g = n.slice(2, 5);
  else if (f[0] !== "G") return;
  if ($("notice").textContent === NO_DATA) notice("");
  lastLine = now();
}
function note(t) { s.history.unshift(t); s.history.length = Math.min(8, s.history.length); s.histDirty = true; }
function onEvent(e) {
  const p = PROJECTS[tab];
  if (p && p.event) p.event(e);
  if (e === "TEKAN SINGKAT") { s.lamp = !s.lamp; test("dekat", e); }
  else if (e === "TEKAN LAMA") { s.nurse = "DIPANGGIL"; test("dekat", e); }
  else if (e.startsWith("KARTU ")) { s.picked = KARTU.findIndex(k => k[0] === e.slice(6)); s.cardText = e; s.decided = true; test("warna", e.slice(6)); }
  else if (e === "TIDAK DIKENAL") { s.cardText = e; s.picked = -1; s.decided = true; test("warna", e); }
  else if (e === "PUTIH OK" || e === "TERLALU GELAP" || e === "CONTOH DISIMPAN") s.cardText = e;
  else if (e === "TAHAN") s.gesture = e;
  else if (ARAH[e]) {
    s.gesture = e;
    if (e === "KANAN") s.page = Math.min(12, s.page + 1);
    if (e === "KIRI") s.page = Math.max(1, s.page - 1);
    if (e === "ATAS") s.text = Math.min(200, s.text + 20);
    if (e === "BAWAH") s.text = Math.max(60, s.text - 20);
    test("gesture", e);
  }
  else if (e === "ABAIKAN") { s.cmd = "DIABAIKAN"; note("Diabaikan karena terkunci"); }
}
const COMMAND_GESTURE = { BERIKUT: "KANAN", SEBELUM: "KIRI", PERBESAR: "ATAS", PERKECIL: "BAWAH" };
function onCommand(c) {
  s.cmd = c; note(c);
  if (c === "BERIKUT") s.image = Math.min(12, s.image + 1);
  if (c === "SEBELUM") s.image = Math.max(1, s.image - 1);
  if (c === "PERBESAR") s.zoom = Math.min(3, s.zoom * 1.4);
  if (c === "PERKECIL") s.zoom = Math.max(1, s.zoom / 1.4);
  test("gesture", COMMAND_GESTURE[c]);
}

// ------------------------------------------------------------------ connections: USB, Python bridge, recording
let port = null, reader = null, writer = null, source = null, timer = null;
const INCOMPLETE = "Sebagian file halaman gagal dimuat. Muat ulang halaman (Ctrl+F5).";
function notice(t) { $("notice").textContent = t; $("notice").hidden = !t; }
// The USB lines of the ESP32-C3: DTR=1 RTS=0 asks for download mode, both 0 cancels it, DTR=0 RTS=1 resets the chip.
// Windows sends a change of RTS only together with DTR, so both are always set, RTS first.
async function setLines(p, dtr, rts) {
  await p.setSignals({ requestToSend: rts });
  await p.setSignals({ dataTerminalReady: dtr });
}
const pause = ms => new Promise(r => setTimeout(r, ms));
async function resetBoard(p) {                // start the program that is in flash
  await setLines(p, false, false);
  await pause(50);
  await setLines(p, false, true);
  await pause(150);
  await setLines(p, false, false);
}
async function stopAll() {
  if (timer) { clearInterval(timer); timer = null; }
  if (source) { source.close(); source = null; }
  mode = "off";
  if (port) { const p = port; port = null; await setLines(p, false, false).catch(() => {}); if (reader) await reader.cancel().catch(() => {}); if (writer) { writer.releaseLock(); writer = null; } await p.close().catch(() => {}); }
  $("usb").textContent = "Hubungkan USB"; $("py").textContent = "Pakai aplikasi Python"; $("play").textContent = "Demo/Simulasi";
}
async function send(t) {
  if (writer) await writer.write(new TextEncoder().encode(t)).catch(() => {});
  else if (source) fetch("http://127.0.0.1:8765/send", { method: "POST", body: t }).catch(() => {});
}
async function usb(chosen, quiet) {
  if (port) return stopAll();
  await stopAll();
  let p = chosen;
  if (!p) try { p = await navigator.serial.requestPort(); } catch (e) { return false; }
  try { await p.open({ baudRate: 115200 }); }
  catch (e) { if (!quiet) notice("Port tidak dapat dibuka. Tutup Serial Monitor dan hmi_pc.py, atau tekan Pakai aplikasi Python."); return false; }
  notice(""); reset(); lastLine = lastData = 0; MON.partial = ""; monAdd("USB terhubung", "!"); port = p; mode = "usb"; writer = p.writable.getWriter(); $("usb").textContent = "Putuskan USB";
  await setLines(p, false, false).catch(() => {});
  send("?");
  readPort(p);
  watchStart(p);
  return true;
}
// connected but silent: reset the board once, then say what to do
async function watchStart(p) {
  await pause(2500);
  if (port !== p || lastData) return;
  await resetBoard(p).catch(() => {});
  await pause(1200);
  if (port !== p || lastData) return;
  send("?");
  await pause(1800);
  if (port === p && !lastData && !(FIRMWARE_TAB[installed] === "gesture")) notice(NO_DATA);
}
const NO_DATA = "USB terhubung, tetapi board tidak mengirim data. Tekan RST pada board. Bila tetap kosong, cabut dan pasang lagi kabel USB, lalu upload program lagi.";
async function readPort(p) {
  let rest = "", failed = false;
  const dec = new TextDecoder();
  while (port === p && p.readable && !failed) {
    reader = p.readable.getReader();
    try {
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        lastData = now(); MON.bytes += value.length; MON.dirty = true;
        const parts = (rest + dec.decode(value, { stream: true })).split("\n");
        rest = parts.pop().slice(-500);
        parts.forEach(rx);
        MON.partial = rest;
      }
      failed = true;
    } catch (e) { failed = e.name === "NetworkError"; }
    finally { reader.releaseLock(); reader = null; }
  }
  if (port === p) { notice("USB terputus. Periksa kabel, lalu hubungkan lagi."); await stopAll(); }
}
async function python() {
  if (source) return stopAll();
  await stopAll();
  reset(); lastLine = 0; mode = "py"; $("py").textContent = "Putuskan Python"; put("pyStatus", "Menghubungi aplikasi Python.");
  source = new EventSource("http://127.0.0.1:8765/events");
  source.onopen = () => { notice(""); put("pyStatus", "Tersambung. Window ini dapat ditutup."); send("?"); };
  source.onmessage = e => rx(JSON.parse(e.data));
  source.onerror = () => { notice("Aplikasi Python belum merespon. Jalankan python hmi_pc.py di komputer ini."); put("pyStatus", "Belum ada jawaban. Jalankan python hmi_pc.py, dan izinkan akses local network bila browser memintanya."); };
}
async function play(id) {
  if (!window.DEMO) return notice(INCOMPLETE);
  if (timer) return stopAll();
  await stopAll();
  reset(); mode = "play"; $("play").textContent = "Hentikan";
  const rows = window.DEMO[id || PROGRAM[tab]];
  let i = 0, t0 = now();
  timer = setInterval(() => {
    while (i < rows.length && rows[i][0] <= now() - t0) rx(rows[i++][1]);
    if (i >= rows.length && now() - t0 > rows[rows.length - 1][0] + 2) { i = 0; t0 = now(); reset(); }
  }, 20);
}

// ------------------------------------------------------------------ user test
let trial = null;
const results = [];
const TARGETS = { gesture: ["KANAN", "KIRI", "ATAS", "BAWAH"], dekat: ["TEKAN SINGKAT", "TEKAN LAMA"], warna: KARTU.map(k => k[0]) };
function startTest(kind) {
  if (mode !== "usb" && mode !== "py") { put("ujiTarget", "Board belum terhubung"); put("ujiHint", "Tekan Hubungkan USB dahulu. Uji memerlukan gerakan peserta, sehingga tidak dapat memakai Demo/Simulasi."); return; }
  clearTimeout(trial && trial.timer);
  trial = { kind, sensor: $("ujiSensor").value, who: $("who").value.trim() || "P?", n: 0, count: 0, target: null };
  if (kind === "diam") {
    put("ujiTarget", "Bekerja biasa"); put("ujiHint", "Jangan memberi perintah selama 30 detik.");
    const mine = trial;
    trial.timer = setTimeout(() => { if (trial !== mine) return; results.push([mine.who, mine.sensor, "false trigger", "", "", mine.count, 30000]); trial = null; put("ujiTarget", mine.count + " false trigger"); put("ujiHint", mine.count ? "dalam 30 detik. Cari gerakan yang memicunya." : "dalam 30 detik. Tidak ada perintah yang muncul tanpa diminta."); table(); }, 30000);
  } else next();
}
function next() {
  if (!trial) return;
  if (trial.n === 10) { const mine = results.slice(-10), right = mine.filter(r => r[5]); trial = null; put("ujiTarget", right.length + " dari 10 benar"); put("ujiHint", "Selesai. Hasil semua peserta ada di tabel."); return; }
  trial.n++;
  const list = TARGETS[trial.sensor];
  trial.target = list[Math.floor(Math.random() * list.length)];
  trial.t0 = now();
  put("ujiTarget", (trial.sensor === "warna" ? "Kartu " : "") + trial.target + " " + (ARAH[trial.target] || "")); put("ujiHint", "Trial " + trial.n + " dari 10");
}
function test(sensor, answer) {
  if (!trial || trial.sensor !== sensor) return;
  if (trial.kind === "diam") { trial.count++; return; }
  if (!trial.target) return;
  const good = answer === trial.target, ms = Math.round((now() - trial.t0) * 1000);
  results.push([trial.who, sensor, "perintah", trial.target, answer, good ? 1 : 0, ms]);
  put("ujiTarget", good ? "Benar" : "Salah: " + answer); put("ujiHint", ms + " ms");
  trial.target = null; put("ujiTarget", good ? "Benar" : "Salah"); put("ujiHint", (good ? "" : "Yang terbaca: " + answer + ". ") + "Waktu " + ms + " ms"); trial.timer = setTimeout(next, 1200); table();
}
function table() {
  const t = $("ujiTabel");
  t.replaceChildren();
  const row = (cells, tag) => { const r = t.insertRow(); cells.forEach(c => { const e = document.createElement(tag); e.textContent = c; r.append(e); }); };
  row(["Yang diuji", "Trial", "Benar", "Waktu median"], "th");
  for (const k of Object.keys(TARGETS)) {
    const r = results.filter(x => x[1] === k && x[2] === "perintah");
    const ms = r.filter(x => x[5]).map(x => x[6]).sort((a, b) => a - b);
    if (r.length) row([k, r.length, Math.round(100 * ms.length / r.length) + " %", ms.length ? ms[ms.length >> 1] + " ms" : "---"], "td");
    const d = results.filter(x => x[1] === k && x[2] === "false trigger");
    if (d.length) row([k + ", false trigger", d.length + "×", d.reduce((a, x) => a + x[5], 0), "dalam " + 30 * d.length + " s"], "td");
  }
}
function csv() {
  const cell = v => { v = String(v); return '"' + (/^[=+@-]/.test(v) ? "'" + v : v).replace(/"/g, '""') + '"'; };
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob(["peserta,sensor,uji,target,jawaban,hasil,ms\n" + results.map(r => r.map(cell).join(",")).join("\n") + "\n"], { type: "text/csv" }));
  a.download = "uji.csv"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

// ------------------------------------------------------------------ drawing
function drawLight() {
  const g = $("grafik").getContext("2d"), L = s.trace, W = 360, H = 200;
  g.clearRect(0, 0, W, H);
  if (!L.length) return;
  const end = L[L.length - 1][0], pts = L.filter(p => p[0] > end - 12), top = Math.max(500, ...pts.map(p => p[1])) * 1.05, y = v => H - 6 - v / top * (H - 12);
  for (const [v, c] of [[400, "#d59b00"], [200, "#c22020"]]) { g.strokeStyle = c; g.setLineDash([8, 6]); g.beginPath(); g.moveTo(0, y(v)); g.lineTo(W, y(v)); g.stroke(); }
  g.setLineDash([]); g.lineWidth = 3; g.strokeStyle = "#2a78d6"; g.beginPath();
  pts.forEach((p, i) => (i ? g.lineTo(W - (end - p[0]) / 12 * W, y(p[2])) : g.moveTo(W - (end - p[0]) / 12 * W, y(p[2])))); g.stroke(); g.lineWidth = 1;
}
function frame() {
  const fresh = mode !== "off" && lastLine && now() - lastLine < (tab === "scan" ? 6 : 1.5), quiet = tab === "gesture";   // program 04 is silent between gestures
  const text = mode === "off" ? "TIDAK TERHUBUNG" : fresh || (quiet && lastLine) ? "TERHUBUNG" : lastLine ? "DATA TERPUTUS" : "MENUNGGU DATA";
  isFresh = text === "TERHUBUNG";
  if (tab === "serial") { drawMonitor(); if (mode !== "off") { const live = lastData && now() - lastData < 3; put("status", live ? "TERHUBUNG" : lastData ? "TIDAK ADA DATA BARU" : "MENUNGGU DATA"); $("status").className = live ? "ok" : ""; return; } }
  put("status", text); $("status").className = text === "TERHUBUNG" ? "ok" : text === "DATA TERPUTUS" ? "bad" : "";
  if (tab === "mulai") {
    for (const li of $("modules").children) { const v = s.modules[li.dataset.m], b = li.lastChild; b.textContent = v === undefined || !fresh ? "---" : v === true ? "ADA" : v === false ? "TIDAK ADA" : v; b.className = v === true ? "ok" : v === false ? "no" : ""; }
  } else if (tab === "scan") drawScan(fresh);
  else if (tab === "dekat") {
    const on = fresh && s.near;
    put("pr", fresh && s.prox !== null ? s.prox : "---"); put("tombol", !fresh ? "---" : on ? (s.progress >= 100 ? "TERPILIH" : "TAHAN") : "SIAP"); put("lampu", s.lamp ? "NYALA" : "MATI"); put("perawat", s.nurse || "---");
    $("cincin").className = on ? "on" : ""; $("cincin").style.setProperty("--p", on ? s.progress : 0);
  } else if (tab === "cahaya") {
    const known = fresh && s.light !== null;
    put("lux", known ? Math.round(s.light) : "---"); put("tema", known ? (s.bright ? "TERANG" : "GELAP") : "---"); $("pasien").className = s.bright ? "" : "gelap"; drawLight();
  } else if (tab === "warna") {
    const known = fresh && s.calibrated && s.card;
    put("persen", known ? "R " + s.pct[0] + " G " + s.pct[1] + " B " + s.pct[2] : "---"); put("beda", known ? s.diff : "---");
    put("kartuEv", !fresh ? "---" : !s.calibrated ? "BELUM KALIBRASI" : s.card ? s.cardText || "MEMBACA" : "TANPA KARTU");
    $("contoh").style.background = known ? "rgb(" + s.pct.map(v => Math.round(255 * v / Math.max(...s.pct))).join(",") + ")" : "#fff";
    [...$("kartu").children].forEach((d, i) => { d.className = (known && s.guess === i ? "on" : "") + (fresh && s.picked === i ? " picked" : ""); });
  } else if (PROJECTS[tab] && PROJECTS[tab].draw) { PROJECTS[tab].draw(fresh); warnProgram(fresh); }
  else if (tab === "gesture") { put("halaman", s.page); put("teks", s.text); put("arah", ARAH[s.gesture] || "---"); put("arahNama", s.gesture); }
  else if (tab === "proyek" || tab === "p01") {
    if (tab === "p01") warnProgram(fresh);
    const known = fresh && s.open !== null;
    put("kunci", known ? (s.open ? "TERBUKA" : "TERKUNCI") : "---"); $("kunci").className = "lock" + (known ? (s.open ? " open" : " shut") : "");
    put("cmd", s.cmd || "---"); put("nomor", s.image + " / 12"); $("dwell").value = fresh ? s.progress : 0; $("ctBox").classList.toggle("gelap", s.light !== null && !s.bright);
    const src = "scans/ct" + String(s.image).padStart(2, "0") + ".jpg";
    if ($("ct").getAttribute("src") !== src) $("ct").src = src;
    $("ct").style.transform = `scale(${s.zoom})`;
    if (s.histDirty) { s.histDirty = false; $("riwayat").replaceChildren(...s.history.map(x => { const li = document.createElement("li"); li.textContent = x; return li; })); }
  }
}

// I2C scanner: which addresses answer, and what is wrong with the wires
const I2C = { 0x39: "APDS-9960", 0x1e: "kompas HMC5883L", 0x29: "jarak VL53L0X", 0x3c: "layar OLED", 0x48: "ADC ADS1115", 0x57: "MAX30102 atau EEPROM", 0x68: "MPU6050 atau DS3231", 0x76: "tekanan BMP280" };
const hex = a => "0x" + a.toString(16).toUpperCase().padStart(2, "0");
for (let a = 0; a < 128; a++) { const d = document.createElement("div"); d.textContent = a.toString(16).toUpperCase().padStart(2, "0"); d.title = hex(a); $("scanGrid").append(d); }
function drawScan(fresh) {
  const known = fresh && s.u.JUMLAH !== undefined, ok = known && s.found.includes(0x39) && !s.u["SCL dan SDA tertukar"];
  [...$("scanGrid").children].forEach((d, a) => { d.className = known && s.found.includes(a) ? (a === 0x39 ? "on good" : "on") : a < 1 || a > 126 ? "off" : ""; });
  put("scanSda", known ? (s.u.SDA ? "ADA" : "TIDAK ADA") : "---"); put("scanScl", known ? (s.u.SCL ? "ADA" : "TIDAK ADA") : "---");
  put("scanList", known ? s.found.map(a => hex(a) + " " + (I2C[a] || "")).join(", ") || "tidak ada" : "---");
  const [t, c, why] = mode === "off" ? ["BELUM TERHUBUNG", "", "Tekan Hubungkan USB. Bila scanner belum ada di board, tekan Upload program."]
    : !lastLine ? ["MENUNGGU DATA", "shut", "Board belum mengirim data. Tunggu 5 detik. Bila tetap, tekan RST pada board, atau tekan Upload program."]
    : !fresh ? ["DATA TERPUTUS", "alarm", "Board berhenti mengirim. Periksa kabel USB, lalu tekan RST."]
    : !known ? ["BUKAN SCANNER", "shut", "Board berisi program lain. Tekan Upload program."]
    : ok ? ["APDS-9960 DITEMUKAN", "open", "Kabel benar. Lanjutkan dengan tab Cek sensor."]
    : s.u["SCL dan SDA tertukar"] ? ["SDA DAN SCL TERTUKAR", "alarm", "Tukar kedua kabel: SDA ke GPIO6 dan SCL ke GPIO7."]
    : !s.u.SDA && !s.u.SCL ? ["TIDAK ADA PULL-UP", "alarm", "Kedua jalur tidak ditarik ke 3,3 V. Periksa kabel VCC ke 3V3, GND, SDA, dan SCL."]
    : !s.u.SDA ? ["KABEL SDA", "alarm", "SDA tidak ditarik ke 3,3 V. Periksa kabel SDA ke GPIO6."]
    : !s.u.SCL ? ["KABEL SCL", "alarm", "SCL tidak ditarik ke 3,3 V. Periksa kabel SCL ke GPIO7."]
    : s.found.length ? ["0x39 TIDAK ADA", "shut", "Ada modul lain, tetapi APDS-9960 tidak merespon."]
    : ["TIDAK ADA JAWABAN", "alarm", "Pull-up ada, tetapi tidak ada modul yang merespon. Periksa solder pin header dan kabel GND."];
  put("scanS", t); $("scanS").className = "lock big2 " + c; put("scanWhy", why);
}

// the program on the board says its number: warn when it is not the one this page needs
function warnProgram(fresh) {
  const w = $(tab).querySelector("[data-warn]"), want = +tab.slice(1), got = s.u.PROGRAM;
  const text = !fresh || mode === "play" || got === want ? "" : got ? "Board berisi program Proyek " + got + ". Tekan Upload program untuk halaman ini." : "Board belum berisi program Proyek " + want + ". Tekan Upload program.";
  w.hidden = !text;
  if (w.textContent !== text) w.textContent = text;
}

// ------------------------------------------------------------------ start
function show(id) {
  const was = tab;
  tab = id;
  if (id === "p01") $("ctP01").append($("ctBox"));
  if (id === "proyek") $("ctHome").append($("ctBox"));
  if (PROJECTS[id] && was !== id && (mode === "usb" || mode === "py")) { reset(); send("?"); }
  if (PROJECTS[id] || PROJECTS[was]) speechSynthesis?.cancel();
  document.querySelectorAll(".tab").forEach(x => x.classList.toggle("on", x.id === id));
  document.querySelectorAll("#tabs button").forEach(b => b.setAttribute("aria-selected", b.dataset.t === (PROJECTS[id] ? "daftar" : id)));
  dock();
  if (mode === "play") stopAll().then(() => play());
  s.histDirty = MON.dirty = true;
}
for (const [id, t] of Object.entries(TABS)) { const b = document.createElement("button"); b.textContent = t; b.dataset.t = id; b.setAttribute("role", "tab"); b.onclick = () => show(id); $("tabs").append(b); }
KARTU.forEach(([name, text, color], i) => {
  const d = document.createElement("div"); d.textContent = text + " (" + name.toLowerCase() + ")"; d.style.borderLeftColor = color; $("kartu").append(d);
  const b = document.createElement("button"); b.textContent = "Ajarkan " + name.toLowerCase(); b.onclick = () => send(String(i + 1)); $("ajar").append(b, " ");
});
for (const [m, text] of [["ALAMAT", "Alamat 0x39 merespon"], ["ID", "ID chip benar"], ["ID_NILAI", "ID terbaca"], ["CAHAYA", "Data cahaya"], ["CLEAR", "Cahaya (clear)"], ["PROXIMITY", "Proximity"]]) { const li = document.createElement("li"), b = document.createElement("b"); li.dataset.m = m; li.append(text, b); $("modules").append(li); }
document.addEventListener("click", e => {
  const b = e.target.closest("[data-tab]"), c = e.target.closest("[data-send]");
  if (b) show(b.dataset.tab);
  if (c) send(c.dataset.send);
});
const WIRES = [["VCC", "3V3", "Listrik 3,3 V untuk sensor (kuning)", "#e3b505"], ["GND", "GND", "Ground, acuan 0 V bersama (oranye)", "#e8761e"], ["SDA", "GPIO6", "Data I2C (merah)", "#d3262c"], ["SCL", "GPIO7", "Clock (ketukan waktu) I2C (cokelat)", "#7a4a3f"], ["USB", "port USB PC", "Listrik untuk board dan data ke halaman", "#4c5560"]];
const lightWire = n => document.querySelectorAll("#kabelGambar [data-wire]").forEach(g => g.setAttribute("opacity", !n || g.dataset.wire === n ? "1" : ".12"));
$("kabelGambar").innerHTML = window.CIRCUIT || "";
for (const [n, to, what, color] of WIRES) {
  const r = $("kabelTabel").insertRow(), dot = document.createElement("span");
  dot.className = "dot"; dot.style.background = color; r.tabIndex = 0;
  r.insertCell().append(dot, n === "USB" ? "Kabel data USB-C" : n); r.insertCell().append(to); r.insertCell().append(what);
  r.onpointerenter = r.onfocus = () => lightWire(n); r.onpointerleave = r.onblur = () => lightWire("");
}
$("usb").onclick = () => usb(); $("py").onclick = () => { if (source) return python(); put("pyStatus", ""); $("pyDialog").showModal(); };
$("pySambung").onclick = () => { if (!source) python(); }; $("pyTutup").onclick = () => $("pyDialog").close();
for (const [n, text] of Object.entries(window.PYTHON || {})) {
  const b = document.createElement("button"); b.textContent = n; b.setAttribute("role", "tab");
  b.onclick = () => { $("pyKode").textContent = text; $("pyKode").scrollTop = 0; [...$("pyFiles").children].forEach(x => x.setAttribute("aria-selected", x === b)); };
  $("pyFiles").append(b); if (n === "hmi_pc.py") b.click();
}
 $("play").onclick = () => play(); $("putih").onclick = () => send("W");
function ujiProgram() {                            // each test needs its own program
  const f = { gesture: "04_gesture", dekat: "01_dekat", warna: "03_warna" }[$("ujiSensor").value], b = $("uji").querySelector(".phead [data-install]");
  EXPLAIN.uji.file = f; b.dataset.install = f; b.textContent = "Upload program " + f.slice(0, 2);
  if (tab === "uji" && OPEN.uji.has("kode") && window.SOURCE) openCode(f);
}
$("ujiSensor").onchange = ujiProgram;
$("ujiMulai").onclick = () => startTest("perintah"); $("ujiDiam").onclick = () => startTest("diam"); $("ujiCsv").onclick = csv;
$("ujiStop").onclick = () => { if (trial) { clearTimeout(trial.timer); trial = null; put("ujiTarget", "Dihentikan"); put("ujiHint", ""); } };
if (!("serial" in navigator)) { $("usb").disabled = true; notice("Browser ini tidak mendukung Web Serial. Pakai Chrome atau Edge di komputer."); }
