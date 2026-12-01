"use strict";
// Large files are loaded after the page is visible: need(file) gives a promise that is ready when the file has run.
const VERSION = {"demo_data.js": "?v=742767fd", "arduino/source.js": "?v=3d1e3b2e", "python/source.js": "?v=1b235cef"};                                    // filled in by make_web_package.py
const LAZY = {};
const need = src => LAZY[src] ||= new Promise((ok, no) => {
  const e = document.createElement("script");
  e.src = src + (VERSION[src] || "");
  e.onload = ok;
  e.onerror = () => { delete LAZY[src]; e.remove(); no(new Error(src)); };
  document.head.append(e);
});

// made by simulator/run_all.py --compile
window.FIRMWARE = {
 "0000_tes_serial": {
  "size": 389120,
  "sha256": "3bf42a14da6b0b9f49aed988d15b4d6273f78463082e39b5d196e1eab60cda7e"
 },
 "000_scan_i2c": {
  "size": 389120,
  "sha256": "c1618deef41019ad6ad9567640f00ba25296fbe734f5a5648f5d19e955a228fe"
 },
 "00_cek_sensor": {
  "size": 389120,
  "sha256": "03d27294da92ce34fce56716088458f839661cc46199252b7fb20b3fc5a73211"
 },
 "01_dekat": {
  "size": 389120,
  "sha256": "79d2f4b4b52c7b473145ca76dc47f13bb6d762ae0415e62ecaf8bffc5bc738bb"
 },
 "02_cahaya": {
  "size": 389120,
  "sha256": "1079af7b61a86248e8bb04288e8ef0d1cd473a1e1a2c9ba3b3821b9206a56c87"
 },
 "03_warna": {
  "size": 393216,
  "sha256": "1998fcf6bca8dfb1b374730d635d950f48d416a4c01609e12b053f0ea737b504"
 },
 "04_gesture": {
  "size": 389120,
  "sha256": "fe5da52b4ed40726a1c11e85e573ee588b0d2697d9a3301cf0714d2fea54e2f5"
 },
 "05_gabungan": {
  "size": 393216,
  "sha256": "a019a6c8f0306fa242684eea9685d0290a534d385d4a9a20aee37509b55cf821"
 },
 "p01_checklist": {
  "size": 393216,
  "sha256": "3a80752dd866d52615e730466d7b4304c5c6f993f28c31c254ada69ffc191e6a"
 },
 "p02_perawat": {
  "size": 389120,
  "sha256": "26b56b88fd33c9332b56907d7720fbf8df87db08b0dcf925a905476f4248a93e"
 },
 "p03_nyeri": {
  "size": 389120,
  "sha256": "eab231640c5c1dd48b04a2aa06acf1bd74315000df4b433259e21741a6b65461"
 },
 "p04_cuci": {
  "size": 389120,
  "sha256": "9a66eaf812d42856128191be44208001fbc761ef0f162ace0f88490eff32d1c3"
 },
 "p05_monitor": {
  "size": 393216,
  "sha256": "598f220c7fe308b5c8e803a031464cdc30f3e5917ede09793625ba1c3adb867c"
 },
 "p06_obat": {
  "size": 393216,
  "sha256": "eaa4b24cfb2d1b6d61c86ac494f3a64f56db5322d849d949f6dfe29cef87cf79"
 },
 "p07_komunikasi": {
  "size": 389120,
  "sha256": "acf98222f93b1a773a84d040ec709f5dcc0c236a8ad423c5722677fcc9d7ca63"
 },
 "p08_ketik": {
  "size": 389120,
  "sha256": "77779ec665174db12ba603c64613c7bbf8e3ba36bf633329c96e3f6d61fdd8b5"
 },
 "p09_rehab": {
  "size": 393216,
  "sha256": "750f03bf4e0c6adaba19b9ca6bef0cd0ae961a69bb0ccb655d1be3326814d467"
 },
 "p10_panel": {
  "size": 397312,
  "sha256": "05bf8f071c6bd84483ddc3c66d2a65ce15f1f1237cf681f68c81511c1d73bcbd"
 },
 "p11_game": {
  "size": 389120,
  "sha256": "67db2ac501128230bac0a394727f35af4b20fbc2b2a57b1f314fd8be74f671a1"
 }
};

"use strict";
// Ten projects. Each one reads the values sent by its program (line U,ms,NAME,value) and draws one screen.
const $ = id => document.getElementById(id);
const PHRASES = ["Saya lapar", "Saya haus", "Ke toilet", "Saya nyeri", "Ya", "Tidak", "Panggil perawat", "Saya kedinginan", "Terima kasih"];
const KEYS = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ", "SPASI", "HAPUS", ".", "?"];
const STEPS = ["Telapak ke telapak", "Telapak ke punggung tangan", "Sela-sela jari", "Punggung jari", "Ibu jari", "Ujung jari"];
const STAGES = [["1. Sign In", "SEBELUM ANESTESI", ["Identitas pasien cocok", "Lokasi operasi ditandai", "Alergi sudah ditanyakan", "Alat anestesi siap"]],
  ["2. Time Out", "SEBELUM SAYATAN", ["Tim saling mengenal peran", "Pasien dan prosedur disebutkan", "Antibiotik sudah diberikan", "Citra medis ditampilkan"]],
  ["3. Sign Out", "SEBELUM PASIEN KELUAR", ["Prosedur dicatat", "Jumlah alat dan kasa lengkap", "Label spesimen benar", "Rencana pemulihan disampaikan"]]];
const ORDERS = [["MERAH", "Obat A, pagi", "#c22020"], ["BIRU", "Obat B, siang", "#0f62ac"], ["HIJAU", "Obat C, malam", "#1b7a1b"]];
const ROLES = { "-1": "Belum masuk", 0: "Perawat", 1: "Pasien" };
const DEVICES = ["Lampu", "Tirai", "Tempat tidur"];
const DIRECTIONS = ["KANAN", "KIRI", "ATAS", "BAWAH"];
const CARE = [["SIAP", ""], ["PERAWAT DIPANGGIL", "shut"], ["DARURAT", "alarm"], ["PERAWAT DATANG", "open"]];

const card = (...rows) => '<div class="card">' + rows.map(([label, id, kind]) => `<p class="label">${label}</p><p class="${kind || "mid"}" id="${id}">---</p>`).join("") + "</div>";
const bar = id => `<progress id="${id}" max="100" value="0"></progress>`;
const white = '<p class="bar"><button class="primary" data-send="W">Kalibrasi putih</button><button data-send="1">Rekam merah</button><button data-send="2">Rekam hijau</button><button data-send="3">Rekam biru</button><button data-send="4">Rekam kuning</button></p>';
const two = (left, right) => `<div class="two">${left}${right}</div>`;
const say = text => {
  if (!s.voice || !("speechSynthesis" in window) || document.body.classList.contains("shot")) return;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "id-ID";
  speechSynthesis.cancel();
  speechSynthesis.speak(u);
};

