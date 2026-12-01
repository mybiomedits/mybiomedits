"use strict";
// Ten projects. Each one reads the values sent by its program (line U,ms,NAME,value) and draws one screen.
const $ = id => document.getElementById(id);
const PHRASES = ["Saya lapar", "Saya haus", "Ke toilet", "Saya nyeri", "Ya", "Tidak", "Panggil perawat", "Saya kedinginan", "Terima kasih"];
const KEYS = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ", "SPASI", "HAPUS", ".", "?"];
const STEPS = ["Telapak ke telapak", "Telapak ke punggung tangan", "Sela-sela jari", "Punggung jari", "Ibu jari", "Ujung jari"];
const ORDERS = [["MERAH", "Obat A, pagi", "#c22020"], ["BIRU", "Obat B, siang", "#0f62ac"], ["HIJAU", "Obat C, malam", "#1b7a1b"]];
const ROLES = { "-1": "Belum masuk", 0: "Perawat", 1: "Pasien" };
const DEVICES = ["Lampu", "Tirai", "Tempat tidur"];
const DIRECTIONS = ["KANAN", "KIRI", "ATAS", "BAWAH"];
const CARE = [["SIAP", ""], ["PERAWAT DIPANGGIL", "shut"], ["DARURAT", "alarm"], ["PERAWAT DATANG", "open"]];

const card = (...rows) => '<div class="card">' + rows.map(([label, id, kind]) => `<p class="label">${label}</p><p class="${kind || "mid"}" id="${id}">---</p>`).join("") + "</div>";
const bar = id => `<progress id="${id}" max="100" value="0"></progress>`;
const white = '<p class="bar"><button class="primary" data-send="W">Kalibrasi putih</button><button data-send="1">Ajarkan merah</button><button data-send="2">Ajarkan hijau</button><button data-send="3">Ajarkan biru</button><button data-send="4">Ajarkan kuning</button></p>';
const two = (left, right) => `<div class="two">${left}${right}</div>`;
const say = text => {
  if (!s.voice || !("speechSynthesis" in window) || document.body.classList.contains("shot")) return;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "id-ID";
  speechSynthesis.cancel();
  speechSynthesis.speak(u);
};

