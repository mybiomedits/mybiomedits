"use strict";
// Writes a precompiled program to the ESP32-C3 over Web Serial. vendor/esptool-js.js is Espressif's esptool-js 0.7.1 (Apache-2.0).
const FIRMWARE_NAMES = { "0000_tes_serial": "Tes serial", "000_scan_i2c": "0. I2C scanner", "00_cek_sensor": "Cek sensor", "01_dekat": "1. Proximity", "02_cahaya": "2. Cahaya", "03_warna": "3. Warna", "04_gesture": "4. Gesture", "05_gabungan": "5. Gabungan" };
for (const [id, p] of Object.entries(PROJECTS)) FIRMWARE_NAMES[p.file] = "Proyek " + +id.slice(1) + ": " + p.title;
const FIRMWARE_TAB = { "0000_tes_serial": "serial", "000_scan_i2c": "scan", "00_cek_sensor": "mulai", "01_dekat": "dekat", "02_cahaya": "cahaya", "03_warna": "warna", "04_gesture": "gesture", "05_gabungan": "proyek" };
for (const [id, p] of Object.entries(PROJECTS)) FIRMWARE_TAB[p.file] = id;

// MD5, because the chip reports the MD5 of what it stored and browsers have no MD5
function md5(bytes) {
  const K = Array.from({ length: 64 }, (_, i) => Math.floor(Math.abs(Math.sin(i + 1)) * 2 ** 32)), R = [7, 12, 17, 22, 5, 9, 14, 20, 4, 11, 16, 23, 6, 10, 15, 21];
  const len = ((bytes.length + 8 >> 6) + 1) * 64, m = new Uint8Array(len), view = new DataView(m.buffer);
  m.set(bytes); m[bytes.length] = 0x80;
  view.setUint32(len - 8, bytes.length * 8 >>> 0, true); view.setUint32(len - 4, Math.floor(bytes.length / 2 ** 29), true);
  let [a0, b0, c0, d0] = [0x67452301, 0xefcdab89, 0x98badcfe, 0x10325476];
  for (let p = 0; p < len; p += 64) {
    let [a, b, c, d] = [a0, b0, c0, d0];
    for (let i = 0; i < 64; i++) {
      let f, g;
      if (i < 16) { f = b & c | ~b & d; g = i; } else if (i < 32) { f = d & b | ~d & c; g = (5 * i + 1) % 16; } else if (i < 48) { f = b ^ c ^ d; g = (3 * i + 5) % 16; } else { f = c ^ (b | ~d); g = 7 * i % 16; }
      const t = a + f + K[i] + view.getUint32(p + 4 * g, true) | 0, r = R[(i >> 4) * 4 + i % 4];
      a = d; d = c; c = b; b = b + (t << r | t >>> 32 - r) | 0;
    }
    a0 = a0 + a | 0; b0 = b0 + b | 0; c0 = c0 + c | 0; d0 = d0 + d | 0;
  }
  const out = new DataView(new ArrayBuffer(16));
  [a0, b0, c0, d0].forEach((v, i) => out.setUint32(4 * i, v, true));
  return [...new Uint8Array(out.buffer)].map(x => x.toString(16).padStart(2, "0")).join("");
}