const PROJECTS = {
  p01: { file: "p01_checklist", title: "Checklist bedah", sensor: "Gesture", user: "Tim bedah dengan tangan steril",
    how: "Swipe kanan untuk check item yang di-highlight, kiri untuk undo, atas atau bawah untuk memindahkan highlight. Setelah semua item dicek, tahan 1 detik untuk konfirmasi stage.",
    try: "Mengapa undo tidak dapat membuka stage yang sudah dikonfirmasi? Usulkan cara memperbaiki kesalahan yang baru disadari setelah konfirmasi.",
    html: two('<div class="page left"><div id="p1g" class="stages"></div><p class="lock big2" id="p1s">---</p><ol id="p1l" class="checks"></ol>' + bar("p1b") + '<p class="bar"><button data-send="R">Pasien berikutnya</button></p></div>', card(["Sudah dicek", "p1n", "big"], ["Aksi terakhir", "p1a"], ["Riwayat", "p1h"])),
    start() { STAGES.forEach(([t]) => { const d = document.createElement("div"); d.textContent = t; $("p1g").append(d); }); for (let i = 0; i < 4; i++) $("p1l").append(document.createElement("li")); },
    value(k, v) {
      const add = t => { s.act1 = t; s.hist1 = [t, ...(s.hist1 || [])].slice(0, 5); };
      if (k === "STAGE") { if (s.stage1 !== undefined && v < s.stage1) { s.mask1 = undefined; s.hist1 = []; add("Mulai dari awal"); } if (v !== s.stage1) s.mask1 = undefined; s.stage1 = v; }
      if (k === "CHECKED") {
        const old = s.mask1 || 0, d = v ^ old, n = Math.log2(d);
        if (s.mask1 !== undefined && d && Number.isInteger(n)) add((v & d ? "Check item " : "Undo item ") + (n + 1));
        s.mask1 = v;
      }
    },
    event(e) { const t = { "STAGE SELESAI": "Stage dikonfirmasi", "BELUM LENGKAP": "Konfirmasi ditolak", "TIDAK JELAS": "Gesture tidak jelas" }[e]; if (!t) return; s.act1 = t; s.hist1 = [t, ...(s.hist1 || [])].slice(0, 5); s.deny1 = e === "BELUM LENGKAP" ? now() : undefined; },
    draw(fresh) {
      const k = fresh ? s.u.STAGE : undefined, done = k === 3, mask = fresh ? s.u.CHECKED || 0 : 0, n = [0, 1, 2, 3].filter(i => mask >> i & 1).length, deny = s.deny1 !== undefined && now() - s.deny1 < 2;
      const [t, c] = k === undefined ? ["---", ""] : done ? ["CHECKLIST SELESAI", "open"] : deny ? ["BELUM LENGKAP", "alarm"] : n === 4 ? ["TAHAN UNTUK KONFIRMASI", "shut"] : [STAGES[k][1], "blue"];
      put("p1s", t); $("p1s").className = "lock big2 " + c;
      [...$("p1g").children].forEach((d, i) => { d.className = k === undefined ? "" : i < k ? "done" : i === k ? "now" : ""; });
      [...$("p1l").children].forEach((li, i) => { const text = k === undefined ? "---" : done ? STAGES[2][2][i] : STAGES[k][2][i], on = done || mask >> i & 1; if (li.textContent !== text) li.textContent = text; li.className = (on ? "done" : "") + (k !== undefined && !done && s.u.ITEM === i ? " on" : "") + (deny && !on && Math.floor(now() * 4) % 2 ? " flash" : ""); });
      put("p1n", k === undefined ? "---" : done ? "12 / 12" : 4 * k + n + " / 12"); put("p1a", fresh && s.act1 || "---"); put("p1h", fresh && (s.hist1 || []).join(" · ") || "---"); $("p1b").value = fresh ? s.progress : 0;
    } },

  p02: { file: "p02_perawat", title: "Panggilan perawat", sensor: "Proximity", user: "Pasien yang sulit menekan tombol",
    how: "Satu short press memanggil perawat, double press berarti darurat, dan tahan 1 detik membatalkan.",
    try: "Cari delay double press yang tetap dapat dilakukan pengguna yang gerakannya lambat.",
    html: two('<div class="page"><p class="lock big2" id="p2s">---</p><p class="label">Kamar 204</p>' + bar("p2b") + '<p class="bar"><button class="primary" data-send="A">Perawat menuju kamar</button></p></div>', card(["Proximity", "p2p", "big"], ["Waktu sejak panggilan", "p2t"])),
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
    html: two('<div class="page"><p class="label">Seberapa nyeri?</p><p class="huge" id="p3n">---</p><p class="mid" id="p3k"></p><canvas id="p3c" width="560" height="90" aria-label="Skala nyeri"></canvas>' + bar("p3b") + '<p class="bar"><button data-send="F">Rekam posisi jauh (0)</button><button data-send="N">Rekam posisi dekat (10)</button></p><p class="hint" id="p3r">Jarak gerak terasa sempit? Tahan tangan di posisi terjauh, rekam, lalu di posisi terdekat, rekam.</p></div>', card(["Skor tersimpan", "p3s", "big"], ["Kategori", "p3g"], ["Riwayat", "p3h"])),
    event(e) { if (e === "POSISI DISIMPAN" || e === "JARAK TERLALU SEMPIT") put("p3r", e === "POSISI DISIMPAN" ? "Posisi disimpan." : "Posisi jauh dan dekat terlalu berdekatan, atau tangan terlalu jauh. Coba lagi."); },
    value(k, v) { if (k === "SKOR" && v < 0) s.lift = false; if (k === "SAH") { s.lift = true; s.saved = v; s.scores = [...(s.scores || []), v].slice(-5); } },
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
    how: "Layar dan alarm mengikuti cahaya ruang. Pada malam hari alarm berupa flash layar, bukan bunyi. Bila sensor hilang, layar menjadi terang penuh.",
    try: "Tentukan brightness terendah yang masih terbaca dari jarak 2 meter.",
    html: two('<div id="p5m" class="vit"><p class="label">Pasien 204</p><p class="vital" id="p5hr">HR 72 <span>bpm</span></p><p class="vital">SpO2 98 <span>%</span></p><p class="mid" id="p5a"></p></div>', '<div class="card"><p class="label">Cahaya ruang</p><p class="big" id="p5c">---</p><p class="label">Brightness layar</p><p class="mid" id="p5k">---</p><p class="label">Mode alarm</p><p class="mid" id="p5w">---</p><p class="label">Sensor</p><p class="mid" id="p5x">---</p><p class="bar"><button id="p5u" class="primary">Uji alarm</button></p></div>'),
    start() { $("p5u").onclick = () => { s.alarmAt = now(); if (!s.u.MALAM) beep(); }; },
    value(k, v, live, n) { if (k === "KECERAHAN" || k === "MALAM") s.sensorOk = s.sensorOk ?? true; },
    draw(fresh) {
      const b = fresh ? s.u.KECERAHAN ?? 100 : 100, night = fresh && s.u.MALAM === 1, alarm = s.alarmAt && now() - s.alarmAt < 3, lost = fresh && s.modules.ALAMAT === false;
      $("p5m").style.background = `rgb(${[255, 255, 255].map(v => Math.round(8 + (v - 8) * (b - 20) / 80)).join(",")})`;
      $("p5m").className = "vit" + (b < 65 ? " gelap" : "") + (alarm && Math.floor(now() * 4) % 2 ? " flash" : "");
      put("p5c", fresh && s.light !== null && !lost ? Math.round(s.light) : "---"); put("p5k", fresh ? b + " %" : "---"); put("p5w", fresh ? (night ? "Flash (malam)" : "Bunyi (siang)") : "---");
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
    how: "Lakukan swipe untuk memindahkan highlight, lalu tahan 1 detik agar kalimat diucapkan browser.",
    try: "Susun ulang kalimat agar yang paling sering dipakai memerlukan swipe paling sedikit.",
    html: two('<div id="p7g" class="grid3"></div>', '<div class="card"><p class="label">Diucapkan</p><p class="mid" id="p7s">---</p><p class="label">Hold</p>' + bar("p7b") + '<p class="bar"><label><input type="checkbox" id="p7v" checked> Suara</label></p><p class="label">Swipe sejak ucapan terakhir</p><p class="mid" id="p7n">0</p></div>'),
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

  p08: { file: "p08_ketik", title: "Keyboard satu gerakan", sensor: "Proximity", user: "Pengguna dengan satu gerakan terkontrol",
    how: "Highlight berpindah antarbaris setiap detik. Dekatkan tangan untuk memilih baris, lalu sekali lagi untuk memilih huruf.",
    try: "Ubah JEDA menjadi 700 dan 1500 ms, lalu bandingkan words per minute (WPM) dan jumlah HAPUS.",
    html: two('<div><p class="typed" id="p8t">&nbsp;</p><div id="p8g" class="keys"></div></div>', card(["Huruf", "p8n"], ["Words per minute (WPM)", "p8w", "big"], ["Dipilih", "p8m"])),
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
    how: "Tahan tangan 1 detik untuk mulai. Naikkan atau turunkan tangan sampai masuk ke band (lima target), lalu lakukan swipe ke kanan atau kiri (empat target).",
    try: "Bandingkan waktu tiap target pada tangan kanan dan kiri, lalu sesuaikan lebar band.",
    html: two('<div class="page"><p class="lock big2" id="p9s">---</p><canvas id="p9c" width="520" height="280" aria-label="Target latihan"></canvas>' + bar("p9b") + "</div>", '<div class="card"><p class="label">Tugas</p><p class="mid" id="p9n">---</p><p class="label">Benar</p><p class="big" id="p9k">0</p><p class="label">Median waktu</p><p class="mid" id="p9m">---</p><ol id="p9h" class="steps"></ol></div>'),
    value(k, v, live) {
      if (k === "TEPAT" || k === "LUPUT") { s.reps = [...(s.reps || []), [k, v]]; s.repsDirty = true; }
      if (k === "KEADAAN" && v === 1 && s.u.NOMOR === 0 && s.u.BENAR === 0 && s.lastState !== 1) { s.reps = []; s.repsDirty = true; }
      if (k === "KEADAAN") s.lastState = v;
    },
    draw(fresh) {
      const k = fresh ? s.u.KEADAAN : -1, g = $("p9c").getContext("2d"), reps = s.reps || [];
      put("p9s", ["TAHAN 1 DETIK UNTUK MULAI", "TINGGI RENDAH", "KANAN KIRI", "SELESAI"][k] || "---"); $("p9s").className = "lock big2 " + (["", "blue", "blue", "open"][k] || "");
      put("p9n", k === 1 ? s.u.NOMOR + 1 + " / 5 tinggi" : k === 2 ? s.u.NOMOR + 1 + " / 4 arah" : "---"); put("p9k", s.u.BENAR || 0); $("p9b").value = fresh && k < 2 ? s.progress : 0;
      const ms = reps.filter(r => r[0] === "TEPAT").map(r => r[1]).sort((a, b) => a - b);
      put("p9m", ms.length ? (ms[ms.length >> 1] / 1000).toFixed(1) + " s" : "---");
      g.clearRect(0, 0, 520, 280);
      if (k === 1) {
        const y = v => 20 + v * 2.4;
        g.fillStyle = "#d6efd6"; g.fillRect(60, y(s.u.TARGET - 12), 400, 57.6); g.strokeStyle = "#1b7a1b"; g.strokeRect(60, y(s.u.TARGET - 12), 400, 57.6);
        g.fillStyle = "#0f62ac"; g.beginPath(); g.arc(260, y(Math.min(100, s.prox || 0)), 14, 0, 7); g.fill();
        g.fillStyle = "#556270"; g.font = "16px Segoe UI, Arial"; g.textAlign = "left"; g.fillText("tinggi", 6, 24); g.fillText("rendah", 6, 268);
      } else if (k === 2) { g.fillStyle = "#16222e"; g.font = "bold 180px Segoe UI, Arial"; g.textAlign = "center"; g.fillText(ARAH[DIRECTIONS[s.u.ARAH]] || "", 260, 200); g.font = "bold 28px Segoe UI, Arial"; g.fillText(DIRECTIONS[s.u.ARAH] || "", 260, 262); }
      else if (k === 3) { g.fillStyle = "#1b7a1b"; g.font = "bold 64px Segoe UI, Arial"; g.textAlign = "center"; g.fillText((s.u.BENAR || 0) + " dari 9 benar", 260, 160); }
      if (s.repsDirty) { s.repsDirty = false; $("p9h").replaceChildren(...reps.map(r => { const li = document.createElement("li"); li.textContent = r[0].toLowerCase() + ", " + (r[1] / 1000).toFixed(1) + " s"; li.className = r[0] === "TEPAT" ? "done" : "miss"; return li; })); }
    } },

  p10: { file: "p10_panel", title: "Panel tempat tidur", sensor: "Keempat fungsi", user: "Pasien dan perawat",
    how: "Kartu merah masuk sebagai perawat, hijau sebagai pasien. Swipe kanan atau kiri untuk memilih alat, tahan 1 detik untuk mengatur dengan jarak, swipe bawah untuk keluar.",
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
      put("p10r", fresh ? ROLES[role] : "---"); put("p10h", k === 0 ? "Kartu warna" : k === 1 ? "Swipe kanan atau kiri" : k === 2 ? "Dekatkan, lalu diam" : "---");
      put("p10c", fresh && s.light !== null ? Math.round(s.light) : "---"); put("p10e", s.msg || "---");
    } },

  p11: { file: "p11_game", title: "Penjaga pembuluh darah", sensor: "Proximity", user: "Siapa saja, misalnya pasien yang berlatih",
    how: "Tahan tangan 1 detik untuk mulai. Naikkan atau turunkan tangan untuk mengarahkan sel darah putih. Makan bakteri, dan hindari plak serta dinding pembuluh. Game berhenti sementara bila tangan pergi.",
    try: "Ubah PELAN pada program menjadi 0.1 dan 0.8, lalu bandingkan kendali yang halus dengan yang cepat.",
    html: two('<div class="page"><p class="lock big2" id="p11s">---</p><canvas id="p11c" width="640" height="340" aria-label="Game sel darah putih di dalam pembuluh darah"></canvas>' + bar("p11b") + '<p class="bar"><button id="p11r">Main lagi</button></p></div>', card(["Bakteri dimakan", "p11k", "big"], ["Nyawa", "p11l"], ["Bakteri lolos", "p11m"], ["Waktu", "p11t"], ["Skor terbaik", "p11h"])),
    start() { $("p11r").onclick = () => { s.game = null; send("R"); }; },
    value(k, v) { if (k === "STATE") { if (v === 1 && s.state11 !== 1) s.game = newGame(); s.state11 = v; } },
    pline(ms, pct, hand) { if (s.state11 === 1 && s.game) stepGame(s.game, ms, pct, hand); },
    draw(fresh) {
      const G = s.game, st = fresh ? s.u.STATE : undefined;
      const [t, c] = st === undefined ? ["---", ""] : !G ? ["TAHAN 1 DETIK UNTUK MULAI", ""] : G.over ? [G.lives ? "PEMBULUH AMAN" : "INFEKSI MENANG", G.lives ? "open" : "alarm"] : !G.hand ? ["PAUSE: DEKATKAN TANGAN", "shut"] : G.t < 0 ? ["SIAP… " + Math.ceil(-G.t), "blue"] : ["JAGA PEMBULUH", "blue"];
      put("p11s", t); $("p11s").className = "lock big2 " + c;
      put("p11k", G ? G.eaten : "---"); put("p11l", G ? "♥".repeat(G.lives) || "0" : "---"); put("p11m", G ? G.missed : "---"); put("p11t", G ? Math.max(0, Math.min(40, 40 - G.t)).toFixed(0) + " s" : "---"); put("p11h", BEST11.n ?? "---");
      $("p11b").value = st === 0 ? s.progress : 0;
      drawGame($("p11c").getContext("2d"), G);
    } },
};

// ---------------- game of project 11: the level is a formula, so every round and the demo are the same
const BEST11 = { n: undefined };
const way = u => 50 + 24 * Math.sin(u / 210) + 9 * Math.sin(u / 97);                 // middle of the vessel, 0 top to 100 bottom
const half = u => Math.max(19, 27 - u / 700);                                         // half of its width
const thing = i => ({ i, u: 420 + i * 190, plaque: i % 3 === 2, off: 7 * Math.sin(i * 2.4), side: i % 2 ? 1 : -1 });
const newGame = () => ({ t: -2, u: 0, ms: null, y: 50, hand: true, eaten: 0, missed: 0, lives: 3, safe: 0, over: false, seen: {} });
function stepGame(G, ms, pct, hand) {
  const dt = G.ms === null ? 0 : Math.min(.1, Math.max(0, (ms - G.ms) / 1000));
  G.ms = ms; G.hand = hand;
  if (G.over || !hand) return;
  G.y = pct; G.t += dt; G.safe = Math.max(0, G.safe - dt);
  if (G.t < 0) return;
  G.u = 110 * G.t + G.t * G.t;
  const hit = () => { if (!G.safe) { G.lives--; G.safe = 1.5; } };
  if (Math.abs(G.y - way(G.u)) > half(G.u) - 4) hit();
  for (let i = Math.max(0, Math.floor((G.u - 500) / 190) - 1); i < (G.u - 400) / 190 + 1; i++) {
    const o = thing(i), dx = o.u - G.u;
    if (o.plaque) { if (Math.abs(dx) < 30 && (G.y - way(o.u)) * o.side > half(o.u) * .45 - 2) hit(); }
    else if (!G.seen[i] && Math.abs(dx) < 24 && Math.abs(G.y - way(o.u) - o.off) < 10) { G.seen[i] = 1; G.eaten++; G.gulp = G.t; }
    else if (!G.seen[i] && dx < -30) { G.seen[i] = 2; G.missed++; }
  }
  if (G.lives <= 0 || G.t >= 40) { G.over = true; G.lives = Math.max(0, G.lives); BEST11.n = Math.max(BEST11.n ?? 0, G.eaten); }
}
function drawGame(g, G) {
  const W = 640, H = 340, X0 = 130, u0 = G ? G.u : 0, t = G ? Math.max(0, G.t) : 0, Y = v => 10 + v * 3.2;
  g.fillStyle = "#f3c9c4"; g.fillRect(0, 0, W, H);
  const edge = side => { for (let k = 0; k <= W / 8; k++) { const x = side < 0 ? k * 8 : W - k * 8, u = u0 + x - X0; g.lineTo(x, Y(way(u) + side * half(u))); } };
  g.fillStyle = "#8f1d24"; g.strokeStyle = "#c9545a"; g.lineWidth = 8; g.beginPath(); edge(-1); edge(1); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "rgba(214,70,70,.55)";                                                // red blood cells, only decoration
  for (let k = Math.floor((u0 - X0) / 70); k < (u0 + W) / 70; k++) { const u = k * 70 + 20, x = u - u0 + X0; g.beginPath(); g.ellipse(x, Y(way(u) + .7 * half(u) * Math.sin(k * 1.9)), 13, 7, .4 + k, 0, 7); g.fill(); }
  for (let i = Math.max(0, Math.floor((u0 - 700) / 190)); i < (u0 + W) / 190; i++) {
    const o = thing(i), x = o.u - u0 + X0, m = way(o.u), h = half(o.u);
    if (x < -50 || x > W + 50) continue;
    if (o.plaque) { const y1 = Y(m + o.side * h), y2 = Y(m + o.side * h * .45); g.fillStyle = "#f0cf6a"; g.strokeStyle = "#a87800"; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 46, y1); g.quadraticCurveTo(x - 20, y2, x, y2); g.quadraticCurveTo(x + 20, y2, x + 46, y1); g.closePath(); g.fill(); g.stroke(); }
    else if (!G || G.seen[i] !== 1) { const y = Y(m + o.off); g.strokeStyle = "#2f7d32"; g.lineWidth = 3; for (let a = 0; a < 8; a++) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + 19 * Math.cos(a * .785 + t * 2), y + 15 * Math.sin(a * .785 + t * 2)); g.stroke(); } g.fillStyle = "#63b867"; g.beginPath(); g.ellipse(x, y, 13, 9, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = "#14222e"; g.fillRect(x - 5, y - 3, 3, 3); g.fillRect(x + 2, y - 3, 3, 3); }
  }
  const y = Y(G ? G.y : way(0)), big = G && G.gulp !== undefined && G.t - G.gulp < .25 ? 5 : 0;
  if (!G || !G.safe || Math.floor(G.safe * 8) % 2) {
    g.fillStyle = "#f7f4ff"; g.strokeStyle = "#8d7bbf"; g.lineWidth = 3; g.beginPath();
    for (let a = 0; a <= 24; a++) { const r = 19 + big + 2 * Math.sin(a * 1.6 + t * 6), q = a * Math.PI / 12; g.lineTo(X0 + r * Math.cos(q), y + r * Math.sin(q)); }
    g.closePath(); g.fill(); g.stroke(); g.fillStyle = "#7a5fc0";
    for (const [dx, dy] of [[-6, -3], [3, -6], [5, 4]]) { g.beginPath(); g.arc(X0 + dx, y + dy, 5, 0, 7); g.fill(); }
  }
}

function beep() {
  if (document.body.classList.contains("shot") || !window.AudioContext) return;
  const a = new AudioContext(), o = a.createOscillator(), g = a.createGain();
  g.gain.value = .15; o.frequency.value = 880; o.connect(g).connect(a.destination); o.start(); o.stop(a.currentTime + .6); o.onended = () => a.close();
}

// the screens and the project menu are made once, before app.js starts
for (const [id, p] of Object.entries(PROJECTS)) {
  const sec = document.createElement("section");
  sec.id = id; sec.className = "tab project";
  sec.innerHTML = p.html;
  document.getElementById("result").append(sec);
  const c = document.createElement("button");
  c.className = "pcard"; c.dataset.tab = id;
  c.innerHTML = `<b>${+id.slice(1)}. ${p.title}</b><span>${p.user}</span><em>${p.sensor}</em>`;
  document.getElementById("daftarKartu").append(c);
  if (p.start) p.start();
}

"use strict";
// What every step does and how it works. steps.js turns this into the page.
// story:  [seconds, caption, { values }]; a value [a, b] moves from a to b, any other value stays until it is changed
// flow:   [title, text, "file|text in that file" (empty file = the .ino), live value]
// states: boxes [x, y, label], arrows [from, to, label, bend], and now(): the state of the board
const P_LINE = ["P", "waktu (ms), nilai raw, nilai filtered, ada tangan (0/1), tahan (%)"];
const P_HAND = ["P", "waktu (ms), pantulan terkuat, pantulan terkuat, ada tangan (0/1), tahan (%)"];
const L_LINE = ["L", "waktu (ms), clear raw, clear filtered, terang (0/1)"];
const W_LINE = ["W", "waktu (ms), merah, hijau, biru, persen R, G, B, color distance, prediksi (0–3, atau −1 ditolak), ada kartu, sudah dikalibrasi"];
const U_LINE = ["U", "waktu (ms), nama, nilai state program"], E_LINE = ["E", "waktu (ms), event"];
const I_LINE = ["I", "nama, hasil pemeriksaan (1 baik, 0 gagal)"];
const T = {
  prox: ["Proximity", "nilai 0–255 dari infrared (cahaya tak tampak) yang dipantulkan benda. Nilai ini bukan jarak dalam cm, karena warna dan ukuran benda ikut berpengaruh."],
  median: ["Median", "nilai tengah dari beberapa data terakhir. Satu data yang melonjak dibuang."],
  hyst: ["Hysteresis", "threshold masuk dan threshold keluar dibuat berbeda, sehingga state tidak berkedip di sekitar satu threshold."],
  clear: ["Clear", "photodiode (sensor cahaya) tanpa filter warna, yang mengukur terang seluruhnya."],
  ges: ["Gesture", "gerakan tangan yang berarti perintah. Sensor mengenalinya dari empat photodiode: U (up), D (down), L (left), R (right)."],
  rasio: ["Ratio", "selisih dua photodiode dibagi jumlahnya, dalam persen. Ratio tidak bergantung pada jarak tangan."],
  midas: ["False trigger", "perintah yang muncul tanpa diminta. Sensor yang selalu aktif mudah mengalaminya (masalah Midas Touch: seperti Raja Midas yang mengubah semua yang disentuhnya menjadi emas, sistem menganggap semua gerakan sebagai perintah)."],
  hr: ["HR dan SpO2", "heart rate (denyut jantung per menit, bpm) dan saturasi oksigen darah dalam persen."],
  rgb: ["RGB", "red, green, blue: merah, hijau, biru."],
};
const flowDekat = [
  ["Proximity", "Sensor mengukur pantulan infrared", "apds.h|int proximity()", () => s.raw],
  ["Median", "Lonjakan satu data dibuang", "dekat.h|int median3", () => s.prox],
  ["Hysteresis", "Aktif di atas 80, lepas di bawah 50", "dekat.h|if (!dekat && halus > BATAS_ON)", () => s.prox === null ? null : s.near ? "ada tangan" : "kosong"]];
const holdPct = () => s.prox === null ? null : s.progress + " %";
const flowGesture = [
  ["Ambil data", "U, D, L, R diambil dari FIFO (antrean) sensor", "gesture.h|bool ambilData()", () => s.prox],
  ["Ratio", "(L − R) / (L + R) dan (U − D) / (U + D)", "gesture.h|void hitungRasio()"]];
const storyTopStart = { scene: "top", x: -5, y: 0 };

