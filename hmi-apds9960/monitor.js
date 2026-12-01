"use strict";
// Serial monitor: shows everything the board sends, also text that is not part of the lesson protocol, and sends text to the board.
const MON = { rows: [], partial: "", lines: 0, bytes: 0, dirty: true, paused: null, sent: [], at: -1, times: [], answer: "" };
const MON_KEEP = 5000, MON_SHOW = 400;
const clock = () => { if (frozen !== null) return (frozen - 100).toFixed(3) + " s"; const d = new Date(); return d.toTimeString().slice(0, 8) + "." + String(d.getMilliseconds()).padStart(3, "0"); };

function monAdd(text, kind) {
  MON.rows.push([clock(), kind, text]);
  if (MON.rows.length > MON_KEEP) MON.rows.splice(0, MON.rows.length - MON_KEEP);
  MON.dirty = true;
}
// one complete line from the board: show it, then let the lesson read it
function rx(line) {
  line = line.replace(/\r$/, "");
  MON.lines++; MON.times.push(now());
  monAdd(line, "<");
  lastData = now();
  if (line.startsWith("Diterima ")) MON.answer = line;
  onLine(line);
}
const monText = rows => rows.map(([t, k, x]) => ($("monWaktu").checked ? t + "  " : "") + (k === ">" ? "kirim › " : k === "!" ? "— " : "") + x).join("\n");
function monRows() {
  const want = $("monCari").value.toLowerCase(), rows = MON.paused || MON.rows;
  return want ? rows.filter(r => r[2].toLowerCase().includes(want)) : rows;
}
function drawMonitor() {
  const t = now();
  while (MON.times.length && MON.times[0] < t - 1) MON.times.shift();
  put("monLaju", MON.times.length + " baris/s"); put("monJumlah", MON.lines + " baris, " + MON.bytes + " byte");
  put("monBalas", MON.answer || "---");
  const can = mode === "usb";
  $("monKirim").disabled = $("monTeks").disabled = !can; $("monReset").disabled = !can;
  put("monInfo", can ? "" : mode === "py" ? "Aplikasi Python hanya dapat dipakai untuk membaca teks. Pakai Hubungkan USB untuk mengirim teks." : mode === "play" ? "Demo/Simulasi sedang berjalan." : "Tekan Hubungkan USB untuk mulai.");
  if (!MON.dirty) return;
  MON.dirty = false;
  const rows = monRows(), shown = rows.slice(-MON_SHOW);
  $("monLog").textContent = monText(shown) + (MON.partial && !MON.paused && !$("monCari").value ? (shown.length ? "\n" : "") + ($("monWaktu").checked ? clock() + "  " : "") + MON.partial : "");
  if ($("monIkut").checked && !MON.paused) $("monLog").scrollTop = $("monLog").scrollHeight;
}
async function monSend() {
  const text = $("monTeks").value, end = { lf: "\n", crlf: "\r\n", cr: "\r", none: "" }[$("monAkhir").value];
  if (mode !== "usb" || (!text && !end)) return;
  await send(text + end);
  monAdd(text, ">");
  if (text && MON.sent[MON.sent.length - 1] !== text) MON.sent.push(text);
  MON.at = MON.sent.length; $("monTeks").value = "";
}
function monPause() {
  MON.paused = MON.paused ? null : MON.rows.slice();
  $("monJeda").textContent = MON.paused ? "Resume" : "Pause";
  MON.dirty = true;
}
$("monForm").onsubmit = e => { e.preventDefault(); monSend(); };
$("monTeks").onkeydown = e => {
  if (e.key !== "ArrowUp" && e.key !== "ArrowDown" || !MON.sent.length) return;
  e.preventDefault();
  MON.at = Math.max(0, Math.min(MON.sent.length, MON.at + (e.key === "ArrowUp" ? -1 : 1)));
  $("monTeks").value = MON.sent[MON.at] || "";
};
$("monJeda").onclick = monPause;
$("monHapus").onclick = () => { MON.rows = []; MON.partial = ""; MON.lines = MON.bytes = 0; MON.answer = ""; if (MON.paused) monPause(); MON.dirty = true; };
$("monSimpan").onclick = () => download("serial.txt", [monText(monRows()) + "\n"], "text/plain");
$("monCari").oninput = $("monWaktu").onchange = $("monIkut").onchange = () => { MON.dirty = true; };
$("monReset").onclick = async () => { if (!port) return; monAdd("board di-reset", "!"); await resetBoard(port).catch(() => {}); };