let installing = false, installed = "";
function progress(text, pct, kind) {
  $("pasangText").textContent = text; $("pasangText").className = kind || "";
  if (pct !== null) $("pasangBar").value = pct;
}
async function firmware(name) {
  const r = await fetch("firmware/" + name + ".bin", { cache: "no-cache" });
  if (!r.ok) throw new Error("File program tidak ditemukan (" + r.status + ").");
  const data = new Uint8Array(await r.arrayBuffer()), want = (window.FIRMWARE || {})[name];
  const sum = [...new Uint8Array(await crypto.subtle.digest("SHA-256", data))].map(x => x.toString(16).padStart(2, "0")).join("");
  if (!want || data.length !== want.size || sum !== want.sha256) throw new Error("File program rusak atau versinya berbeda. Muat ulang halaman, lalu coba lagi.");
  return data;
}
async function install(name) {
  if (installing) return;
  $("pasangJudul").textContent = FIRMWARE_NAMES[name]; $("pasangLog").textContent = ""; progress("Pilih port ESP32-C3.", 0);
  if (!$("pasangDialog").open) $("pasangDialog").showModal();
  let device, loader, transport;
  try { device = await navigator.serial.requestPort({ filters: [{ usbVendorId: 0x303a }] }); }
  catch (e) { progress("Tidak ada port yang dipilih. Bila daftar kosong, pakai kabel data, lalu tahan BOOT, tekan RST, dan lepaskan BOOT.", 0, "no"); $("pasangUlang").hidden = false; $("pasangUlang").onclick = () => install(name); return; }
  installing = true; $("pasangTutup").disabled = true; $("pasangUlang").hidden = true;
  const log = t => { $("pasangLog").textContent += t + "\n"; $("pasangLog").scrollTop = 1e9; };
  let ok = false;
  try {
    await stopAll();
    progress("Men-download program.", 0);
    const data = await firmware(name);
    const { ESPLoader, Transport } = await import("./vendor/esptool-js.js");
    progress("Menghubungi ESP32-C3.", 0);
    transport = new Transport(device, false);
    loader = new ESPLoader({ transport, baudrate: 115200, romBaudrate: 115200, terminal: { clean() {}, writeLine: log, write(t) { if (t.trim()) log(t); } } });
    await loader.main();
    if (loader.chip.CHIP_NAME !== "ESP32-C3") throw new Error("Board ini " + loader.chip.CHIP_NAME + ", bukan ESP32-C3. Tidak ada yang ditulis.");
    await loader.writeFlash({
      fileArray: [{ data, address: 0 }], flashMode: "keep", flashFreq: "keep", flashSize: "keep", eraseAll: false, compress: true, calculateMD5Hash: md5,
      reportProgress: (i, done, total) => progress("Menulis program: " + Math.round(100 * done / total) + " %. Jangan mencabut USB.", 100 * done / total),
    });
    progress("Terpasang dan sudah diperiksa. Memulai program.", 100);
    ok = true;
    log("Memulai program.");
    await resetBoard(device).catch(e => log(String(e)));      // esptool-js 0.7.1 only releases RTS, which does not reset this chip
  } catch (e) {
    log(String(e));
    const m = String(e.message || e);
    progress(/open|Failed to execute/.test(m) ? "Port sedang dipakai. Tutup Serial Monitor, hmi_pc.py, atau tab lain, lalu coba lagi."
      : /connect|sync|timeout|serial/i.test(m) ? "ESP32-C3 tidak merespon. Tahan BOOT, tekan RST sebentar, lepaskan BOOT, lalu coba lagi." : m, null, "no");
  }
  if (transport) await transport.disconnect().catch(() => {});
  installing = false; $("pasangTutup").disabled = false;
  if (!ok) { $("pasangUlang").hidden = false; $("pasangUlang").onclick = () => install(name); return; }
  installed = name;
  if (tab !== "uji") show(FIRMWARE_TAB[name]);                // a user test stays on its own page
  // the USB port of the ESP32-C3 may disappear for a moment during the reset
  for (let i = 0; i < 6; i++) {
    await pause(1000);
    if (!await usb(device, true)) continue;
    progress("Terpasang. Menunggu data dari board.", 100);
    const alive = () => name === "0000_tes_serial" ? lastData : lastLine;
    for (let k = 0; k < 60 && !alive() && port === device; k++) await pause(100);
    if (alive()) progress("Terpasang. Board mengirim data.", 100, "ok");
    else if (name === "04_gesture") progress("Terpasang. Lakukan swipe di atas sensor.", 100, "ok");
    else progress("Terpasang, tetapi board belum mengirim data. Tekan RST pada board. Bila tetap kosong, cabut dan pasang lagi USB, lalu tekan Hubungkan USB. Bila hanya program ini yang kosong, periksa kabel dengan I2C scanner.", 100, "no");
    return;
  }
  progress("Terpasang. Tekan RST pada board, tutup window ini, lalu tekan Hubungkan USB.", 100, "ok");
}

$("pasangTutup").onclick = () => $("pasangDialog").close();
$("pasangDialog").addEventListener("cancel", e => { if (installing) e.preventDefault(); });
window.addEventListener("beforeunload", e => { if (installing) e.preventDefault(); });
for (const [name, title] of Object.entries(FIRMWARE_NAMES)) {
  const r = $("pasangTabel").insertRow(), f = (window.FIRMWARE || {})[name];
  const cell = e => r.insertCell().append(e), link = (href, text) => Object.assign(document.createElement("a"), { href, textContent: text, download: "" });
  cell(title);
  const b = document.createElement("button"); b.className = "primary"; b.textContent = "Upload"; b.dataset.install = name; cell(b);
  cell(f ? Math.round(f.size / 1024) + " KB" : "---"); cell(link("firmware/" + name + ".bin", "bin")); 
  const c = document.createElement("button"); c.textContent = "Lihat kode"; c.dataset.code = name; cell(c); cell(link("arduino/" + name + ".zip", "ZIP"));
}
document.addEventListener("click", e => { const b = e.target.closest("[data-install]"); if (b) install(b.dataset.install); });
if (!("serial" in navigator)) document.querySelectorAll("[data-install]").forEach(b => { b.disabled = true; });