const EXPLAIN = {
  serial: { title: "Tes serial", file: "0000_tes_serial", data: null,
    goal: "Memeriksa hubungan dua arah antara board dan PC sebelum sensor dipasang. Board mengirim teks setiap detik. PC mengirim teks, lalu board membalas jumlah hurufnya.",
    story: [
      [2.6, "Program menambah hitungan setiap detik dan mengedipkan LED (lampu kecil) pada board.", { scene: "usb", led: 1, at: 0 }],
      [2.6, "printf mengirim teks lewat kabel USB.", { msg: "Halo dunia! Hitungan 1", dir: 1, m: [0, 1], at: 1 }],
      [2.6, "Halaman memotong data menjadi baris, lalu menampilkannya.", { msg: "", led: 0, log: "Halo dunia! Hitungan 1", at: 2 }],
      [2.8, "Anda mengetik Halo ESP. Teks berjalan ke board, diakhiri LF (line feed, tanda baris baru).", { msg: "Halo ESP", dir: -1, m: [0, 1], log: "kirim › Halo ESP", at: 3 }],
      [2.4, "Board mengumpulkan huruf satu per satu sampai menerima LF.", { msg: "", led: 1, at: 4 }],
      [2.6, "Board menghitung huruf, lalu membalas.", { msg: "Diterima 8 huruf", dir: 1, m: [0, 1], at: 5 }],
      [2.6, "Balasan tampil di halaman. Kedua arah berfungsi.", { msg: "", led: 0, log: "Diterima 8 huruf: Halo ESP", at: 2 }]],
    flow: [["Cetak", "Teks dan hitungan setiap 1 detik", "|void cetak()"], ["Kabel USB", "USB ada di dalam chip ESP32-C3", "|Serial.begin(115200)"], ["Halaman", "Web Serial (fitur browser untuk membuka port USB) membaca baris", "", () => MON.lines || null],
      ["Kirim", "Teks dari kotak di bawah layar", "|Serial.read()"], ["Kumpulkan", "Huruf disimpan sampai LF", "|void terima(int c)"], ["Balas", "Jumlah huruf dan isinya", "|void balas()", () => MON.answer || null]],
    tryit: [["Upload tes serial", "LED berkedip dan \"Halo dunia!\" muncul setiap detik", "Program berjalan dan kabel membawa data"], ["Ketik Halo ESP, lalu Kirim", "\"Diterima 8 huruf: Halo ESP\"", "Spasi ikut dihitung sebagai huruf"], ["Ubah akhir baris menjadi Tanpa akhir, lalu Kirim", "Tidak ada balasan sampai LF dikirim", "Board menunggu tanda baris baru"], ["Tekan Reset board", "Hitungan mulai dari 1", "Program dijalankan ulang dari awal"]],
    terms: [["Serial", "data dikirim berurutan, satu bit (0 atau 1) demi satu bit, pada satu jalur."], ["LF", "line feed, huruf tak tampak yang menandai akhir baris."], ["Baud rate", "kecepatan kirim pada serial biasa. Pada USB ESP32-C3 angka ini tidak berpengaruh."]] },

  scan: { title: "0. I2C scanner", file: "000_scan_i2c", data: [U_LINE, ["#", "pesan untuk dibaca manusia"]],
    goal: "Memeriksa keempat kabel. Program memeriksa resistor pull-up, lalu memanggil alamat I2C (Inter-Integrated Circuit, jalur dua kabel antar-chip) 1 sampai 126 dan mencatat yang merespon.",
    story: [
      [3, "Pin dibaca dengan pull-down lemah di dalam chip. Bila tetap tinggi, resistor pull-up modul menarik jalur ke 3,3 V.", { scene: "i2c", pu: 1, log: "SDA ada, SCL ada", at: 0 }],
      [1.8, "Board memanggil alamat 0x37 pada jalur SDA. Tidak ada yang merespon.", { msg: "0x37?", dir: 1, m: [0, 1], log: "0x37: tidak ada", at: 1 }],
      [1.8, "Board memanggil 0x38. Tidak ada yang merespon.", { msg: "0x38?", m: [0, 1], log: "0x38: tidak ada" }],
      [2, "Board memanggil 0x39, yaitu alamat APDS-9960.", { msg: "0x39?", m: [0, 1] }],
      [2.2, "Modul menarik SDA ke rendah sebagai ACK (acknowledge, tanda terima).", { msg: "ACK", dir: -1, m: [0, 1], log: "0x39: merespon", at: 2 }],
      [2.8, "Bila tidak ada respon, program mencoba lagi dengan SDA dan SCL ditukar, sehingga kabel yang terbalik dapat dikenali.", { msg: "", at: 3 }],
      [2.4, "Hasilnya dikirim ke halaman, lalu pencarian diulang.", { log: "jumlah 1", at: 2 }]],
    flow: [["Pull-up", "SDA dan SCL harus tertarik ke 3,3 V", "|bool adaPullUp(int pin)", () => s.u.SDA === undefined ? null : "SDA " + s.u.SDA + ", SCL " + s.u.SCL], ["Panggil", "Alamat 1 sampai 126 satu per satu", "|int pindai(int sda, int scl)"], ["ACK", "Catat alamat yang memberi respon", "|if (Wire.endTransmission() != 0) continue;", () => s.u.JUMLAH === undefined ? null : s.found.map(hex).join(" ") || "tidak ada"],
      ["Coba menukar pin SDA dan SCL", "Hanya bila tidak ada respon", "|jumlah = pindai(PIN_SCL, PIN_SDA)", () => s.u["SCL dan SDA tertukar"] === undefined ? null : s.u["SCL dan SDA tertukar"] ? "tertukar" : "tidak"]],
    tryit: [["Rakit semua kabel", "Kotak 39 hijau dan APDS-9960 DITEMUKAN", "Modul merespon pada alamatnya"], ["Cabut USB, lepas kabel VCC, lalu hubungkan lagi", "TIDAK ADA PULL-UP", "Pull-up modul mendapat listrik dari VCC"], ["Cabut USB, tukar SDA dan SCL, lalu hubungkan lagi", "SDA DAN SCL TERTUKAR", "Modul baru merespon saat pin SDA dan SCL ditukar"], ["Cabut USB, lepas kabel SDA saja", "KABEL SDA", "SDA tidak lagi ditarik ke 3,3 V"]],
    terms: [["I2C", "SDA membawa data dan SCL membawa clock. Banyak modul dapat berbagi dua kabel ini, karena tiap modul mempunyai alamat."], ["Pull-up", "resistor yang menarik jalur ke 3,3 V saat tidak ada chip yang menariknya ke 0 V."], ["0x39", "bilangan heksadesimal (basis 16), sama dengan 57."]] },

  mulai: { title: "Cek sensor", file: "00_cek_sensor", data: [I_LINE, ["S", "waktu (ms), ID chip, proximity, clear"]],
    goal: "Memastikan modul yang merespon memang APDS-9960 dan fungsinya menghasilkan data. Program membaca ID (nomor pengenal) chip, cahaya, dan proximity.",
    story: [
      [2.2, "Board memanggil alamat 0x39. Sensor merespon.", { scene: "i2c", pu: 1, msg: "0x39?", dir: 1, m: [0, 1], log: "alamat: merespon", at: 0 }],
      [2.4, "Register adalah kotak memori di dalam sensor. Nilai 7 pada register 0x80 menyalakan daya, cahaya, dan proximity.", { msg: "0x80 = 7", m: [0, 1], log: "tulis 0x80 = 7", at: 1 }],
      [2.2, "Board meminta isi register 0x92.", { msg: "0x92?", m: [0, 1], at: 2 }],
      [2.2, "Sensor mengirim ID 0xAB, sehingga chip ini APDS-9960.", { msg: "0xAB", dir: -1, m: [0, 1], log: "ID 0xAB" }],
      [2.2, "Delapan byte mulai 0x94 berisi clear, merah, hijau, dan biru.", { msg: "clear 612", m: [0, 1], log: "clear 612", at: 3 }],
      [2.2, "Register 0x9C berisi proximity 0 sampai 255.", { msg: "proximity 8", m: [0, 1], log: "proximity 8", at: 4 }],
      [2.2, "Semua hasil dikirim ke halaman, lalu diulang.", { msg: "", at: 5 }]],
    flow: [["Alamat", "Apakah 0x39 merespon", "|bool ada = adaAPDS()", () => s.modules.ALAMAT === undefined ? null : s.modules.ALAMAT ? "ADA" : "TIDAK ADA"], ["Nyalakan", "Cahaya (2) dan proximity (4)", "apds.h|void mulaiAPDS(byte fungsi)"], ["ID", "Harus 0xAB atau 0xA8", "|int id = ada ? bacaReg(0x92) : 0", () => s.modules.ID_NILAI], ["Cahaya", "Clear, merah, hijau, biru", "apds.h|bool bacaWarna()", () => s.modules.CLEAR], ["Proximity", "0 jauh, 255 dekat", "apds.h|int proximity()", () => s.modules.PROXIMITY], ["Kirim", "Status I dan nilai S", "|Serial.printf(\"S,"]],
    tryit: [["Dekatkan tangan ke sensor", "Proximity naik", "Lebih banyak infrared dipantulkan"], ["Tutup sensor dengan benda gelap", "Cahaya (clear) turun", "Cahaya ruang terhalang"], ["Arahkan sensor ke lampu", "Cahaya (clear) naik", "Lebih banyak cahaya masuk"], ["Cabut USB, lepas kabel SDA, lalu hubungkan lagi", "Alamat 0x39: TIDAK ADA", "Sensor tidak dapat dibaca tanpa SDA"]],
    terms: [["Register", "kotak memori bernomor di dalam sensor, tempat pengaturan dan hasil ukur."], T.prox, T.clear] },

  dekat: { title: "1. Proximity", file: "01_dekat", data: [P_LINE, E_LINE],
    goal: "Membuat tombol tanpa sentuh. Tangan yang mendekat sebentar menyalakan atau mematikan lampu, dan hold 1 detik memanggil perawat.",
    marks: [[80, "aktif di atas 80", "#1b7a1b"], [50, "lepas di bawah 50", "#b51d1d"]],
    story: [
      [2.4, "Tidak ada tangan. Hanya sedikit infrared yang kembali, sehingga nilainya kecil.", { scene: "hand", v: 10, out: "SIAP", node: "SIAP", at: 0 }],
      [2.6, "Tangan mendekat. Pantulan naik dan melewati 80, sehingga tombol aktif.", { v: [10, 140], out: "TAHAN", node: "ADA", at: 2 }],
      [2.6, "Tangan pergi sebelum 0,8 detik. Ini short press: lampu berganti.", { v: [140, 10], out: "TEKAN|SINGKAT", oc: "#d6efd6", node: "SIAP", at: 4 }],
      [2, "Tangan mendekat lagi.", { v: [10, 150], out: "TAHAN", oc: "", node: "ADA", at: 2 }],
      [3, "Tangan diam di depan sensor. Waktu tahan dihitung sampai 1 detik.", { v: [150, 146], hold: [0, 100], at: 3 }],
      [2.2, "Satu detik tercapai. Long press dikirim saat itu juga: perawat dipanggil.", { out: "TEKAN|LAMA", oc: "#d9e8fa", node: "LAMA", at: 4 }],
      [2.4, "Nilai di antara 50 dan 80 masih dianggap ada tangan. Tombol baru lepas di bawah 50.", { v: [146, 10], hold: 0, out: "SIAP", oc: "", node: "SIAP", at: 2 }]],
    flow: [...flowDekat, ["Durasi", "Berapa lama tangan ada", "dekat.h|unsigned long durasi", holdPct], ["Keputusan", "150–800 ms singkat, 1 s lama", "dekat.h|bool sah = durasi", () => s.nurse || (s.lamp ? "lampu nyala" : null)], ["Kirim", "Nilai P dan event E", "|kirimKejadian(\"TEKAN SINGKAT\")"]],
    states: { nodes: { SIAP: [110, 80, "SIAP"], ADA: [400, 80, "ADA TANGAN"], LAMA: [690, 80, "TEKAN LAMA"] },
      edges: [["SIAP", "ADA", "nilai > 80", -26], ["ADA", "SIAP", "nilai < 50", -26], ["ADA", "LAMA", "sudah 1 detik", 0], ["LAMA", "SIAP", "nilai < 50", -160]],
      now: () => s.prox === null ? null : !s.near ? "SIAP" : s.progress >= 100 ? "LAMA" : "ADA" },
    tryit: [["Dekatkan tangan, lalu tarik sebelum 0,8 detik", "Lampu berganti NYALA atau MATI", "Durasi 150–800 ms adalah short press"], ["Tahan tangan 1 detik", "Perawat DIPANGGIL sebelum tangan diangkat", "Long press dikirim begitu 1 detik tercapai"], ["Lepaskan di antara 0,8 dan 1 detik", "Tidak ada perintah", "Daerah ragu: lebih baik diam daripada salah"], ["Gerakkan tangan perlahan di sekitar threshold", "Tombol tidak berkedip", "Threshold masuk dan keluar berbeda"]],
    terms: [T.prox, T.median, T.hyst] },

  cahaya: { title: "2. Cahaya", file: "02_cahaya", data: [L_LINE, E_LINE],
    goal: "Membuat tampilan yang menyesuaikan diri dengan kecerahan ruangan. Layar monitor pasien menjadi gelap saat lampu ruang dimatikan dan terang lagi saat lampu menyala, tanpa perintah dari pengguna (interaksi implisit).",
    marks: [[400, "terang di atas 400", "#a87800"], [200, "gelap di bawah 200", "#b51d1d"]],
    story: [
      [2.6, "Lampu menyala. Nilai clear di atas 400, sehingga tampilan terang.", { scene: "light", L: 800, out: "TERANG", node: "TERANG", at: 0 }],
      [.7, "Tangan lewat di atas sensor sebentar.", { L: [800, 90], sh: 1, at: 1 }],
      [2.6, "Bayangan kurang dari 1 detik. Tampilan tetap terang.", { L: [90, 800], sh: 0, at: 3 }],
      [3, "Lampu dimatikan. Nilai turun di bawah 200 dan menetap 1 detik.", { L: [800, 60], at: 2 }],
      [2.4, "Tampilan menjadi gelap.", { out: "GELAP", dark: 1, node: "GELAP", at: 4 }],
      [3, "Lampu redup: nilai 300 berada di antara kedua threshold. Tampilan tetap gelap.", { L: [60, 300], at: 2 }],
      [3, "Lampu penuh: nilai di atas 400 selama 1 detik.", { L: [300, 800], at: 3 }],
      [2, "Tampilan kembali terang.", { out: "TERANG", dark: 0, node: "TERANG", at: 4 }]],
    flow: [["Clear", "Terang seluruhnya, setiap 103 ms", "apds.h|bool bacaWarna()", () => s.trace.length ? s.trace[s.trace.length - 1][1] : null], ["Filter", "30 % nilai baru, 70 % nilai lama", "cahaya.h|cahaya += 0.3", () => s.light === null ? null : Math.round(s.light)], ["Hysteresis", "Di atas 400 atau di bawah 200", "cahaya.h|bool ingin = terang"], ["Tunggu 1 s", "Bayangan sebentar diabaikan", "cahaya.h|if (millis() - waktuLain < STABIL)"], ["Kirim", "Nilai L dan event E", "|Serial.printf(\"L,", () => s.light === null ? null : s.bright ? "TERANG" : "GELAP"]],
    states: { h: 150, nodes: { TERANG: [200, 80, "TERANG"], GELAP: [600, 80, "GELAP"] }, edges: [["TERANG", "GELAP", "di bawah 200 selama 1 detik", -30], ["GELAP", "TERANG", "di atas 400 selama 1 detik", -30]], now: () => s.light === null ? null : s.bright ? "TERANG" : "GELAP" },
    tryit: [["Matikan lampu ruang atau tutup sensor 2 detik", "Layar menjadi gelap", "Nilai di bawah 200 selama 1 detik"], ["Lewatkan tangan dengan cepat", "Layar tetap", "Perubahan kurang dari 1 detik diabaikan"], ["Redupkan cahaya perlahan", "Layar berganti satu kali saja", "Threshold 200 dan 400 berbeda"], ["Arahkan layar PC ke sensor", "Nilai clear ikut berubah", "Sensor tidak membedakan sumber cahaya"]],
    terms: [T.clear, ["Filter eksponensial", "nilai filtered bergerak sedikit demi sedikit ke nilai baru, sehingga flicker lampu berkurang."], T.hyst, T.hr, ["Interaksi implisit", "sistem bereaksi pada kondisi sekitar, bukan pada perintah pengguna."]] },

  warna: { title: "3. Warna", file: "03_warna", data: [W_LINE, E_LINE],
    goal: "Memilih menu dengan kartu warna. Warna dibaca relatif terhadap kertas putih, lalu dibandingkan dengan empat contoh. Warna yang tidak mirip contoh mana pun ditolak.",
    story: [
      [2.8, "Kalibrasi: kertas putih di depan sensor. Pembacaan putih disimpan sebagai pembagi.", { scene: "card", d: 2, col: "#ffffff", rgb: [33, 33, 34], out: "PUTIH OK", node: "PUTIH", at: 1 }],
      [1.6, "Kertas diangkat.", { d: [2, 16], rgb: null, out: "TANPA|KARTU", node: "KOSONG", at: 0 }],
      [2.8, "Kartu merah pada jarak 1–2 cm. Setelah dibagi putih, merah mendapat bagian terbesar.", { col: "#c22020", d: [16, 2], rgb: [53, 23, 24], node: "BACA", out: "MEMBACA", at: 2 }],
      [2.8, "Sample terdekat adalah merah, dengan color distance 2,4. Empat bacaan yang sama menjadi satu pilihan.", { node: "PILIH", out: "PANGGIL|PERAWAT", oc: "#f8d6d6", at: 5 }],
      [1.8, "Kartu diangkat, sehingga program siap membaca kartu berikutnya.", { d: [2, 16], rgb: null, out: "TANPA|KARTU", oc: "", node: "KOSONG", at: 0 }],
      [2.8, "Kartu ungu: sample terdekat pun berjarak lebih dari 12.", { col: "#7b3fa0", d: [16, 2], rgb: [40, 22, 38], node: "BACA", out: "MEMBACA", at: 3 }],
      [2.6, "Kartu ditolak. Sistem tidak menebak bila tidak yakin.", { node: "PILIH", out: "TIDAK|DIKENAL", oc: "#fff1c9", at: 4 }],
      [1.6, "Kartu diangkat.", { d: [2, 16], rgb: null, out: "TANPA|KARTU", oc: "", node: "KOSONG", at: 0 }]],
    flow: [["Baca RGB", "Merah, hijau, biru", "apds.h|bool bacaWarna()", () => s.rgb ? s.rgb.join(" ") : null], ["Bagi putih", "Warna lampu tidak lagi berpengaruh", "warna.h|float r = warnaR / putihR", () => s.rgb ? (s.calibrated ? "sudah" : "belum kalibrasi") : null], ["Persen", "Terang dan jarak tidak lagi berpengaruh", "warna.h|pr = 100 * r / jumlah", () => s.calibrated ? s.pct.join(" ") : null], ["Sample terdekat", "Color distance ke empat contoh", "warna.h|int warnaTerdekat()", () => s.calibrated ? s.diff : null], ["Tolak", "Jarak lebih dari 12", "warna.h|return beda <= BATAS_BEDA", () => !s.calibrated || !s.card ? null : s.guess < 0 ? "ditolak" : KARTU[s.guess][0]], ["4 kali sama", "Satu kartu, satu pilihan", "|if (sama < 4 || sudahPilih) return;"]],
    states: { nodes: { PUTIH: [110, 80, "BELUM KALIBRASI"], KOSONG: [360, 80, "TANPA KARTU"], BACA: [570, 80, "MEMBACA"], PILIH: [750, 80, "DIPUTUSKAN"] },
      edges: [["PUTIH", "KOSONG", "", 0], ["KOSONG", "BACA", "kartu", 0], ["BACA", "PILIH", "4 sama", 0], ["PILIH", "KOSONG", "kartu diangkat", -100]],
      now: () => !s.rgb ? null : !s.calibrated ? "PUTIH" : !s.card ? "KOSONG" : s.decided ? "PILIH" : "BACA" },
    tryit: [["Dekatkan kertas putih, lalu Kalibrasi putih", "PUTIH OK", "Pembacaan putih disimpan sebagai pembagi"], ["Dekatkan kartu merah 1–2 cm", "Panggil perawat terpilih", "Persen R, G, B dekat dengan contoh merah"], ["Biarkan kartu di tempat", "Tetap satu pilihan", "Kartu harus diangkat dahulu"], ["Dekatkan warna lain, misalnya ungu", "TIDAK DIKENAL", "Color distance lebih dari 12"], ["Ganti lampu tanpa kalibrasi ulang", "Color distance membesar", "Pembagi putih tidak lagi sesuai"]],
    terms: [T.rgb, ["Kalibrasi putih", "mencatat pembacaan benda putih agar warna lampu dapat dihilangkan dengan pembagian."], ["Color distance", "jarak lurus antara dua titik (R, G, B). Makin kecil, makin mirip."]] },

  gesture: { title: "4. Gesture", file: "04_gesture", data: [["G", "waktu (ms), selisih UD, selisih LR, banyak data"], E_LINE],
    goal: "Mengenali arah swipe untuk mengganti halaman (kanan, kiri) dan ukuran teks (atas, bawah) tanpa menyentuh apa pun.",
    story: [
      [1.8, "Tidak ada tangan. Keempat photodiode hampir tidak menerima pantulan.", { ...storyTopStart, node: "SIAP", out: "Halaman 1", at: 0 }],
      [2.2, "Tangan masuk dari kiri. R menerima lebih banyak daripada L, sehingga ratio LR negatif.", { x: [-5, -1.6], node: "AKTIF", at: 1 }],
      [1.8, "Tangan di tengah. L dan R sama, sehingga ratio LR nol.", { x: [-1.6, 0], at: 1 }],
      [2, "Tangan ke kanan. L lebih besar, sehingga ratio LR positif.", { x: [0, 1.8], at: 1 }],
      [1.6, "Tangan keluar. Tidak ada data selama 100 ms, sehingga swipe dianggap selesai.", { x: [1.8, 5], at: 2 }],
      [2.6, "Ratio akhir dikurangi ratio awal lebih dari 50: KANAN. Halaman berikutnya.", { node: "SIAP", out: "KANAN|Halaman 2", oc: "#d6efd6", at: 3 }],
      [3, "Swipe ke atas mengubah ratio UD: mula-mula U besar, lalu D besar.", { x: 0, y: [5, -5], node: "AKTIF", out: "Halaman 2", oc: "", at: 1 }],
      [2.2, "Selisih UD kurang dari −50: ATAS. Teks membesar.", { node: "SIAP", out: "ATAS|Teks 120 %", oc: "#d6efd6", at: 3 }],
      [2.2, "Tangan masuk, lalu kembali ke sisi yang sama.", { x: [-5, -.8], y: 0, node: "AKTIF", out: "Teks 120 %", oc: "", at: 1 }],
      [1.8, "Ratio awal dan akhir hampir sama.", { x: [-.8, -5], at: 2 }],
      [2.4, "Selisih kurang dari 50: TIDAK JELAS, halaman tetap.", { node: "SIAP", out: "TIDAK|JELAS", oc: "#fff1c9", at: 3 }]],
    flow: [...flowGesture.map((f, i) => i ? f : [f[0], f[1], f[2]]), ["Selesai", "100 ms tanpa data", "gesture.h|if (millis() - waktuG >= SELESAI)", () => s.g ? s.g[2] + " data" : null], ["Arah", "Selisih ratio akhir dan awal, minimal 50", "gesture.h|const char *arahGesture()", () => s.g ? "UD " + s.g[0] + ", LR " + s.g[1] : null], ["Kirim", "Nilai G dan event E", "|Serial.printf(\"G,", () => s.gesture || null]],
    states: { nodes: { SIAP: [120, 80, "MENUNGGU"], AKTIF: [400, 80, "ADA TANGAN"], TAHAN: [690, 80, "TAHAN"] }, edges: [["SIAP", "AKTIF", "pantulan cukup", -28], ["AKTIF", "SIAP", "100 ms kosong: arah", -28], ["AKTIF", "TAHAN", "sudah 1 detik", 0], ["TAHAN", "SIAP", "tangan pergi", -160]], now: () => null },
    tryit: [["Swipe kiri ke kanan, 5–10 cm di atas sensor", "KANAN, halaman bertambah", "Ratio LR berubah dari negatif ke positif"], ["Swipe bawah ke atas", "ATAS, teks membesar", "Ratio UD berubah dari positif ke negatif"], ["Masukkan tangan, lalu tarik kembali", "TIDAK JELAS, halaman tetap", "Selisih ratio kurang dari 50"], ["Tahan tangan 1 detik", "TAHAN", "Tangan tidak pergi selama 1 detik"], ["Putar modul 90 derajat", "Arah ikut berputar", "Arah ditentukan letak U, D, L, R"]],
    terms: [T.ges, T.rasio, ["FIFO", "first in, first out: antrean di dalam sensor yang menyimpan sampai 32 data."], ["Swipe", "gerakan tangan sekitar 0,2 detik melewati sensor."]] },

  proyek: { title: "5. Gabungan", file: "05_gabungan", data: [P_HAND, L_LINE, ["K", "waktu (ms), kunci terbuka (0/1)"], ["C", "waktu (ms), perintah yang dijalankan"], E_LINE],
    goal: "Menggabungkan gesture, hold, dan cahaya menjadi CT Viewer (computed tomography, gambar potongan tubuh). Jarak tangan memilih slice (irisan gambar) yang lebih atas atau lebih bawah, dan kunci mencegah gerakan biasa menjadi perintah.",
    marks: [[400, "terang di atas 400", "#a87800"], [200, "gelap di bawah 200", "#b51d1d"]],
    story: [
      [2, "Sistem terkunci. Tangan melakukan swipe ke kanan.", { ...storyTopStart, x: [-5, 5], out: "TERKUNCI", oc: "#f3e6c4", node: "KUNCI", at: 0 }],
      [2.2, "Swipe dikenali, tetapi diabaikan karena sistem terkunci.", { x: -5, out: "DIABAIKAN", at: 2 }],
      [1.6, "Tangan masuk ke atas sensor.", { x: [-5, 0], out: "TERKUNCI", at: 1 }],
      [2.6, "Tangan diam 1 detik. Gerakan ini jarang terjadi tanpa sengaja, sehingga cocok sebagai kunci.", { hold: [0, 100], at: 1 }],
      [1.8, "Kunci terbuka.", { out: "TERBUKA", oc: "#d6efd6", node: "BUKA", hold: 0, x: [0, 5], at: 2 }],
      [2.2, "Swipe kanan sekarang menjadi perintah BERIKUT.", { x: [-5, 5], at: 3 }],
      [1.8, "Gambar berganti.", { out: "Gambar 2", at: 6 }],
      [2.2, "Swipe ke atas menjadi PERBESAR.", { x: 0, y: [5, -5], out: "Gambar 2|diperbesar", at: 3 }],
      [2.4, "Kunci terbuka, lalu hold 1 detik: mode slice. Jarak saat ini menjadi acuan.", { scene: "hand", y: 0, x: -5, v: 90, hold: [0, 100], oc: "", out: "Gambar 2|mode slice", node: "SLICE", at: 4 }],
      [2.8, "Tangan naik. Setiap jarak bertambah 10 %, satu slice ke atas.", { v: [90, 45], hold: 0, out: "slice ke|atas", at: 4 }],
      [2.8, "Tangan turun. Setiap jarak berkurang 10 %, satu slice ke bawah.", { v: [45, 150], out: "slice ke|bawah", at: 4 }],
      [1.8, "Tangan pergi. Slice terakhir tetap tampil.", { v: [150, 8], out: "Gambar 5", node: "BUKA", at: 6 }],
      [2.8, "Ruang digelapkan. Sensor cahaya membuat layar ikut gelap.", { scene: "light", y: 0, x: -5, L: [800, 60], out: "Gambar 5", oc: "", dark: 1, at: 5 }],
      [2.6, "Lima belas detik tanpa perintah: sistem terkunci sendiri.", { scene: "top", out: "TERKUNCI", dark: 0, oc: "#f3e6c4", node: "KUNCI", at: 2 }]],
    flow: [...flowGesture, ["Kunci", "Perintah hanya dijalankan bila terbuka", "|if (!terbuka)", () => s.open === null ? null : s.open ? "TERBUKA" : "TERKUNCI"], ["Perintah", "Arah diterjemahkan menjadi perintah", "|void jalankan(const char *hasil)", () => s.cmd || null], ["Slice", "Naik atau turun selama hold, satu slice tiap 10 % jarak", "|void geserSlice()", () => s.cmd.startsWith("SLICE") || s.cmd === "MODE SLICE" ? s.cmd : null], ["Cahaya", "Dibaca saat tidak ada tangan", "|if (!gAktif && bacaWarna())", () => s.light === null ? null : Math.round(s.light)], ["Halaman", "Gambar, zoom, dan tema", "|Serial.printf(\"C,", () => s.image + " / 12"]],
    states: { h: 150, nodes: { KUNCI: [130, 75, "TERKUNCI"], BUKA: [430, 75, "TERBUKA"], SLICE: [710, 75, "MODE SLICE"] }, edges: [["KUNCI", "BUKA", "hold 1 detik", -30], ["BUKA", "KUNCI", "15 detik tanpa perintah", -30], ["BUKA", "SLICE", "hold 1 detik", -30], ["SLICE", "BUKA", "tangan pergi", -30]], now: () => s.open === null ? null : !s.open ? "KUNCI" : s.near && (s.cmd === "MODE SLICE" || s.cmd.startsWith("SLICE")) ? "SLICE" : "BUKA" },
    tryit: [["Swipe saat terkunci", "DIABAIKAN", "Perintah ditolak sampai kunci dibuka"], ["Tahan tangan 1 detik", "TERBUKA", "Gerakan sengaja yang mudah dibedakan"], ["Angkat tangan, tahan lagi 1 detik, lalu naikkan atau turunkan tangan", "Slice pindah ke atas atau ke bawah", "Pantulan dalam data gesture menunjukkan jarak, tanpa mengganti mode sensor"], ["Swipe kanan atau kiri", "Gambar berganti", "BERIKUT dan SEBELUM"], ["Swipe atas atau bawah", "Gambar membesar atau mengecil", "PERBESAR dan PERKECIL"], ["Diam 15 detik", "TERKUNCI", "Kunci otomatis melindungi bila pengguna lupa"], ["Redupkan ruang 2 detik", "Layar menjadi gelap", "Cahaya di bawah 200"]],
    terms: [T.ges, T.rasio, T.midas, ["Slice", "satu irisan dari kumpulan gambar CT. Gambar 1 paling atas."], ["Relatif", "yang dihitung adalah perubahan jarak sejak mode slice dimulai, sehingga gambar tidak melompat saat tangan datang."], ["Zoom", "memperbesar atau memperkecil gambar."]] },

  p01: { data: [P_HAND, U_LINE, E_LINE],
    goal: "Membantu tim bedah menjalankan checklist keselamatan tanpa menyentuh apa pun. Setiap item harus dicek dan setiap stage harus dikonfirmasi, sehingga tidak ada langkah yang terlewat.",
    story: [
      [2.2, "Stage Sign In dimulai. Item pertama di-highlight.", { ...storyTopStart, chart: "list", ck: 0, hl: 0, out: "Sign In|0 / 4", node: "ISI", at: 0 }],
      [2, "Swipe kanan: item yang di-highlight dicek.", { x: [-5, 5], at: 1 }],
      [1.6, "Highlight pindah ke item berikutnya yang belum dicek.", { x: -5, ck: 1, hl: 1, out: "Sign In|1 / 4", at: 2 }],
      [2, "Swipe kanan sekali lagi.", { x: [-5, 5], at: 1 }],
      [1.6, "Item kedua dicek.", { x: -5, ck: 3, hl: 2, out: "Sign In|2 / 4", at: 2 }],
      [2, "Ternyata salah. Swipe kiri membatalkan check terakhir (undo).", { x: [5, -5], at: 3 }],
      [1.8, "Item kedua kembali belum dicek.", { ck: 1, hl: 1, out: "Undo|1 / 4", at: 3 }],
      [2.6, "Hold 1 detik, padahal belum semua item dicek.", { x: 0, hold: [0, 100], at: 4 }],
      [2.6, "Konfirmasi ditolak, dan item yang belum dicek berkedip. Stage tidak dapat dilewati.", { x: [0, 5], hold: 0, deny: 1, out: "BELUM|LENGKAP", oc: "#f8d6d6", at: 4 }],
      [2, "Swipe ke bawah hanya memindahkan highlight, sehingga item dapat dibaca ulang.", { x: 0, y: [-5, 5], deny: 0, oc: "", out: "Sign In|1 / 4", hl: 2, at: 2 }],
      [2.4, "Semua item akhirnya dicek. Layar meminta konfirmasi.", { y: 0, x: -5, ck: 15, hl: 0, out: "Tahan untuk|konfirmasi", oc: "#f3e6c4", node: "SIAP", at: 2 }],
      [2.4, "Hold 1 detik: stage dikonfirmasi.", { x: 0, hold: [0, 100], at: 4 }],
      [2.6, "Stage berikutnya, Time Out, dimulai dengan item yang baru.", { x: [0, 5], hold: 0, ck: 0, hl: 0, st: 1, out: "Time Out|0 / 4", oc: "#d6efd6", node: "ISI", at: 5 }]],
    flow: [["Baca gesture", "Arah swipe, hold, atau tidak jelas", "gesture.h|const char *perbaruiGesture()", () => s.prox === null ? null : s.near ? "ada tangan" : "kosong"], ["Check", "Item yang di-highlight, satu kali saja", "|void checkItem()", () => s.u.CHECKED === undefined ? null : [0, 1, 2, 3].filter(i => s.u.CHECKED >> i & 1).length + " dari 4"], ["Highlight", "Pindah ke item yang belum dicek", "|item = (item + 1) % ITEMS", () => s.u.ITEM === undefined ? null : "item " + (s.u.ITEM + 1)], ["Undo", "Membatalkan check terakhir", "|void undo()"], ["Konfirmasi", "Hanya bila keempat item dicek", "|void konfirmasi()", holdPct], ["Stage berikutnya", "Sign In, Time Out, Sign Out, selesai", "|void mulaiStage(int baru)", () => s.u.STAGE === undefined ? null : s.u.STAGE === 3 ? "selesai" : STAGES[s.u.STAGE][0]]],
    states: { nodes: { ISI: [130, 90, "CHECK ITEM"], SIAP: [430, 90, "SIAP KONFIRMASI"], SELESAI: [730, 90, "SELESAI"] }, edges: [["ISI", "SIAP", "4 item dicek", -28], ["SIAP", "ISI", "undo", -28], ["SIAP", "SELESAI", "hold pada stage 3", 0], ["SIAP", "ISI", "hold: stage berikutnya", 130], ["SELESAI", "ISI", "pasien berikutnya", -170]], now: () => s.u.STAGE === undefined ? null : s.u.STAGE === 3 ? "SELESAI" : s.u.CHECKED === 15 ? "SIAP" : "ISI" },
    tryit: [["Swipe kanan", "Item dicek dan highlight pindah", "Satu gerakan untuk aksi yang paling sering"], ["Swipe kiri", "Check terakhir dibatalkan", "Kesalahan harus mudah diperbaiki"], ["Tahan 1 detik sebelum semua item dicek", "BELUM LENGKAP dan item yang belum dicek berkedip", "Sistem mencegah stage terlewat"], ["Check keempat item, lalu tahan 1 detik", "Stage berikutnya dimulai", "Konfirmasi memakai gerakan yang berbeda dari check"], ["Dekatkan tangan lalu tarik kembali", "Gesture tidak jelas, checklist tetap", "Bila ragu, jangan mengubah data"]],
    terms: [T.ges, ["Undo", "membatalkan aksi terakhir."], ["Konfirmasi", "persetujuan terpisah sebelum aksi yang tidak dapat dibatalkan."], ["Sign In, Time Out, Sign Out", "tiga stage pada Surgical Safety Checklist dari World Health Organization (WHO): sebelum anestesi, sebelum sayatan, dan sebelum pasien keluar dari ruang operasi. Item pada halaman ini diringkas untuk latihan."], T.midas] },

  p02: { data: [P_LINE, U_LINE],
    goal: "Membuat tombol panggil untuk pasien yang sulit menekan tombol. Satu jenis gerakan memberi tiga perintah, dan program membedakannya dari lama dan jumlah tekan.",
    marks: [[80, "aktif di atas 80", "#1b7a1b"], [50, "lepas di bawah 50", "#b51d1d"]],
    story: [
      [2, "Sistem siap. Tidak ada tangan.", { scene: "hand", v: 10, out: "SIAP", node: "SIAP", at: 0 }],
      [1.3, "Tangan mendekat sebentar.", { v: [10, 140], at: 1 }],
      [1.3, "Tangan pergi: satu short press.", { v: [140, 10], at: 1 }],
      [2.6, "Program menunggu 900 ms, karena tekan kedua akan mengubah artinya.", { hold: 0, out: "MENUNGGU", at: 2 }],
      [2.4, "Tidak ada tekan kedua: perawat dipanggil.", { out: "PERAWAT|DIPANGGIL", oc: "#f3e6c4", node: "PANGGIL", at: 3 }],
      [1, "Double press berurutan.", { v: [10, 140], at: 1 }], [1, "Double press berurutan.", { v: [140, 10] }], [1, "Double press berurutan.", { v: [10, 140], at: 2 }],
      [2.4, "Tekan kedua datang sebelum 900 ms: darurat.", { v: [140, 10], out: "DARURAT", oc: "#f8d6d6", node: "DARURAT", at: 3 }],
      [2.6, "Perawat menekan tombol di halaman. PC mengirim huruf A, dan pasien melihat bahwa panggilannya diterima.", { out: "PERAWAT|DATANG", oc: "#d6efd6", node: "DATANG", at: 4 }],
      [1.6, "Setelah selesai, pasien menahan tangan.", { v: [10, 150], at: 1 }],
      [2.4, "Tahan 1 detik mengembalikan sistem ke SIAP.", { hold: [0, 100], at: 1 }],
      [1.6, "Tangan pergi.", { v: [150, 10], hold: 0, out: "SIAP", oc: "", node: "SIAP", at: 0 }]],
    flow: [["Proximity", "Pantulan infrared, dihaluskan median", "dekat.h|void bacaDekat()", () => s.prox], ["Tekan", "0 tidak ada, 1 singkat, 2 lama", "dekat.h|int perbaruiDekat()", holdPct], ["Double press delay", "Menunggu tekan kedua 900 ms", "|bool habis = millis() - waktuTekan > JEDA_GANDA"], ["State", "SIAP, PANGGIL, DARURAT, DATANG", "|void ganti(int baru)", () => s.u.KEADAAN === undefined ? null : ["SIAP", "PANGGIL", "DARURAT", "DATANG"][s.u.KEADAAN]], ["Perawat", "Huruf A dari halaman", "|if (c == 'A' && keadaan != SIAP) ganti(DATANG)"]],
    states: { h: 270, nodes: { SIAP: [110, 130, "SIAP"], PANGGIL: [380, 50, "PANGGIL"], DARURAT: [380, 215, "DARURAT"], DATANG: [690, 130, "PERAWAT DATANG"] },
      edges: [["SIAP", "PANGGIL", "1 short press", 0], ["SIAP", "DARURAT", "2 short press", 0], ["PANGGIL", "DARURAT", "2 tekan", 0, .7], ["PANGGIL", "DATANG", "tombol perawat", 0], ["DARURAT", "DATANG", "tombol perawat", 0], ["DATANG", "SIAP", "tahan 1 s, dari semua state", 0, .26]], now: () => ["SIAP", "PANGGIL", "DARURAT", "DATANG"][s.u.KEADAAN] },
    tryit: [["Satu short press", "PERAWAT DIPANGGIL setelah jeda", "Program menunggu 900 ms untuk tekan kedua"], ["Double press", "DARURAT", "Tekan kedua datang sebelum 900 ms"], ["Tekan Perawat menuju kamar", "PERAWAT DATANG", "Balasan dari PC ke board"], ["Tahan 1 detik", "SIAP", "Batal berlaku dari semua state"]],
    terms: [T.prox, ["State", "situasi program saat ini, yang menentukan arti input berikutnya."], ["Feedback", "tanda kepada pengguna bahwa perintahnya diterima."]] },

  p03: { data: [["P", "waktu (ms), nilai raw, nilai filtered, ada skor (0/1), diam (%)"], U_LINE, E_LINE],
    goal: "Mengubah jarak tangan menjadi skor nyeri 0 sampai 10 untuk pasien yang sulit berbicara. Skor tidak boleh berubah saat tangan gemetar, dan tidak boleh tersimpan tanpa sengaja.",
    marks: [[25, "0", "#556270"], [51, "5", "#556270"], [158, "10", "#556270"]],
    story: [
      [2, "Tidak ada tangan. Nilai di bawah 25, sehingga belum ada skor.", { scene: "hand", v: 10, out: "---", big: 1, barText: "diam", node: "KOSONG", at: 0 }],
      [2.6, "Tangan turun perlahan. Jarak dibagi menjadi 11 langkah yang sama besar, walaupun pantulan naik makin cepat.", { v: [10, 84], out: "naik…", node: "UBAH", at: 2 }],
      [2.2, "Nilai 84 menjadi skor 7.", { v: [84, 82], out: "7", at: 2 }],
      [2.4, "Tangan sedikit gemetar. Skor tidak berganti selama nilainya masih dekat dengan tengah skor 7.", { v: [82, 89], hold: [0, 60], at: 3 }],
      [2, "Tangan diam 1,5 detik: skor 7 disimpan.", { v: [89, 84], hold: [60, 100], at: 4 }],
      [2.4, "Sebelum menilai lagi, tangan harus diangkat, agar satu penilaian tidak tersimpan dua kali.", { out: "7|tersimpan", big: 0, oc: "#d6efd6", hold: 0, node: "ANGKAT", at: 5 }],
      [1.8, "Tangan diangkat. Siap menilai lagi.", { v: [84, 10], out: "---", oc: "", big: 1, node: "KOSONG", at: 0 }]],
    flow: [["Proximity", "Pantulan infrared", "apds.h|int proximity()", () => s.raw], ["Median", "Lonjakan dibuang", "dekat.h|int median3", () => s.prox], ["Jarak menjadi skor", "Jarak ≈ 1 / √nilai, dibagi 11 langkah sama besar", "skala.h|float posisiTangan()", () => s.u.SKOR === undefined ? null : s.u.SKOR < 0 ? "---" : s.u.SKOR], ["Toleransi", "Skor berganti bila bergeser lebih dari 0,8 langkah dari tengahnya", "skala.h|abs(posisi - skor - 0.5) > TOLERANSI"], ["Diam 1,5 s", "Skor yang sama selama 1,5 detik", "skala.h|if (lama < DIAM) return -1;", holdPct], ["Angkat", "Tangan diangkat sebelum menilai lagi", "skala.h|perluAngkat = true", () => s.saved === undefined ? null : "tersimpan " + s.saved]],
    states: { nodes: { KOSONG: [120, 80, "TANPA TANGAN"], UBAH: [400, 80, "MENILAI"], ANGKAT: [690, 80, "TERSIMPAN"] }, edges: [["KOSONG", "UBAH", "nilai ≥ 25", -28], ["UBAH", "KOSONG", "tangan pergi: batal", -28], ["UBAH", "ANGKAT", "diam 1,5 detik", 0], ["ANGKAT", "KOSONG", "tangan diangkat", -160]], now: () => s.u.SKOR === undefined ? null : s.u.SKOR < 0 ? "KOSONG" : s.lift ? "ANGKAT" : "UBAH" },
    tryit: [["Turunkan tangan perlahan", "Skor naik dari 0 ke 10", "Makin dekat, pantulan makin besar"], ["Diamkan tangan 1,5 detik", "Skor tersimpan", "Diam berarti pengguna sudah yakin"], ["Biarkan tangan setelah tersimpan", "Skor tidak tersimpan lagi", "Tangan harus diangkat dahulu"], ["Tarik tangan sebelum 1,5 detik", "Tidak ada yang tersimpan", "Pengguna dapat membatalkan"], ["Rekam posisi jauh, lalu posisi dekat yang lebih lebar", "Setiap skor memerlukan gerakan lebih besar", "Skala mengikuti jangkauan tangan pengguna"]],
    terms: [T.prox, ["Kuadrat jarak", "pantulan melemah dengan kuadrat jarak: dua kali lebih jauh, pantulan tinggal seperempat. Karena itu program menghitung akar sebelum membagi skor."], ["Dwell", "diam pada pilihan selama waktu tertentu sebagai tanda setuju."], ["NRS", "Numeric Rating Scale, skala nyeri 0 sampai 10 yang diucapkan pasien."]] },

  p04: { data: [["P", "waktu (ms), nilai raw, nilai filtered, ada tangan (0/1), selesai (%)"], U_LINE],
    goal: "Memandu kebersihan tangan dalam enam langkah selama 24 detik, dan mengenali bila tangan pergi sebelum waktunya habis.",
    marks: [[80, "ada tangan", "#1b7a1b"], [50, "tidak ada", "#b51d1d"]],
    story: [
      [2, "Sistem menunggu tangan.", { scene: "hand", v: 10, out: "DEKATKAN|TANGAN", barText: "selesai", node: "SIAP", at: 0 }],
      [1.8, "Tangan datang: langkah 1 dimulai.", { v: [10, 150], out: "Langkah 1", node: "GOSOK", at: 1 }],
      [2.6, "Waktu bertambah selama ada tangan. Setiap 4 detik langkah berganti.", { v: [150, 130], hold: [0, 30], out: "Langkah 2", at: 2 }],
      [1.8, "Tangan pergi sebentar. Waktu berhenti, tetapi belum diulang.", { v: [130, 20], at: 3 }],
      [2, "Tangan kembali sebelum 2 detik: waktu dilanjutkan.", { v: [20, 150], at: 3 }],
      [2, "Tangan pergi lebih dari 2 detik.", { v: [150, 10], at: 3 }],
      [2.4, "Terhenti. Hitungan diulang dari awal saat tangan datang lagi.", { hold: 0, out: "TERLALU|CEPAT", oc: "#fff1c9", node: "HENTI", at: 4 }],
      [1.8, "Tangan datang lagi: mulai dari langkah 1.", { v: [10, 150], out: "Langkah 1", oc: "", node: "GOSOK", at: 1 }],
      [3.4, "Keenam langkah dijalani sampai 24 detik.", { v: [150, 140], hold: [0, 100], out: "Langkah 6", at: 2 }],
      [2.4, "Selesai. Sistem siap lagi setelah tangan pergi 2 detik.", { v: [140, 10], out: "SELESAI ✓", oc: "#d6efd6", node: "SELESAI", at: 5 }]],
    flow: [["Ada tangan", "Proximity, median, hysteresis", "dekat.h|int perbaruiDekat()", () => s.prox === null ? null : s.near ? "ada" : "kosong"], ["Mulai", "Tangan datang saat siap", "|void mulaiGosok()"], ["Hitung waktu", "Hanya bila ada tangan", "|if (dekat) sudah += selisih", () => s.prox === null ? null : s.progress + " %"], ["Toleransi", "Tangan boleh hilang 2 detik", "|bool hilang = millis() - waktuAda > TOLERANSI"], ["Langkah", "Satu langkah 4 detik", "|int baru = min(6", () => s.u.LANGKAH], ["State", "SIAP, GOSOK, SELESAI, TERHENTI", "|if (sudah >= TOTAL) ganti(SELESAI)", () => ["SIAP", "GOSOK", "SELESAI", "TERHENTI"][s.u.KEADAAN]]],
    states: { h: 250, nodes: { SIAP: [110, 70, "SIAP"], GOSOK: [420, 70, "GOSOK"], SELESAI: [720, 70, "SELESAI"], HENTI: [420, 205, "TERHENTI"] }, edges: [["SIAP", "GOSOK", "ada tangan", 0], ["GOSOK", "SELESAI", "24 detik", 0], ["GOSOK", "HENTI", "hilang > 2 detik", -50], ["HENTI", "GOSOK", "ada tangan: ulang", -50], ["SELESAI", "SIAP", "tangan pergi 2 detik", 66]], now: () => ["SIAP", "GOSOK", "SELESAI", "HENTI"][s.u.KEADAAN] },
    tryit: [["Gosok tangan di atas sensor", "Hitungan turun dari 24 dan langkah berganti", "Waktu berjalan selama ada tangan"], ["Angkat tangan 1 detik, lalu kembali", "Hitungan berhenti sebentar, lalu dilanjutkan", "Masih dalam toleransi 2 detik"], ["Angkat tangan 3 detik", "TERLALU CEPAT, ULANGI", "Tangan hilang lebih dari 2 detik"], ["Selesaikan 24 detik", "SELESAI ✓", "Keenam langkah lengkap"]],
    terms: [T.prox, ["Toleransi", "penyimpangan kecil yang masih diterima, agar gerakan alami tidak dianggap salah."]] },

  p05: { data: [L_LINE, U_LINE, I_LINE],
    goal: "Memilih brightness layar dan jenis alarm dari cahaya ruang, tanpa perintah pengguna (interaksi implisit). Program juga harus tetap aman saat sensor rusak.",
    marks: [[400, "siang di atas 400", "#a87800"], [200, "malam di bawah 200", "#b51d1d"]], bright: true,
    story: [
      [2.6, "Siang: ruang terang, sehingga layar terang. Alarm memakai bunyi.", { scene: "light", L: 1000, out: "HR 72", node: "SIANG", at: 0 }],
      [3.4, "Ruang meredup. Brightness turun mengikuti perbandingan (logaritma) cahaya, seperti kepekaan mata.", { L: [1000, 30], at: 2 }],
      [2.4, "Di bawah 200 selama 1 detik: mode malam.", { dark: 1, node: "MALAM", at: 3 }],
      [2.6, "Alarm malam berupa flash layar, bukan bunyi.", { out: "ALARM", oc: "#e02020", at: 4 }],
      [2.6, "Brightness tidak pernah di bawah 20 %, agar layar tetap terbaca.", { out: "HR 72", oc: "", at: 2 }],
      [2.2, "Kabel sensor lepas. Tidak ada data selama 1 detik.", { cut: 1, at: 5 }],
      [2.8, "Layar menjadi terang penuh dan alarm kembali berbunyi: state aman (fail-safe).", { out: "HR 72|sensor hilang", oc: "#ffffff", dark: 0, node: "AMAN", at: 5 }],
      [2.6, "Program mencoba menyalakan sensor setiap 0,5 detik. Setelah kabel terpasang, layar mengikuti cahaya lagi.", { cut: 0, L: [30, 1000], out: "HR 72", oc: "", node: "SIANG", at: 1 }]],
    flow: [["Clear", "Cahaya ruang setiap 103 ms", "apds.h|bool bacaWarna()", () => s.trace.length ? s.trace[s.trace.length - 1][1] : null], ["Filter", "30 % nilai baru, 70 % lama", "cahaya.h|cahaya += 0.3", () => s.light === null ? null : Math.round(s.light)], ["Brightness", "Logaritma cahaya, 20–100 %", "|int hitungKecerahan()", () => s.u.KECERAHAN === undefined ? null : s.u.KECERAHAN + " %"], ["Mode malam", "Hysteresis 200 dan 400, 1 detik", "|void kirimMalam()", () => s.u.MALAM === undefined ? null : s.u.MALAM ? "malam" : "siang"], ["Halaman", "Alarm bunyi atau flash", "|void kirimKeadaan()"], ["Aman", "Tanpa data 1 detik: layar penuh", "|void aman()", () => s.modules.ALAMAT === false ? "sensor hilang" : null]],
    states: { h: 230, nodes: { SIANG: [160, 70, "SIANG: bunyi"], MALAM: [640, 70, "MALAM: flash"], AMAN: [400, 190, "AMAN: layar penuh"] }, edges: [["SIANG", "MALAM", "di bawah 200 selama 1 detik", -26], ["MALAM", "SIANG", "di atas 400 selama 1 detik", -26], ["MALAM", "AMAN", "tanpa data 1 detik (juga dari SIANG)", 0], ["AMAN", "SIANG", "data kembali", 0]], now: () => s.modules.ALAMAT === false ? "AMAN" : s.u.MALAM === undefined ? null : s.u.MALAM ? "MALAM" : "SIANG" },
    tryit: [["Redupkan ruang perlahan", "Brightness layar turun sampai 20 %", "Layar mengikuti logaritma cahaya"], ["Matikan lampu 2 detik", "Mode alarm: Flash (malam)", "Cahaya di bawah 200 selama 1 detik"], ["Tekan Uji alarm pada kedua mode", "Bunyi pada siang, flash pada malam", "Saluran output dipilih dari konteks"], ["Lepas kabel SDA saat program berjalan", "Sensor TERPUTUS dan layar 100 %", "Gagal ke kondisi yang aman"]],
    terms: [T.clear, ["Logaritma", "ukuran perbandingan: cahaya 10 kali lebih terang selalu menaikkan brightness dengan jumlah yang sama."], ["Fail-safe", "bila ada bagian yang rusak, sistem pindah ke kondisi yang paling aman."], T.hr] },

  p06: { data: [W_LINE, E_LINE, U_LINE],
    goal: "Mencegah obat tertukar dengan membandingkan warna kemasan dan resep. Langkah yang salah ditolak sebelum obat diberikan.",
    story: [
      [2.4, "Kalibrasi dengan kertas putih.", { scene: "card", d: 2, col: "#ffffff", rgb: [33, 33, 34], out: "PUTIH OK", at: 0, node: "DEKATKAN" }],
      [1.6, "Resep pertama: obat A, merah.", { d: [2, 16], rgb: null, out: "Resep:|merah", at: 4 }],
      [2.2, "Kemasan merah didekatkan dan dibaca empat kali.", { col: "#c22020", box: 1, d: [16, 2], rgb: [54, 22, 24], node: "BACA", at: 2 }],
      [2.2, "Warna sama dengan resep: COCOK.", { out: "COCOK", oc: "#d6efd6", node: "COCOK", at: 4 }],
      [2, "Kemasan diangkat. Baru sekarang resep maju.", { d: [2, 16], rgb: null, out: "Resep:|biru", oc: "", node: "DEKATKAN", at: 5 }],
      [2.2, "Perawat keliru mengambil kemasan kuning.", { col: "#e0b000", d: [16, 2], rgb: [42, 38, 20], node: "BACA", at: 2 }],
      [2.6, "Warna berbeda dengan resep: SALAH OBAT. Resep tetap biru.", { out: "SALAH|OBAT", oc: "#f8d6d6", node: "SALAH", at: 4 }],
      [1.8, "Kemasan diangkat.", { d: [2, 16], rgb: null, out: "Resep:|biru", oc: "", node: "DEKATKAN", at: 5 }]],
    flow: [["Kalibrasi", "Pembagi dari kertas putih", "warna.h|bool kalibrasiPutih()", () => s.rgb ? (s.calibrated ? "sudah" : "belum") : null], ["Ada kemasan", "Proximity di atas 60", "kartu.h|kartu = proximity() > KARTU_ADA", () => s.rgb ? (s.card ? "ada" : "kosong") : null], ["Warna", "Sample terdekat, atau ditolak", "warna.h|int warnaTerdekat()", () => !s.calibrated || !s.card ? null : s.guess < 0 ? "ditolak" : KARTU[s.guess][0]], ["4 kali sama", "Satu keputusan per kemasan", "kartu.h|if (jumlahSama < 4 || sudahPilih)"], ["Banding resep", "Cocok atau salah obat", "|if (hasil == RESEP[urutan])", () => s.check || null], ["Angkat", "Resep maju setelah diangkat", "|if (cocok && !kartu)", () => s.u.URUTAN === undefined ? null : Math.min(3, s.u.URUTAN + 1) + " / 3"]],
    states: { h: 260, nodes: { DEKATKAN: [130, 110, "DEKATKAN OBAT"], BACA: [400, 110, "MEMBACA"], COCOK: [690, 110, "COCOK"], SALAH: [400, 220, "SALAH / DITOLAK"] }, edges: [["DEKATKAN", "BACA", "ada kemasan", 0], ["BACA", "COCOK", "sama dengan resep", 0], ["BACA", "SALAH", "berbeda", 0], ["COCOK", "DEKATKAN", "diangkat: resep berikutnya", 130], ["SALAH", "DEKATKAN", "diangkat: resep tetap", 0]], now: () => !s.rgb || !s.calibrated ? null : s.check === "COCOK" ? "COCOK" : !s.card ? "DEKATKAN" : s.check ? "SALAH" : "BACA" },
    tryit: [["Kalibrasi putih", "DEKATKAN OBAT", "Tanpa kalibrasi warna tidak dapat dibandingkan"], ["Dekatkan kemasan merah", "COCOK, ANGKAT OBAT", "Resep pertama merah"], ["Dekatkan kemasan kuning untuk resep biru", "SALAH OBAT", "Resep tidak maju"], ["Dekatkan warna di luar contoh", "TIDAK DIKENAL", "Color distance lebih dari 12"]],
    terms: [T.rgb, ["Pencegahan error", "sistem menolak langkah yang salah sebelum berakibat, bukan hanya memberi tahu sesudahnya."], ["Color distance", "jarak lurus antara dua titik (R, G, B). Makin kecil, makin mirip."]] },

  p07: { data: [P_HAND, E_LINE, U_LINE],
    goal: "Membantu pasien yang tidak dapat berbicara menyampaikan kebutuhannya. Empat arah swipe memindahkan highlight pada papan 3 × 3, dan satu gerakan lain (tahan) berarti pilih.",
    story: [
      [2, "Highlight mulai dari tengah papan, agar semua kotak dekat.", { ...storyTopStart, chart: "grid3", pos: 4, node: "SIAP", out: "Ya", at: 0 }],
      [2, "Swipe ke kanan: highlight pindah satu kotak.", { node: "PINDAH", x: [-5, 5], at: 1 }],
      [1.4, "Highlight pindah ke kanan.", { pos: 5, node: "SIAP", x: -5, out: "Tidak", at: 3 }],
      [2, "Swipe ke bawah.", { x: 0, y: [-5, 5], node: "PINDAH", at: 1 }],
      [1.4, "Highlight pindah ke bawah. Di tepi papan highlight tidak berputar ke sisi lain.", { pos: 8, node: "SIAP", y: 0, x: -5, out: "Terima|kasih", at: 3 }],
      [1.4, "Tangan masuk ke atas sensor.", { x: [-5, 0], node: "PINDAH", at: 0 }],
      [2.4, "Hold 1 detik.", { hold: [0, 100], at: 2 }],
      [2.6, "Browser mengucapkan kalimat.", { say: 1, node: "UCAP", x: [0, 5], hold: 0, oc: "#d6efd6", at: 4 }],
      [2.2, "Swipe yang tidak jelas tidak memindahkan highlight.", { say: 0, node: "PINDAH", oc: "", x: [-5, -.8], at: 1 }],
      [1.4, "Tangan kembali ke sisi yang sama: TIDAK JELAS.", { x: [-.8, -5], node: "SIAP", at: 1 }]],
    flow: [flowGesture[0], ["Arah", "Selisih ratio awal dan akhir", "gesture.h|const char *arahGesture()", () => s.u.POSISI === undefined ? null : "posisi " + (s.u.POSISI + 1)], ["Hold", "1 detik tanpa pergi", "gesture.h|if (!gDitahan && millis() - waktuMulai >= TAHAN)", holdPct], ["Pindah", "Baris dan kolom, berhenti di tepi", "|void geser(const char *hasil)", () => s.u.POSISI === undefined ? null : PHRASES[s.u.POSISI]], ["Ucapkan", "Browser membaca kalimat", "|kirimNilai(\"UCAP\", posisi)", () => s.spoken === undefined ? null : PHRASES[s.spoken]]],
    states: { nodes: { SIAP: [130, 80, "MENUNGGU"], PINDAH: [420, 80, "ADA TANGAN"], UCAP: [700, 80, "UCAPKAN"] }, edges: [["SIAP", "PINDAH", "tangan datang", -28], ["PINDAH", "SIAP", "swipe: highlight pindah", -28], ["PINDAH", "UCAP", "hold 1 detik", 0], ["UCAP", "SIAP", "tangan pergi", -160]], now: () => s.prox === null ? null : !s.near ? "SIAP" : s.spokenAt && now() - s.spokenAt < 1.5 ? "UCAP" : "PINDAH" },
    tryit: [["Swipe ke empat arah", "Highlight pindah satu kotak", "Arah diubah menjadi baris dan kolom"], ["Swipe terus ke kanan", "Highlight berhenti di tepi", "Pengguna selalu tahu posisinya"], ["Tahan tangan 1 detik", "Kalimat diucapkan", "Memilih dan memindahkan memakai gerakan berbeda"], ["Hitung swipe untuk \"Saya lapar\"", "Dua swipe dari tengah", "Jumlah langkah menentukan kecepatan"]],
    terms: [T.ges, ["Text-to-speech", "mengubah teks menjadi suara, dilakukan oleh browser."], ["AAC", "augmentative and alternative communication, alat bantu komunikasi bagi orang yang sulit berbicara."]] },

  p08: { data: [P_LINE, U_LINE],
    goal: "Pengguna yang hanya mempunyai satu gerakan terkontrol dapat mengetik. Highlight berpindah sendiri, dan satu gerakan mendekat berarti pilih (scanning).",
    marks: [[80, "pilih di atas 80", "#1b7a1b"], [50, "lepas di bawah 50", "#b51d1d"]],
    story: [
      [1, "Highlight menyapu baris, satu baris per detik.", { scene: "hand", chart: "keys", v: 10, row: 0, col: -1, out: "pilih baris", typed: "", node: "BARIS", at: 1 }], [1, "Highlight menyapu baris, satu baris per detik.", { row: 1 }], [1, "Highlight sampai di baris yang dicari.", { row: 2 }],
      [1.2, "Tangan mendekat: baris dipilih.", { v: [10, 140], at: 0 }],
      [1, "Sekarang highlight menyapu huruf pada baris itu.", { v: [140, 10], col: 0, out: "pilih huruf", node: "HURUF", at: 3 }], [1, "Sekarang highlight menyapu huruf pada baris itu.", { col: 1 }], [1, "Highlight sampai di huruf yang dicari.", { col: 2 }],
      [1.2, "Tangan mendekat lagi: huruf O diketik.", { v: [10, 140], at: 0 }],
      [2, "Highlight kembali ke baris pertama.", { v: [140, 10], typed: "O", row: 0, col: -1, out: "O|pilih baris", node: "BARIS", at: 4 }],
      [2.6, "Pilihan dijalankan saat tangan datang, bukan saat pergi, sehingga lama tangan tidak berpengaruh.", { at: 2 }],
      [2.6, "Bila salah baris, tunggu dua putaran. Highlight kembali ke pemilihan baris.", { at: 5 }]],
    flow: [["Tangan datang", "Nilai melewati 80", "dekat.h|if (!dekat && halus > BATAS_ON)", () => s.prox === null ? null : s.near ? "ada" : "kosong"], ["Pindai", "Highlight berpindah setiap 1 detik", "|void pindai()", () => s.u.BARIS === undefined ? null : "baris " + (s.u.BARIS + 1)], ["Pilih", "Pada saat tangan datang", "|if (dekat && !tadi) pilih()"], ["Kolom", "Huruf pada baris terpilih", "|kolom = (kolom + 1) % KOLOM", () => s.u.KOLOM === undefined ? null : s.u.KOLOM < 0 ? "memilih baris" : "huruf " + (s.u.KOLOM + 1)], ["Ketik", "Nomor kotak dikirim ke halaman", "|kirimNilai(\"KETIK\"", () => s.key8 || null], ["Batal", "Dua putaran tanpa pilihan", "|if (langkah == KOLOM * PUTARAN)"]],
    states: { h: 150, nodes: { BARIS: [180, 80, "MEMILIH BARIS"], HURUF: [620, 80, "MEMILIH HURUF"] }, edges: [["BARIS", "HURUF", "tangan mendekat", -30], ["HURUF", "BARIS", "tangan mendekat: ketik, atau dua putaran: batal", -30]], now: () => s.u.KOLOM === undefined ? null : s.u.KOLOM < 0 ? "BARIS" : "HURUF" },
    tryit: [["Dekatkan tangan saat baris ter-highlight", "Highlight mulai menyapu huruf", "Pilihan pertama menentukan baris"], ["Dekatkan tangan lagi", "Huruf diketik", "Pilihan kedua menentukan huruf"], ["Pilih baris yang salah, lalu tunggu", "Highlight kembali ke baris", "Dua putaran tanpa pilihan berarti batal"], ["Ketik AIR, lalu baca words per minute (WPM)", "Sekitar 2 words per minute (WPM)", "Waktu tunggu highlight membatasi kecepatan"]],
    terms: [["Scanning", "pilihan di-highlight bergantian, dan pengguna hanya memberi satu sinyal."], T.prox, ["Words per minute (WPM)", "jumlah huruf dibagi 5, dibagi lama mengetik dalam menit."]] },

  p09: { data: [P_LINE, U_LINE],
    goal: "Latihan rehabilitasi tangan. Pasien menaikkan dan menurunkan tangan (lima target), lalu swipe ke kanan dan kiri (empat target), lalu mendapat feedback benar, waktu, dan jumlah.",
    story: [
      [1.4, "Tahan tangan 1 detik untuk mulai.", { scene: "hand", v: [10, 150], out: "TAHAN", node: "SIAP", at: 0 }],
      [2, "Latihan dimulai.", { v: [150, 146], hold: [0, 100], at: 0 }],
      [2.2, "Target 1: band hijau menunjukkan tinggi 50 ± 12. Naikkan atau turunkan tangan ke dalam band.", { hold: 0, barText: "bertahan", v: [146, 34], band: [47, 72], out: "Tinggi 1/5", node: "JARAK", at: 1 }],
      [1.6, "Tangan masuk ke band.", { v: [34, 57], at: 1 }],
      [2.4, "Tangan bertahan di dalam band 1 detik: TEPAT. Waktunya dicatat.", { v: [57, 58], hold: [0, 100], at: 2 }],
      [2.6, "Target 2: lebih tinggi. Bila 8 detik tidak tercapai, dicatat LUPUT dan latihan dilanjutkan.", { hold: 0, v: [58, 34], band: [29, 41], out: "Tinggi 2/5", at: 3 }],
      [2.2, "Setelah lima target tinggi, latihan kanan dan kiri. Sensor pindah ke mode gesture.", { scene: "top", band: null, x: -5, y: 0, out: "KANAN →", node: "ARAH", at: 4 }],
      [2.2, "Pasien melakukan swipe ke kanan.", { x: [-5, 5], at: 4 }],
      [1.8, "Arah benar: target berikutnya.", { x: -5, out: "KIRI ←", at: 4 }],
      [2.2, "Pasien melakukan swipe ke kiri.", { x: [5, -5], at: 4 }],
      [2.4, "Setelah empat arah: ringkasan.", { out: "8 dari 9", oc: "#d6efd6", node: "TAMAT", at: 5 }]],
    flow: [["Mulai", "Hold 1 detik", "|if (perbaruiDekat() != 2) return", holdPct], ["Di dalam band", "Tinggi target ± 12", "|abs(tinggi - TARGET[nomor])", () => s.u.TARGET > 0 && s.prox !== null ? s.prox + " / " + s.u.TARGET : s.prox], ["Bertahan 1 s", "Keluar band: hitung dari nol", "|if (!tepat) waktuMasuk = millis()"], ["Timeout 8 s", "Lewat waktu dicatat luput", "|bool habis = millis() - waktuTugas > HABIS"], ["Arah", "Swipe dibandingkan dengan target", "|void latihanArah()", () => s.u.ARAH >= 0 ? DIRECTIONS[s.u.ARAH] : null], ["Ringkasan", "Benar dari 9 dan median waktu", "|void hasilTugas(bool benar)", () => s.u.BENAR === undefined ? null : s.u.BENAR + " benar"]],
    states: { nodes: { SIAP: [100, 80, "SIAP"], JARAK: [320, 80, "TINGGI"], ARAH: [530, 80, "KANAN KIRI"], TAMAT: [730, 80, "SELESAI"] }, edges: [["SIAP", "JARAK", "tahan 1 s", 0], ["JARAK", "ARAH", "5 target", 0], ["ARAH", "TAMAT", "4 arah", 0], ["TAMAT", "JARAK", "tahan 1 detik: ulangi", -100]], now: () => ["SIAP", "JARAK", "ARAH", "TAMAT"][s.u.KEADAAN] },
    tryit: [["Tahan tangan 1 detik", "Target tinggi pertama", "Latihan dimulai dengan sengaja"], ["Jaga titik biru di dalam band hijau", "TEPAT setelah 1 detik", "Tinggi berada pada target ± 12"], ["Diamkan tangan di luar band 8 detik", "LUPUT, lalu target berikutnya", "Pasien tidak tertahan pada satu target"], ["Swipe ke arah yang diminta", "TEPAT", "Arah sama dengan target"]],
    terms: [T.prox, T.ges, ["Feedback", "keterangan tentang hasil gerakan, yang membantu pasien memperbaiki gerakan berikutnya."]] },

  p10: { data: [["P", "waktu (ms), nilai raw, nilai filtered, skor atau ada tangan, tahan (%)"], W_LINE, L_LINE, E_LINE, U_LINE],
    goal: "Panel di samping tempat tidur yang memakai keempat fungsi sensor: kartu warna untuk masuk, swipe untuk memilih alat, jarak untuk mengatur nilai, dan cahaya untuk mode malam.",
    story: [
      [2.2, "Kalibrasi dengan kertas putih, lalu kertas diangkat.", { scene: "card", d: [2, 16], col: "#ffffff", rgb: null, out: "DEKATKAN|KARTU", node: "MASUK", at: 0 }],
      [2.2, "Kartu hijau didekatkan: masuk sebagai pasien.", { col: "#1b7a1b", d: [16, 2], rgb: [25, 45, 30], out: "Pasien", oc: "#d6efd6", at: 0 }],
      [2, "Program menunggu kartu diangkat, agar kartu tidak dibaca sebagai swipe.", { d: [2, 16], rgb: null, out: "PILIH ALAT", oc: "", node: "PILIH", at: 1 }],
      [2, "Swipe ke kanan: alat berikutnya, yaitu tirai.", { scene: "top", x: [-5, 5], y: 0, out: "Tirai", at: 2 }],
      [1.4, "Tangan masuk ke atas sensor.", { x: [-5, 0], at: 2 }],
      [2.2, "Hold 1 detik: mengatur tirai.", { hold: [0, 100], at: 2 }],
      [1.6, "Tangan dari TAHAN harus diangkat dahulu.", { scene: "hand", hold: 0, v: [120, 10], out: "Tirai: 5", node: "ATUR", at: 3 }],
      [2, "Jarak tangan menentukan nilai 0 sampai 10.", { v: [10, 68], out: "Tirai: 6", at: 3 }],
      [2.4, "Tangan diam 1,5 detik: nilai 6 disimpan.", { v: [68, 67], hold: [0, 100], barText: "diam", at: 4 }],
      [2, "Tangan diangkat: kembali memilih alat.", { v: [67, 10], hold: 0, oc: "#d6efd6", node: "PILIH", at: 1 }],
      [2.4, "Swipe ke bawah, atau diam 30 detik: keluar.", { scene: "top", x: 0, y: [-5, 5], out: "DEKATKAN|KARTU", oc: "", node: "MASUK", at: 5 }]],
    flow: [["Masuk", "Merah perawat, hijau pasien", "|void masuk(int hasil)", () => s.u.PERAN === undefined ? null : ROLES[s.u.PERAN]], ["Ganti mode", "Sensor diatur ulang untuk tiap state", "|void ganti(int baru)", () => ["MASUK", "PILIH", "ATUR"][s.u.KEADAAN]], ["Pilih alat", "Swipe kanan atau kiri", "|void pilih(const char *hasil)", () => s.u.ALAT === undefined ? null : DEVICES[s.u.ALAT]], ["Atur nilai", "Jarak menjadi 0 sampai 10", "skala.h|int perbaruiSkala()", () => s.u.KEADAAN === 2 && s.near10 >= 0 ? s.near10 : null], ["Simpan", "Diam 1,5 detik, lalu angkat", "|void atur()", () => s.u.ALAT === undefined ? null : s.u["NILAI" + s.u.ALAT]], ["Keluar", "Swipe bawah, atau 30 detik tanpa kegiatan", "|if (keadaan != MASUK && millis() - waktuGiat > HABIS)"]],
    states: { nodes: { MASUK: [120, 80, "MASUK"], PILIH: [420, 80, "PILIH ALAT"], ATUR: [710, 80, "ATUR"] }, edges: [["MASUK", "PILIH", "kartu, lalu diangkat", -28], ["PILIH", "MASUK", "swipe bawah atau 30 s", -28], ["PILIH", "ATUR", "tahan 1 detik", -28], ["ATUR", "PILIH", "nilai disimpan", -28], ["ATUR", "MASUK", "30 detik tanpa kegiatan", -160]], now: () => ["MASUK", "PILIH", "ATUR"][s.u.KEADAAN] },
    tryit: [["Kalibrasi putih, lalu dekatkan kartu merah dan angkat", "Pengguna: Perawat, tiga alat", "Perawat boleh mengatur tempat tidur"], ["Keluar, lalu masuk dengan kartu hijau", "Pengguna: Pasien, dua alat", "Hak pengguna dibedakan menurut role"], ["Swipe kanan atau kiri, lalu tahan 1 detik", "ATUR DENGAN JARAK", "Gesture memilih, tahan mengonfirmasi"], ["Dekatkan tangan, lalu diam 1,5 detik", "Nilai tersimpan", "Jarak cocok untuk nilai, gesture cocok untuk pilihan"], ["Matikan lampu ruang", "Panel menjadi gelap", "Cahaya di bawah 200 selama 1 detik"]],
    terms: [T.rgb, T.ges, T.prox, ["Mode", "state yang menentukan arti gerakan. Mode yang aktif selalu ditampilkan, agar pengguna tidak salah mengira."], ["Peran", "jenis pengguna yang menentukan apa yang boleh diatur."]] },

  p11: { data: [["P", "waktu (ms), nilai raw, tinggi (0 tinggi sampai 100 rendah), ada tangan (0/1), tahan (%)"], U_LINE],
    goal: "Membuat kontrol game dari tinggi tangan. Sel darah putih bergerak di dalam pembuluh darah, memakan bakteri, dan menghindari plak serta dinding pembuluh.",
    story: [
      [2.2, "Hold 1 detik untuk mulai.", { scene: "hand", v: [10, 150], chart: "game", out: "TAHAN", node: "SIAP", at: 0 }],
      [1.8, "Game dimulai.", { v: 150, hold: [0, 100], at: 0 }],
      [2.6, "Tangan naik: pantulan melemah, dan sel darah putih ikut naik.", { hold: 0, v: [150, 40], out: "naik", node: "MAIN", at: 2 }],
      [2.6, "Tangan turun: sel darah putih turun.", { v: [40, 110], out: "turun", at: 2 }],
      [2.4, "Sel menyentuh bakteri dan memakannya (fagositosis).", { v: [110, 62], out: "+1", oc: "#d6efd6", at: 4 }],
      [2.6, "Menyentuh plak atau dinding mengurangi satu nyawa. Selama 1,5 detik berikutnya sel kebal.", { v: [62, 135], out: "−1 nyawa", oc: "#f8d6d6", at: 4 }],
      [2.4, "Tangan pergi: game berhenti sementara, sehingga pengguna dapat beristirahat.", { v: [135, 8], out: "PAUSE", oc: "#fff1c9", at: 3 }],
      [2.2, "Tangan kembali: game dilanjutkan.", { v: [8, 56], out: "lanjut", oc: "", at: 3 }]],
    flow: [["Mulai", "Hold 1 detik", "|perbaruiDekat() == 2", holdPct], ["Jarak", "Akar dari pantulan, agar langkahnya sama besar", "skala.h|float posisiTangan()", () => s.raw], ["Tinggi", "Dihaluskan supaya tidak bergetar", "|tinggi += PELAN * (baru - tinggi)", () => s.state11 === 1 ? s.prox : null], ["Ada tangan", "Tanpa tangan, game pause", "|if (halus < pJauh - 6) return false;", () => s.state11 === 1 ? (s.near ? "ada" : "kosong") : null], ["Game", "Halaman menghitung tabrakan dan skor", "|Serial.printf(\"P,", () => s.game ? s.game.eaten + " bakteri" : null]],
    states: { nodes: { SIAP: [130, 80, "SIAP"], MAIN: [420, 80, "MAIN"], PAUSE: [710, 80, "PAUSE"] }, edges: [["SIAP", "MAIN", "hold 1 detik", -28], ["MAIN", "SIAP", "main lagi", -28], ["MAIN", "PAUSE", "tangan pergi", -28], ["PAUSE", "MAIN", "tangan kembali", -28]], now: () => s.u.STATE === undefined ? null : s.u.STATE === 0 ? "SIAP" : s.near ? "MAIN" : "PAUSE" },
    tryit: [["Tahan tangan 1 detik", "Game dimulai setelah 2 detik", "Waktu siap memberi kesempatan mengatur posisi tangan"], ["Naikkan dan turunkan tangan", "Sel darah putih ikut naik dan turun", "Kontrol langsung: posisi tangan sama dengan posisi sel"], ["Angkat tangan jauh dari sensor", "PAUSE", "Pengguna dapat beristirahat kapan saja"], ["Sentuh plak", "Nyawa berkurang, lalu sel kebal sebentar", "Satu kesalahan tidak dihitung berkali-kali"]],
    terms: [T.prox, ["Fagositosis", "proses sel darah putih menelan dan mencerna bakteri."], ["Plak", "endapan, misalnya kolesterol, yang menempel pada dinding pembuluh dan mempersempitnya."], ["Kontrol langsung (direct control)", "posisi tangan langsung menentukan posisi objek, tanpa tombol."], ["Smoothing", "menghaluskan data. Makin halus, makin lambat responnya."]] },
};
for (const [id, p] of Object.entries(PROJECTS)) Object.assign(EXPLAIN[id], { title: "Proyek " + +id.slice(1) + ": " + p.title, file: p.file, how: p.how, user: p.user, sensor: p.sensor, challenge: p.try });

