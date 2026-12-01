"use strict";
// Last script: opens the page that the link asks for.
const hash = new URLSearchParams(location.hash.slice(1));
const wanted = hash.get("tab") === "kode" ? FIRMWARE_TAB[hash.get("kode")] || "pasang" : hash.get("tab");      // older links: #tab=kode&kode=p03_nyeri
if (hash.get("panel") || hash.get("tab") === "kode") for (const k of (hash.get("panel") || "kode").split(",")) if (PANELS[k] && OPEN[wanted]) OPEN[wanted].add(k);
show($(wanted) && $(wanted).classList.contains("tab") ? wanted : "rangkaian");
if (hash.get("shot")) document.body.classList.add("shot");
if (hash.get("at") && window.DEMO) {
  mode = "play";
  for (const [t, line] of window.DEMO[PROGRAM[tab]]) if (t <= Number(hash.get("at"))) { frozen = 100 + t; rx(line); }
  frozen = 100 + Number(hash.get("at")); frame();
} else if (hash.get("play")) play();
if (hash.get("python")) python();
if (hash.get("bagian") && EXPLAIN[tab]) { const i = Math.min(EXPLAIN[tab].story.length, +hash.get("bagian")) - 1; STORY.playing = false; STORY.tab = tab; STORY.t = EXPLAIN[tab].st.at[i] + EXPLAIN[tab].story[i][0] * (+hash.get("saat") || .999); }      // one part of the illustration
table();
if (!window.DEMO || !window.FIRMWARE || !window.SOURCE) notice(INCOMPLETE);
setInterval(() => { frame(); stepFrame(isFresh); }, 40);