const PROJECTS = {
  p01: { file: "p01_ct", title: "Penampil CT", sensor: "Gesture, cahaya", user: "Dokter dengan tangan steril",
    how: "Tahan tangan 1 detik untuk membuka kunci. Ayun kanan atau kiri untuk ganti gambar, atas atau bawah untuk zoom.",
    try: "Ubah waktu kunci otomatis, lalu bandingkan jumlah salah picu dalam 30 detik." },

  p02: { file: "p02_perawat", title: "Panggilan perawat", sensor: "Proximity", user: "Pasien yang sulit menekan tombol",
    how: "Satu tekan singkat memanggil perawat, dua tekan singkat berarti darurat, dan tahan 1 detik membatalkan.",
    try: "Cari jeda dua tekan yang tetap dapat dilakukan pengguna yang gerakannya lambat.",
    html: two('<div class="page"><p class="lock big2" id="p2s">---</p><p class="label">Kamar 204</p>' + bar("p2b") + '<p class="bar"><button class="primary" data-send="A">Perawat menuju kamar</button></p></div>', card(["Kedekatan", "p2p", "big"], ["Waktu sejak panggilan", "p2t"])),
    value(k, v) { if (k === "KEADAAN") { if (v === 1 || v === 2) s.since = s.since ?? now(); else s.since = null; if (v !== 3) note(CARE[v][0]); } },
    draw(fresh) {
      const c = fresh ? CARE[s.u.KEADAAN] : null;
      put("p2s", c ? c[0] : "---"); $("p2s").className = "lock big2 " + (c ? c[1] : "");
      put("p2p", fresh && s.prox !== null ? s.prox : "---"); $("p2b").value = fresh && s.near ? s.progress : 0;
      put("p2t", fresh && s.since != null ? (now() - s.since).toFixed(0) + " s" : "---");
    } },

  p03: { file: "p03_nyeri", title: "Skala nyeri", sensor: "Proximity", user: "Pasien yang sulit berbicara",
    how: "Dekatkan tangan sampai angka sesuai dengan nyeri (0 sampai 10), lalu diam 1,5 detik. Angkat tangan sebelum menilai lagi.",
    try: "Bandingkan skor dengan skala nyeri yang diucapkan (NRS, Numeric Rating Scale).",
    html: two('<div class="page"><p class="label">Seberapa nyeri?</p><p class="huge" id="p3n">---</p><p class="mid" id="p3k"></p><canvas id="p3c" width="560" height="90" aria-label="Skala nyeri"></canvas>' + bar("p3b") + "</div>", card(["Skor tersimpan", "p3s", "big"], ["Kategori", "p3g"], ["Riwayat", "p3h"])),
    value(k, v) { if (k === "SAH") { s.saved = v; s.scores = [...(s.scores || []), v].slice(-5); } },
    draw(fresh) {
      const v = fresh && s.u.SKOR >= 0 ? s.u.SKOR : null, g = $("p3c").getContext("2d");
      const name = x => x === 0 ? "Tidak nyeri" : x <= 3 ? "Ringan" : x <= 6 ? "Sedang" : "Berat";
      put("p3n", v ?? "---"); put("p3k", v === null ? "" : name(v)); $("p3b").value = fresh ? s.progress : 0;
      put("p3s", s.saved ?? "---"); put("p3g", s.saved === undefined ? "---" : name(s.saved)); put("p3h", (s.scores || []).join(", ") || "---");
      g.clearRect(0, 0, 560, 90);
      for (let i = 0; i <= 10; i++) {
        g.fillStyle = i === v ? "#0f62ac" : "#dde4ea"; g.fillRect(6 + i * 50, 8, 46, 46);
        g.fillStyle = i === v ? "#fff" : "#16222e"; g.font = "bold 24px Segoe UI, Arial"; g.textAlign = "center"; g.fillText(i, 29 + i * 50, 40);
      }
      g.fillStyle = "#556270"; g.font = "16px Segoe UI, Arial"; g.textAlign = "left"; g.fillText("tidak nyeri", 6, 80); g.textAlign = "right"; g.fillText("nyeri terberat", 552, 80);
    } },

  p04: { file: "p04_cuci", title: "Pemandu cuci tangan", sensor: "Proximity", user: "Perawat dan pengunjung",
    how: "Gosok kedua tangan di atas sensor. Waktu hanya berjalan selama ada tangan. Bila tangan pergi lebih dari 2 detik, hitungan diulang.",
    try: "Ukur berapa pengguna yang menyelesaikan 24 detik dengan dan tanpa panduan.",
    html: two('<div class="page"><p class="lock big2" id="p4s">---</p><p class="huge" id="p4t">24</p><p class="mid" id="p4n"></p>' + bar("p4b") + "</div>", '<div class="card"><h2>Enam langkah</h2><ol id="p4l" class="steps"></ol><p class="label">Selesai</p><p class="mid" id="p4d">0</p><p class="label">Terhenti</p><p class="mid" id="p4x">0</p></div>'),
    start() { STEPS.forEach(t => { const li = document.createElement("li"); li.textContent = t; $("p4l").append(li); }); },
    value(k, v, live) { if (k === "KEADAAN" && live) { if (v === 2) s.done = (s.done || 0) + 1; if (v === 3) s.early = (s.early || 0) + 1; } },
    draw(fresh) {
      const k = fresh ? s.u.KEADAAN : -1, step = s.u.LANGKAH || 0, pct = k === 1 || k === 2 ? s.progress : 0;
      put("p4s", ["DEKATKAN TANGAN", "GOSOK", "SELESAI", "TERLALU CEPAT, ULANGI"][k] || "---"); $("p4s").className = "lock big2 " + (["", "blue", "open", "shut"][k] || "");
      put("p4t", k === 2 ? "✓" : Math.ceil(24 * (100 - pct) / 100)); put("p4n", k === 1 ? STEPS[step - 1] || "" : ""); $("p4b").value = pct;
      [...$("p4l").children].forEach((li, i) => { li.className = k === 2 || (k === 1 && i < step - 1) ? "done" : k === 1 && i === step - 1 ? "now" : ""; });
      put("p4d", s.done || 0); put("p4x", s.early || 0);
    } },

  p05: { file: "p05_monitor", title: "Monitor adaptif", sensor: "Cahaya", user: "Pasien dan perawat malam",
    how: "Layar dan alarm mengikuti cahaya ruang. Pada malam hari alarm berupa kedipan layar, bukan bunyi. Bila sensor hilang, layar menjadi terang penuh.",
    try: "Tentukan kecerahan terendah yang masih terbaca dari jarak 2 meter.",
    html: two('<div id="p5m" class="vit"><p class="label">Pasien 204</p><p class="vital" id="p5hr">HR 72 <span>bpm</span></p><p class="vital">SpO2 98 <span>%</span></p><p class="mid" id="p5a"></p></div>', '<div class="card"><p class="label">Cahaya ruang</p><p class="big" id="p5c">---</p><p class="label">Kecerahan layar</p><p class="mid" id="p5k">---</p><p class="label">Mode alarm</p><p class="mid" id="p5w">---</p><p class="label">Sensor</p><p class="mid" id="p5x">---</p><p class="bar"><button id="p5u" class="primary">Uji alarm</button></p></div>'),
    start() { $("p5u").onclick = () => { s.alarmAt = now(); if (!s.u.MALAM) beep(); }; },
    value(k, v, live, n) { if (k === "KECERAHAN" || k === "MALAM") s.sensorOk = s.sensorOk ?? true; },
    draw(fresh) {
      const b = fresh ? s.u.KECERAHAN ?? 100 : 100, night = fresh && s.u.MALAM === 1, alarm = s.alarmAt && now() - s.alarmAt < 3, lost = fresh && s.modules.ALAMAT === false;
      $("p5m").style.background = `rgb(${[255, 255, 255].map(v => Math.round(8 + (v - 8) * (b - 20) / 80)).join(",")})`;
      $("p5m").className = "vit" + (b < 65 ? " gelap" : "") + (alarm && Math.floor(now() * 4) % 2 ? " flash" : "");
      put("p5c", fresh && s.light !== null && !lost ? Math.round(s.light) : "---"); put("p5k", fresh ? b + " %" : "---"); put("p5w", fresh ? (night ? "Kedipan (malam)" : "Bunyi (siang)") : "---");
      put("p5x", fresh ? (lost ? "TERPUTUS" : "ADA") : "---"); put("p5a", alarm ? "ALARM: HR 128 bpm" : lost ? "Sensor cahaya terputus, layar terang penuh" : "");
    } },

  p06: { file: "p06_obat", title: "Pemeriksa warna obat", sensor: "Warna, proximity", user: "Perawat yang membagikan obat",
    how: "Kalibrasi dengan kertas putih, lalu dekatkan kemasan. Resep hanya maju bila warnanya cocok dan kemasan sudah diangkat.",
    try: "Warna saja tidak cukup. Tambahkan pemeriksaan kedua, misalnya nama obat yang dibaca perawat.",
    html: two('<div class="page"><p class="label">Resep berikutnya</p><p class="huge2" id="p6o">---</p><p class="lock big2" id="p6s">---</p>' + white + "</div>", '<div class="card"><h2>Daftar resep</h2><ol id="p6l" class="steps"></ol><p class="label">Warna terbaca</p><p class="mid" id="p6w">---</p><p class="label">Salah / ditolak</p><p class="mid" id="p6e">0</p><p class="bar"><button data-send="R">Mulai lagi</button></p></div>'),
    start() { ORDERS.forEach(([c, t]) => { const li = document.createElement("li"); li.textContent = t + " (" + c.toLowerCase() + ")"; $("p6l").append(li); }); },
    value(k, v) { if (k === "URUTAN") s.check = ""; },
    event(e) { if (["COCOK", "SALAH OBAT", "TIDAK DIKENAL"].includes(e)) { s.check = e; if (e !== "COCOK") s.wrong = (s.wrong || 0) + 1; } },
    draw(fresh) {
      const i = s.u.URUTAN, o = ORDERS[i], known = fresh && s.calibrated;
      put("p6o", !fresh ? "---" : i === 3 ? "Semua selesai" : o ? o[1] : "---"); $("p6o").style.color = fresh && o ? o[2] : "";
      const t = !fresh ? "---" : !known ? "BELUM KALIBRASI" : i === 3 ? "SELESAI" : !s.card && s.check !== "COCOK" ? "DEKATKAN OBAT" : s.check === "COCOK" ? "COCOK, ANGKAT OBAT" : s.check || "MEMBACA";
      put("p6s", t); $("p6s").className = "lock big2 " + (t.startsWith("COCOK") || t === "SELESAI" ? "open" : t === "SALAH OBAT" ? "alarm" : t === "TIDAK DIKENAL" ? "shut" : "");
      [...$("p6l").children].forEach((li, k) => { li.className = k < i ? "done" : k === i ? "now" : ""; });
      put("p6w", known && s.card ? (s.guess < 0 ? "tidak dikenal" : KARTU[s.guess][0].toLowerCase()) : "---"); put("p6e", s.wrong || 0);
    } },

  p07: { file: "p07_komunikasi", title: "Papan komunikasi", sensor: "Gesture", user: "Pasien yang tidak dapat berbicara",
    how: "Ayun tangan untuk memindahkan sorotan, lalu tahan 1 detik agar kalimat diucapkan browser.",
    try: "Susun ulang kalimat agar yang paling sering dipakai memerlukan ayunan paling sedikit.",
    html: two('<div id="p7g" class="grid3"></div>', '<div class="card"><p class="label">Diucapkan</p><p class="mid" id="p7s">---</p><p class="label">Tangan ditahan</p>' + bar("p7b") + '<p class="bar"><label><input type="checkbox" id="p7v" checked> Suara</label></p><p class="label">Ayunan sejak ucapan terakhir</p><p class="mid" id="p7n">0</p></div>'),
    start() { PHRASES.forEach(t => { const d = document.createElement("div"); d.textContent = t; $("p7g").append(d); }); $("p7v").onchange = e => { s.voice = e.target.checked; }; },
    value(k, v, live) {
      if (k === "UCAP") { s.spoken = v; s.spokenAt = now(); s.moves = 0; if (live) say(PHRASES[v]); }
      if (k === "POSISI" && s.pos !== undefined && v !== s.pos) s.moves = (s.moves || 0) + 1;
      if (k === "POSISI") s.pos = v;
    },
    draw(fresh) {
      [...$("p7g").children].forEach((d, i) => { d.className = (fresh && s.u.POSISI === i ? "on" : "") + (fresh && s.spoken === i && now() - s.spokenAt < 1.5 ? " picked" : ""); });
      put("p7s", s.spoken === undefined ? "---" : PHRASES[s.spoken]); put("p7n", s.moves || 0); $("p7b").value = fresh ? s.progress : 0;
    } },

  p08: { file: "p08_ketik", title: "Keyboard satu gerakan", sensor: "Proximity", user: "Pengguna dengan satu gerakan terkendali",
    how: "Sorotan berpindah antarbaris setiap detik. Dekatkan tangan untuk memilih baris, lalu sekali lagi untuk memilih huruf.",
    try: "Ubah JEDA menjadi 700 dan 1500 ms, lalu bandingkan kata per menit dan jumlah HAPUS.",
    html: two('<div><p class="typed" id="p8t">&nbsp;</p><div id="p8g" class="keys"></div></div>', card(["Huruf", "p8n"], ["Kata per menit", "p8w", "big"], ["Dipilih", "p8m"])),
    start() { KEYS.forEach(t => { const d = document.createElement("div"); d.textContent = t; $("p8g").append(d); }); },
    value(k, v, live, ms) {
      if (k !== "KETIK") return;
      s.text8 = s.text8 || "";
      const key = KEYS[v];
      if (key === "SPASI") s.text8 += " "; else if (key === "HAPUS") s.text8 = s.text8.slice(0, -1); else s.text8 += key;
      s.first8 = s.first8 ?? ms; s.last8 = ms; s.keys8 = (s.keys8 || 0) + 1; s.key8 = key;
    },
    draw(fresh) {
      const row = s.u.BARIS, col = s.u.KOLOM, min = s.keys8 > 1 ? (s.last8 - s.first8) / 60000 : 0;
      [...$("p8g").children].forEach((d, i) => { const r = Math.floor(i / 6) === row; d.className = !fresh || !r ? "" : col < 0 ? "on" : i % 6 === col ? "on pick" : "row"; });
      put("p8t", (s.text8 || "") + "▏"); put("p8n", (s.text8 || "").length); put("p8w", min ? ((s.text8.length - 1) / 5 / min).toFixed(1) : "---"); put("p8m", s.key8 || "---");
    } },

  p09: { file: "p09_rehab", title: "Latihan tangan", sensor: "Proximity, gesture", user: "Pasien rehabilitasi dan terapis",
    how: "Tahan tangan 1 detik untuk mulai. Ikuti lima target jarak dan tahan di dalam pita, lalu ikuti empat arah ayunan.",
    try: "Bandingkan waktu tiap target pada tangan kanan dan kiri, lalu sesuaikan lebar pita.",
    html: two('<div class="page"><p class="lock big2" id="p9s">---</p><canvas id="p9c" width="520" height="280" aria-label="Target latihan"></canvas>' + bar("p9b") + "</div>", '<div class="card"><p class="label">Tugas</p><p class="mid" id="p9n">---</p><p class="label">Benar</p><p class="big" id="p9k">0</p><p class="label">Median waktu</p><p class="mid" id="p9m">---</p><ol id="p9h" class="steps"></ol></div>'),
    value(k, v, live) {
      if (k === "TEPAT" || k === "LUPUT") { s.reps = [...(s.reps || []), [k, v]]; s.repsDirty = true; }
      if (k === "KEADAAN" && v === 1 && s.u.NOMOR === 0 && s.u.BENAR === 0 && s.lastState !== 1) { s.reps = []; s.repsDirty = true; }
      if (k === "KEADAAN") s.lastState = v;
    },
    draw(fresh) {
      const k = fresh ? s.u.KEADAAN : -1, g = $("p9c").getContext("2d"), reps = s.reps || [];
      put("p9s", ["TAHAN 1 DETIK UNTUK MULAI", "JARAK", "ARAH", "SELESAI"][k] || "---"); $("p9s").className = "lock big2 " + (["", "blue", "blue", "open"][k] || "");
      put("p9n", k === 1 ? s.u.NOMOR + 1 + " / 5 jarak" : k === 2 ? s.u.NOMOR + 1 + " / 4 arah" : "---"); put("p9k", s.u.BENAR || 0); $("p9b").value = fresh && k < 2 ? s.progress : 0;
      const ms = reps.filter(r => r[0] === "TEPAT").map(r => r[1]).sort((a, b) => a - b);
      put("p9m", ms.length ? (ms[ms.length >> 1] / 1000).toFixed(1) + " s" : "---");
      g.clearRect(0, 0, 520, 280);
      if (k === 1) {
        const y = v => 270 - v;
        g.fillStyle = "#d6efd6"; g.fillRect(60, y(s.u.TARGET + 25), 400, 50); g.strokeStyle = "#1b7a1b"; g.strokeRect(60, y(s.u.TARGET + 25), 400, 50);
        g.fillStyle = "#0f62ac"; g.beginPath(); g.arc(260, y(Math.min(255, s.prox || 0)), 14, 0, 7); g.fill();
        g.fillStyle = "#556270"; g.font = "16px Segoe UI, Arial"; g.textAlign = "left"; g.fillText("dekat", 6, 24); g.fillText("jauh", 6, 268);
      } else if (k === 2) { g.fillStyle = "#16222e"; g.font = "bold 180px Segoe UI, Arial"; g.textAlign = "center"; g.fillText(ARAH[DIRECTIONS[s.u.ARAH]] || "", 260, 200); g.font = "bold 28px Segoe UI, Arial"; g.fillText(DIRECTIONS[s.u.ARAH] || "", 260, 262); }
      else if (k === 3) { g.fillStyle = "#1b7a1b"; g.font = "bold 64px Segoe UI, Arial"; g.textAlign = "center"; g.fillText((s.u.BENAR || 0) + " dari 9 benar", 260, 160); }
      if (s.repsDirty) { s.repsDirty = false; $("p9h").replaceChildren(...reps.map(r => { const li = document.createElement("li"); li.textContent = r[0].toLowerCase() + ", " + (r[1] / 1000).toFixed(1) + " s"; li.className = r[0] === "TEPAT" ? "done" : "miss"; return li; })); }
    } },

  p10: { file: "p10_panel", title: "Panel tempat tidur", sensor: "Keempat fungsi", user: "Pasien dan perawat",
    how: "Kartu merah masuk sebagai perawat, hijau sebagai pasien. Ayun kanan atau kiri untuk memilih alat, tahan 1 detik untuk mengatur dengan jarak, ayun bawah untuk keluar.",
    try: "Warna kartu mudah ditiru, sehingga bukan pengaman. Usulkan cara masuk yang lebih aman.",
    html: two('<div id="p10v" class="page top"><p class="lock big2" id="p10s">---</p><div id="p10g" class="devices"></div>' + bar("p10b") + white + "</div>", card(["Pengguna", "p10r"], ["Langkah", "p10h"], ["Cahaya ruang", "p10c", "big"], ["Pesan", "p10e"])),
    start() { DEVICES.forEach((t, i) => { const d = document.createElement("div"); d.innerHTML = `<b>${t}</b><p class="big" id="p10n${i}">-</p><progress max="10" value="0" id="p10p${i}"></progress>`; $("p10g").append(d); }); },
    value(k, v) { if (k === "PERAN" || k === "KEADAAN") s.msg = ""; },
    event(e) { if (e === "DITOLAK") s.msg = "Kartu ditolak"; if (e === "PUTIH OK") s.msg = "Putih tersimpan"; if (e === "TERLALU GELAP") s.msg = "Terlalu gelap"; },
    draw(fresh) {
      const k = fresh ? s.u.KEADAAN : -1, role = fresh ? s.u.PERAN ?? -1 : -1, n = role === 0 ? 3 : 2, setting = k === 2 && s.u.ALAT !== undefined;
      put("p10s", k === 0 ? (role >= 0 ? "ANGKAT KARTU" : s.calibrated ? "DEKATKAN KARTU" : "KALIBRASI PUTIH DAHULU") : k === 1 ? "PILIH ALAT" : k === 2 ? "ATUR DENGAN JARAK" : "---"); $("p10s").className = "lock big2 " + (["", "blue", "open"][k] || "");
      [...$("p10g").children].forEach((d, i) => {
        d.className = (k > 0 && s.u.ALAT === i ? "on" : "") + (k > 0 && i >= n ? " off" : "");
        const v = setting && s.u.ALAT === i && s.near10 >= 0 ? s.near10 : s.u["NILAI" + i];
        put("p10n" + i, v ?? "-"); $("p10p" + i).value = v || 0;
      });
      $("p10b").value = fresh && k > 0 ? s.progress : 0; $("p10v").classList.toggle("gelap", fresh && s.u.MALAM === 1);
      put("p10r", fresh ? ROLES[role] : "---"); put("p10h", k === 0 ? "Kartu warna" : k === 1 ? "Ayun kanan atau kiri" : k === 2 ? "Dekatkan, lalu diam" : "---");
      put("p10c", fresh && s.light !== null ? Math.round(s.light) : "---"); put("p10e", s.msg || "---");
    } },
};