"use strict";
// Builds every step page from explain.js: toolbar, panels that open inside the page, animated illustration, program flow, and states.
const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const PANELS = { kode: "Lihat kode", kabel: "Rangkaian", data: "Data serial" };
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
    const marks = (st.marks || []).filter(m => m[0] <= 255);
    return frame0("Proximity (0–255)") + (p.band ? R(CH.x, y(p.band[1]), CH.w, y(p.band[0]) - y(p.band[1]), "#d6efd6") + X(CH.x + 8, y((p.band[0] + p.band[1]) / 2), "target", 16, "#1b7a1b", "start") : "")
      + marks.map(([v, t, c]) => LINE(CH.x, y(v), CH.x + CH.w, y(v), c, 2, 'stroke-dasharray="8 6"') + X(CH.x + CH.w - 6, y(v) - 11, t, 16, c, "end", 'paint-order="stroke" stroke="#fff" stroke-width="5"')).join("")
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
CHART.game = (st, k, p) => { const Y = q => 30 + q * 2.5, pct = Math.max(0, Math.min(100, 100 * (3.194 - Math.sqrt(255 / Math.max(1, p.v))) / 2.117)), top = [], bot = []; for (let x = 20; x <= 440; x += 10) { const m = 50 + 14 * Math.sin(x / 70 + k * 6); top.push([x, Y(m - 38)]); bot.unshift([x, Y(m + 38)]); } return `<path d="M${[...top, ...bot].map(q => q.join(" ")).join("L")}Z" fill="#8f1d24" stroke="#c9545a" stroke-width="6"/>` + [[250, 30], [370, 66]].map(([x, q]) => `<ellipse cx="${x}" cy="${Y(q)}" rx="15" ry="10" fill="#63b867" stroke="#2f7d32" stroke-width="4"/>`).join("") + `<circle cx="120" cy="${Y(pct)}" r="20" fill="#f7f4ff" stroke="#8d7bbf" stroke-width="4"/><circle cx="114" cy="${Y(pct) - 3}" r="6" fill="#7a5fc0"/><circle cx="125" cy="${Y(pct) + 4}" r="6" fill="#7a5fc0"/>` + X(230, 18, "tinggi " + Math.round(pct), 17, MUTED); };
CHART.list = (st, k, p) => X(30, 24, STAGES[p.st][0], 20, INK, "start", 'font-weight="700"') + STAGES[p.st][2].map((t, i) => { const y = 46 + i * 66, on = p.ck >> i & 1, hl = p.hl === i, miss = p.deny && !on; return R(30, y, 400, 56, miss ? "#f8d6d6" : on ? "#d6efd6" : hl ? "#d9e8fa" : "#fff", 4, `stroke="${hl ? BLUE : "#cbd3db"}" stroke-width="${hl ? 4 : 2}"`) + R(44, y + 14, 28, 28, "#fff", 3, 'stroke="#6b7a88" stroke-width="2"') + (on ? X(58, y + 28, "✓", 26, "#1b7a1b", "middle", 'font-weight="700"') : "") + X(88, y + 28, t, 18, INK, "start"); }).join("");
CHART.usb = CHART.i2c = CHART.log;

