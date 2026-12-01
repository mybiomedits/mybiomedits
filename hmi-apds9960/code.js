"use strict";
// Source code of every program: read, edit, and download. Edits stay in this browser (localStorage).
const CODE = { program: "000_scan_i2c", file: "", edits: {} };
try { CODE.edits = JSON.parse(localStorage.getItem("kode") || "{}"); } catch (e) { CODE.edits = {}; }
const codeKey = (program, file) => program + "/" + file;
const original = (program, file) => window.SOURCE[program][file];
const current = (program, file) => CODE.edits[codeKey(program, file)] ?? original(program, file);

function saveEdits() { try { localStorage.setItem("kode", JSON.stringify(CODE.edits)); } catch (e) { /* private window: edits last until the page closes */ } }
function download(name, parts, type) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob(parts, { type })); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
// ZIP file without compression
function zip(files) {
  const table = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ n >>> 1 : n >>> 1; return n >>> 0; });
  const crc = b => { let c = ~0; for (const x of b) c = table[(c ^ x) & 255] ^ c >>> 8; return ~c >>> 0; };
  const enc = new TextEncoder(), out = [], dir = [];
  let at = 0, dirSize = 0;
  for (const [path, text] of files) {
    const name = enc.encode(path), data = enc.encode(text), sum = crc(data);
    const head = (central, offset) => {
      const v = new DataView(new ArrayBuffer(central ? 46 : 30)), o = central ? 2 : 0;
      v.setUint32(0, central ? 0x02014b50 : 0x04034b50, true);
      if (central) v.setUint16(4, 20, true);
      v.setUint16(4 + o, 20, true); v.setUint16(6 + o, 0x0800, true); v.setUint16(12 + o, 0x5c21, true);   // UTF-8 names, date 2026-01-01
      v.setUint32(14 + o, sum, true); v.setUint32(18 + o, data.length, true); v.setUint32(22 + o, data.length, true); v.setUint16(26 + o, name.length, true);
      if (central) v.setUint32(42, offset, true);
      return new Uint8Array(v.buffer);
    };
    dir.push(head(true, at), name); dirSize += 46 + name.length;
    out.push(head(false), name, data); at += 30 + name.length + data.length;
  }
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true); end.setUint32(12, dirSize, true); end.setUint32(16, at, true);
  return [...out, ...dir, new Uint8Array(end.buffer)];
}
const projectFiles = program => Object.keys(window.SOURCE[program]).map(f => [program + "/" + f, current(program, f)]);

function marks() {
  const files = Object.keys(window.SOURCE[CODE.program]), edited = f => codeKey(CODE.program, f) in CODE.edits;
  [...$("kodeFiles").children].forEach((b, i) => { b.textContent = files[i] + (edited(files[i]) ? " *" : ""); b.setAttribute("aria-selected", files[i] === CODE.file); });
  const n = $("kodeTeks").value.split("\n").length;
  if (+$("kodeNomor").dataset.n !== n) { $("kodeNomor").dataset.n = n; $("kodeNomor").textContent = Array.from({ length: n }, (_, i) => i + 1).join("\n"); }
  put("kodeInfo", files.some(edited) ? "Tanda * berarti sudah Anda ubah. Perubahan disimpan di browser ini. Download ZIP, lalu unggah dengan Arduino IDE, karena tombol Pasang memakai program asli." : "Ubah langsung di sini atau download lalu ubah di Arduino IDE.");
  $("kodeBalik").disabled = !edited(CODE.file);
  const parts = EXPLAIN[tab] && EXPLAIN[tab].file === CODE.program ? EXPLAIN[tab].flow : [];
  $("kodeBagian").replaceChildren(...parts.flatMap(([t, , where], i) => { if (!where) return []; const b = document.createElement("button"); b.textContent = i + 1 + ". " + t; b.dataset.jump = where; return [b]; }));
}
function openFile(file) {
  CODE.file = file;
  $("kodeTeks").value = current(CODE.program, file); $("kodeTeks").scrollTop = $("kodeTeks").scrollLeft = $("kodeNomor").scrollTop = 0;
  marks();
}
function openCode(program) {
  CODE.program = program; $("kodePilih").value = program; $("kodeJudul").textContent = FIRMWARE_NAMES[program];
  const files = Object.keys(window.SOURCE[program]);
  $("kodeFiles").replaceChildren(...files.map(f => { const b = document.createElement("button"); b.setAttribute("role", "tab"); b.onclick = () => openFile(f); return b; }));
  $("kodePasang").dataset.install = program;
  openFile(files[0]);
}
function selectText(text) {                           // scroll to this text and select its line
  const t = $("kodeTeks"), i = t.value.indexOf(text);
  if (i < 0) return false;
  const a = t.value.lastIndexOf("\n", i) + 1, e = t.value.indexOf("\n", i), line = t.value.slice(0, a).split("\n").length - 1, high = parseFloat(getComputedStyle(t).lineHeight);
  t.focus({ preventScroll: true }); t.setSelectionRange(a, e < 0 ? t.value.length : e);
  t.scrollTop = Math.max(0, line * high - t.clientHeight * .3); t.scrollLeft = 0; $("kodeNomor").scrollTop = t.scrollTop;
  return true;
}
if (window.SOURCE) {
  for (const [name, title] of Object.entries(FIRMWARE_NAMES)) $("kodePilih").append(new Option(title, name));
  $("kodePilih").onchange = e => openCode(e.target.value);
  $("kodeTeks").oninput = () => {
    const v = $("kodeTeks").value, k = codeKey(CODE.program, CODE.file);
    if (v === original(CODE.program, CODE.file)) delete CODE.edits[k]; else CODE.edits[k] = v;
    saveEdits(); marks();
  };
  $("kodeTeks").onscroll = () => { $("kodeNomor").scrollTop = $("kodeTeks").scrollTop; };
  $("kodeUnduh").onclick = () => download(CODE.file, [$("kodeTeks").value], "text/plain");
  $("kodeZip").onclick = () => download(CODE.program + ".zip", zip(projectFiles(CODE.program)), "application/zip");
  $("kodeSalin").onclick = async () => { try { await navigator.clipboard.writeText($("kodeTeks").value); $("kodeSalin").textContent = "Copied"; } catch (e) { $("kodeTeks").select(); $("kodeSalin").textContent = "Tekan Ctrl+C"; } setTimeout(() => { $("kodeSalin").textContent = "Copy"; }, 1500); };
  $("kodeBalik").onclick = () => { if (!confirm("Buang perubahan Anda pada " + CODE.file + "?")) return; delete CODE.edits[codeKey(CODE.program, CODE.file)]; saveEdits(); openFile(CODE.file); };
  document.addEventListener("click", e => { const b = e.target.closest("[data-code]"); if (b) { openCode(b.dataset.code); panel("kode", true); } });
  openCode("000_scan_i2c");
}