function beep() {
  if (document.body.classList.contains("shot") || !window.AudioContext) return;
  const a = new AudioContext(), o = a.createOscillator(), g = a.createGain();
  g.gain.value = .15; o.frequency.value = 880; o.connect(g).connect(a.destination); o.start(); o.stop(a.currentTime + .6); o.onended = () => a.close();
}

// pages and the project menu are made once, before app.js starts
for (const [id, p] of Object.entries(PROJECTS)) {
  const sec = document.createElement("section");
  sec.id = id; sec.className = "tab project";
  sec.innerHTML = `<div class="phead"><button data-tab="daftar">← Proyek</button><h2>Proyek ${+id.slice(1)}: ${p.title}</h2><button class="primary" data-install="${p.file}">Pasang program</button><button data-code="${p.file}">Lihat kode</button></div><p class="warn" data-warn hidden></p>` +
    (p.html || "") + `<div class="card info"><p><b>Pengguna:</b> ${p.user}. <b>Fungsi sensor:</b> ${p.sensor}.</p><p><b>Cara memakai:</b> ${p.how}</p><p><b>Tantangan:</b> ${p.try}</p></div>`;
  document.querySelector("main").append(sec);
  const c = document.createElement("button");
  c.className = "pcard"; c.dataset.tab = id;
  c.innerHTML = `<b>${+id.slice(1)}. ${p.title}</b><span>${p.user}</span><em>${p.sensor}</em>`;
  document.getElementById("daftarKartu").append(c);
  if (p.start) p.start();
}
// project 1 reuses the CT screen of "5. Gabungan": that element moves between the two pages
document.getElementById("p01").querySelector(".info").before(Object.assign(document.createElement("div"), { id: "ctP01" }));