// ------------------------------------------------------------------ story: values at time t
const START = { scene: "hand", chart: "", v: 10, x: -5, y: 0, d: 16, L: 800, hold: 0, m: 0, dir: 1, msg: "", out: "", oc: "", node: "", at: 0, pos: 4, row: 0, col: -1, typed: "", rgb: null, band: null, dark: 0, sh: 0, cut: 0, say: 0, led: 0, pu: 0, big: 0, box: 0, barText: "hold", ck: 0, hl: 0, st: 0, deny: 0, vx: 0, vy: 0 };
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
  const sec = $(id), old = [...sec.childNodes], usable = e.file;
  const panels = Object.keys(PANELS).filter(k => k !== "data");
  sec.classList.add("step");
  sec.innerHTML = `<div class="phead">${PROJECTS[id] ? '<button data-tab="daftar">← Proyek</button>' : ""}<h2>${esc(e.title)}</h2><button class="primary" data-install="${e.file}">Upload program</button>${panels.map(k => `<button data-panel="${k}" aria-expanded="false">${PANELS[k]}</button>`).join("")}</div>
    <p class="warn" data-warn hidden></p>
    <div class="goal card"><p><b>Yang dilakukan:</b> ${esc(e.goal)}</p>${e.how ? `<p><b>Cara memakai:</b> ${esc(e.how)}</p><p class="hint">Pengguna: ${esc(e.user)}. Fungsi sensor: ${esc(e.sensor)}.</p>` : ""}</div>
    <div class="body"><div class="dock"></div><div class="mainCol"><div class="output"></div><div class="serialHome" id="${id}Serial"></div><div class="explain card"><h2>Cara kerja</h2>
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
    const el = $(k + "Panel"), home = k === "kabel" && tab === "rangkaian" ? "kabelHome" : k === "data" && EXPLAIN[tab] && EXPLAIN[tab].data ? tab + "Serial" : null;
    const to = home ? $(home) : open.has(k) ? $(tab).querySelector(".dock") : $("panels");
    if (el.parentElement !== to || to !== $("panels")) to.append(el);
    el.classList.toggle("docked", to.classList.contains("dock"));
  }
  document.querySelectorAll(`#${tab} .phead [data-panel]`).forEach(b => b.setAttribute("aria-expanded", open.has(b.dataset.panel)));
  document.querySelector("main").classList.toggle("wide", open.size > 0 || tab === "rangkaian");
  $(tab).classList.toggle("split", open.size > 0);
  if (open.has("kode") && window.SOURCE && EXPLAIN[tab] && CODE.program !== EXPLAIN[tab].file) openCode(EXPLAIN[tab].file);
  if (open.has("kode") && window.SOURCE) { $("kodeLabel").hidden = tab !== "pasang"; marks(); }
}
function panel(k, on) {
  if (!OPEN[tab]) return;
  const want = on ?? !OPEN[tab].has(k);
  if (want) OPEN[tab].add(k); else OPEN[tab].delete(k);
  dock();
  if (want) $(k + "Panel").scrollIntoView({ block: "nearest", behavior: "smooth" });
}
const fileOf = (program, f) => f || program + ".ino";
async function jump(where) {                                 // "file|text": open the code here and select that line
  try { await need("arduino/source.js"); } catch (e) { return notice(INCOMPLETE); }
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
const DATA = { paused: null, key: "" };
const dataRows = () => { const want = $("dataCari").value.toLowerCase(), rows = DATA.paused || MON.rows; return want ? rows.filter(r => r[2].toLowerCase().includes(want)) : rows; };
const dataText = rows => rows.map(([t, k, x]) => ($("dataWaktu").checked ? t + "  " : "") + (k === ">" ? "kirim › " : k === "!" ? "— " : "") + x).join("\n");
function drawData() {
  const kinds = EXPLAIN[tab].data;
  if ($("dataTabel").dataset.k !== tab) {
    $("dataTabel").dataset.k = tab;
    $("dataTabel").tBodies[0].replaceChildren(...kinds.map(([k, t]) => { const r = document.createElement("tr"); for (const x of [k, t, ""]) r.append(Object.assign(document.createElement("td"), { textContent: x })); return r; }));
  }
  [...$("dataTabel").rows].slice(1).forEach((r, i) => { const t = s.last[kinds[i][0]] || "---"; if (r.cells[2].textContent !== t) r.cells[2].textContent = t; });
  $("dataKirim").disabled = $("dataTeks").disabled = mode !== "usb";
  while (MON.times.length && MON.times[0] < now() - 1) MON.times.shift();
  put("dataLaju", MON.times.length + " baris/s" + (DATA.paused ? ", pause" : ""));
  const last = MON.rows[MON.rows.length - 1], key = [tab, MON.lines, MON.rows.length, last && last[2], !!DATA.paused, $("dataCari").value, $("dataWaktu").checked].join("|");
  if (DATA.key === key) return;
  DATA.key = key;
  const log = $("dataLog"), bottom = log.scrollHeight - log.scrollTop - log.clientHeight < 30;
  log.textContent = dataText(dataRows().slice(-200)) || "Belum ada data. Tekan Hubungkan USB atau Demo/Simulasi.";
  if (bottom && !DATA.paused) log.scrollTop = log.scrollHeight;
}
$("dataJeda").onclick = () => { DATA.paused = DATA.paused ? null : MON.rows.slice(); $("dataJeda").textContent = DATA.paused ? "Resume" : "Pause"; DATA.key = ""; };
$("dataHapus").onclick = () => { MON.rows = []; MON.partial = ""; if (DATA.paused) $("dataJeda").click(); MON.dirty = true; DATA.key = ""; };
$("dataSave").onclick = () => download("serial.txt", [dataText(dataRows()) + "\n"], "text/plain");
$("dataForm").onsubmit = async e => { e.preventDefault(); const t = $("dataTeks").value; if (mode !== "usb" || !t) return; await send(t + "\n"); monAdd(t, ">"); $("dataTeks").value = ""; };

// ------------------------------------------------------------------ every 40 ms: illustration, live numbers, highlighted state
function stepFrame(fresh) {
  const e = EXPLAIN[tab];
  if (!e || document.hidden) return;
  if (e.data) drawData();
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

"use strict";
let frozen = null;                        // screenshots: the recording stops at this time
const now = () => frozen ?? performance.now() / 1000;
const put = (id, text) => { if ($(id).textContent !== String(text)) $(id).textContent = text; };
const TABS = { rangkaian: "Rangkaian", serial: "Serial monitor", scan: "0. I2C scanner", mulai: "Cek sensor", dekat: "1. Proximity", cahaya: "2. Cahaya", warna: "3. Warna", gesture: "4. Gesture", proyek: "5. Gabungan", daftar: "11 proyek aplikasi", pasang: "Upload program" };
const PROGRAM = { rangkaian: "000", mulai: "00", serial: "0000", scan: "000", dekat: "01", cahaya: "02", warna: "03", gesture: "04", proyek: "05", daftar: "p01", pasang: "00" };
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
    if (PROJECTS[tab] && PROJECTS[tab].pline) PROJECTS[tab].pline(n[1], n[3], s.near);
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
  if (e === "TEKAN SINGKAT") { s.lamp = !s.lamp; }
  else if (e === "TEKAN LAMA") { s.nurse = "DIPANGGIL"; }
  else if (e.startsWith("KARTU ")) { s.picked = KARTU.findIndex(k => k[0] === e.slice(6)); s.cardText = e; s.decided = true;  }
  else if (e === "TIDAK DIKENAL") { s.cardText = e; s.picked = -1; s.decided = true; }
  else if (e === "PUTIH OK" || e === "TERLALU GELAP" || e === "CONTOH DISIMPAN") s.cardText = e;
  else if (e === "TAHAN") s.gesture = e;
  else if (ARAH[e]) {
    s.gesture = e;
    if (e === "KANAN") s.page = Math.min(12, s.page + 1);
    if (e === "KIRI") s.page = Math.max(1, s.page - 1);
    if (e === "ATAS") s.text = Math.min(200, s.text + 20);
    if (e === "BAWAH") s.text = Math.max(60, s.text - 20);
  }
  else if (e === "ABAIKAN") { s.cmd = "DIABAIKAN"; note("Diabaikan karena terkunci"); }
}
function onCommand(c) {
  s.cmd = c; note(c);
  if (c === "MODE SLICE") s.slice = now();
  if (c === "SLICE ATAS") s.image = Math.max(1, s.image - 1);
  if (c === "SLICE BAWAH") s.image = Math.min(12, s.image + 1);
  if (c === "BERIKUT") s.image = Math.min(12, s.image + 1);
  if (c === "SEBELUM") s.image = Math.max(1, s.image - 1);
  if (c === "PERBESAR") s.zoom = Math.min(3, s.zoom * 1.4);
  if (c === "PERKECIL") s.zoom = Math.max(1, s.zoom / 1.4);
  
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
  source.onerror = () => { notice("Aplikasi Python belum merespon. Jalankan python hmi_pc.py di komputer ini."); put("pyStatus", "Belum ada respon. Jalankan python hmi_pc.py, dan izinkan akses local network bila browser memintanya."); };
}
async function play(id) {
  try { await need("demo_data.js"); } catch (e) { return notice(INCOMPLETE); }
  if (timer) return stopAll();
  await stopAll();
  reset(); MON.rows = []; mode = "play"; $("play").textContent = "Hentikan";
  const rows = window.DEMO[id || PROGRAM[tab]];
  let i = 0, t0 = now();
  timer = setInterval(() => {
    while (i < rows.length && rows[i][0] <= now() - t0) rx(rows[i++][1]);
    if (i >= rows.length && now() - t0 > rows[rows.length - 1][0] + 2) { i = 0; t0 = now(); reset(); }
  }, 20);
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
  else if (tab === "proyek") {
    const known = fresh && s.open !== null;
    put("kunci", known ? (s.open ? "TERBUKA" : "TERKUNCI") : "---"); $("kunci").className = "lock" + (known ? (s.open ? " open" : " shut") : "");
    put("cmd", s.cmd || "---"); put("ctCara", !known ? "Tekan Hubungkan USB atau Demo/Simulasi." : !s.open ? "Terkunci. Tahan tangan 1 detik untuk membuka." : s.near && (s.cmd === "MODE SLICE" || s.cmd.startsWith("SLICE")) ? "Mode slice: naikkan atau turunkan tangan." : "Swipe: ganti gambar dan zoom. Tahan 1 detik, lalu naik atau turun: pindah slice."); put("nomor", s.image + " / 12"); $("dwell").value = fresh ? s.progress : 0; $("ctBox").classList.toggle("gelap", s.light !== null && !s.bright);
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
    : ["TIDAK ADA RESPON", "alarm", "Pull-up ada, tetapi tidak ada modul yang merespon. Periksa solder pin header dan kabel GND."];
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
  if (PROJECTS[id] && was !== id && (mode === "usb" || mode === "py")) { reset(); send("?"); }
  if (PROJECTS[id] || PROJECTS[was]) speechSynthesis?.cancel();
  document.querySelectorAll(".tab").forEach(x => x.classList.toggle("on", x.id === id));
  document.querySelectorAll("#tabs button").forEach(b => b.setAttribute("aria-selected", b.dataset.t === (PROJECTS[id] ? "daftar" : id)));
  dock();
  if (mode === "play") stopAll().then(() => play());
  s.histDirty = MON.dirty = true;
}
const GROUPS = { rangkaian: "Persiapan", dekat: "Belajar fungsi sensor", daftar: "Membuat aplikasi", pasang: "Lainnya" };
for (const [id, t] of Object.entries(TABS)) { if (GROUPS[id]) { const g = document.createElement("p"); g.className = "group"; g.textContent = GROUPS[id]; $("tabs").append(g); } const b = document.createElement("button"); b.textContent = t; b.dataset.t = id; b.setAttribute("role", "tab"); b.onclick = () => show(id); $("tabs").append(b); }
KARTU.forEach(([name, text, color], i) => {
  const d = document.createElement("div"); d.textContent = text + " (" + name.toLowerCase() + ")"; d.style.borderLeftColor = color; $("kartu").append(d);
  const b = document.createElement("button"); b.textContent = "Rekam " + name.toLowerCase(); b.onclick = () => send(String(i + 1)); $("ajar").append(b, " ");
});
for (const [m, text] of [["ALAMAT", "Alamat 0x39 merespon"], ["ID", "ID chip benar"], ["ID_NILAI", "ID terbaca"], ["CAHAYA", "Data cahaya"], ["CLEAR", "Cahaya (clear)"], ["PROXIMITY", "Proximity"]]) { const li = document.createElement("li"), b = document.createElement("b"); li.dataset.m = m; li.append(text, b); $("modules").append(li); }
document.addEventListener("click", e => {
  const b = e.target.closest("[data-tab]"), c = e.target.closest("[data-send]");
  if (b) show(b.dataset.tab);
  if (c) send(c.dataset.send);
});
const WIRES = [["VCC", "3V3", "Listrik 3,3 V untuk sensor (kuning)", "#e3b505"], ["GND", "GND", "Ground, acuan 0 V bersama (oranye)", "#e8761e"], ["SDA", "GPIO6", "Data I2C (merah)", "#d3262c"], ["SCL", "GPIO7", "Clock I2C (cokelat)", "#7a4a3f"], ["USB", "port USB PC", "Listrik untuk board dan data ke halaman", "#4c5560"]];
const lightWire = n => document.querySelectorAll("#kabelGambar [data-wire]").forEach(g => g.setAttribute("opacity", !n || g.dataset.wire === n ? "1" : ".12"));
if (window.CIRCUIT) $("kabelGambar").innerHTML = window.CIRCUIT;      // already in the page when it is published
for (const [n, to, what, color] of WIRES) {
  const r = $("kabelTabel").insertRow(), dot = document.createElement("span");
  dot.className = "dot"; dot.style.background = color; r.tabIndex = 0;
  r.insertCell().append(dot, n === "USB" ? "Kabel data USB-C" : n); r.insertCell().append(to); r.insertCell().append(what);
  r.onpointerenter = r.onfocus = () => lightWire(n); r.onpointerleave = r.onblur = () => lightWire("");
}
$("usb").onclick = () => usb(); $("py").onclick = () => { if (source) return python(); put("pyStatus", ""); $("pyDialog").showModal(); };
$("pySambung").onclick = () => { if (!source) python(); }; $("pyTutup").onclick = () => $("pyDialog").close();
function pythonReady() {
  for (const [n, text] of Object.entries(window.PYTHON || {})) {
    const b = document.createElement("button"); b.textContent = n; b.setAttribute("role", "tab");
    b.onclick = () => { $("pyKode").textContent = text; $("pyKode").scrollTop = 0; [...$("pyFiles").children].forEach(x => x.setAttribute("aria-selected", x === b)); };
    $("pyFiles").append(b); if (n === "hmi_pc.py") b.click();
  }
}
 $("play").onclick = () => play(); $("putih").onclick = () => send("W");
if (!("serial" in navigator)) { $("usb").disabled = true; notice("Browser ini tidak mendukung Web Serial. Pakai Chrome atau Edge di komputer."); }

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
  show(FIRMWARE_TAB[name]);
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
function codeReady() {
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

"use strict";
// Last script: opens the page that the link asks for.
const hash = new URLSearchParams(location.hash.slice(1));
const wanted = hash.get("tab") === "kode" ? FIRMWARE_TAB[hash.get("kode")] || "pasang" : hash.get("tab");      // older links: #tab=kode&kode=p03_nyeri
if (hash.get("panel") || hash.get("tab") === "kode") for (const k of (hash.get("panel") || "kode").split(",")) if (PANELS[k] && k !== "data" && OPEN[wanted]) OPEN[wanted].add(k);
show($(wanted) && $(wanted).classList.contains("tab") ? wanted : "rangkaian");
if (hash.get("shot")) document.body.classList.add("shot");
if (hash.get("at")) need("demo_data.js").then(() => {
  mode = "play";
  for (const [t, line] of window.DEMO[PROGRAM[tab]]) if (t <= Number(hash.get("at"))) { frozen = 100 + t; rx(line); }
  frozen = 100 + Number(hash.get("at")); frame();
}); else if (hash.get("play")) play();
if (hash.get("python")) python();
if (hash.get("bagian") && EXPLAIN[tab]) { const i = Math.min(EXPLAIN[tab].story.length, +hash.get("bagian")) - 1; STORY.playing = false; STORY.tab = tab; STORY.t = EXPLAIN[tab].st.at[i] + EXPLAIN[tab].story[i][0] * (+hash.get("saat") || .999); }      // one part of the illustration
if (!window.FIRMWARE) notice(INCOMPLETE);
// the page is usable now; get the rest in the background
need("arduino/source.js").then(() => { codeReady(); dock(); }).catch(() => notice(INCOMPLETE));
need("python/source.js").then(pythonReady).catch(() => notice(INCOMPLETE));
need("demo_data.js").catch(() => notice(INCOMPLETE));
setInterval(() => { frame(); stepFrame(isFresh); }, 40);
