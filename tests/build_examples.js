// Developer tool: node tests/build_examples.js   writes assets/examples.js (PhysioNet segments for the filter generator)
global.window = {}; require('../assets/physionet-index.js'); const PN = require('../assets/physionet.js'), fs = require('fs');
const LIST = [ // database, label, signal, seconds, title
  ['nstdb', 'ECG + electrode motion, SNR 6 dB', 'MLII', 10, 'ECG with electrode motion, 6 dB'], ['nstdb', 'Noise only: muscle artifact', 0, 10, 'Muscle artifact'], ['nstdb', 'Noise only: baseline wander', 0, 10, 'Baseline wander'],
  ['mitdb', 'Rhythm: Normal sinus rhythm', 'MLII', 10, 'ECG, normal rhythm'], ['mitdb', 'Rhythm: Atrial fibrillation', 'MLII', 10, 'ECG, atrial fibrillation'], ['mitdb', 'Beat: Premature ventricular contraction', 'MLII', 10, 'ECG, premature ventricular beats'],
  ['ptbdb', 'Healthy control', 'ii', 8, 'ECG lead II at 1000 Hz'], ['bidmc', 'Intensive care recording', 'PLETH, ', 20, 'PPG'], ['bidmc', 'Intensive care recording', 'RESP, ', 30, 'Respiration'],
  ['slpdb', 'Sleep stage 2', 'BP', 10, 'Arterial blood pressure'], ['eegmmidb', 'Rest, eyes closed', 'O1..', 10, 'EEG at O1, eyes closed'], ['sleep-edfx', 'Sleep stage 4', 'EEG Fpz-Cz', 20, 'EEG, deep sleep'], ['chbmit', 'Seizure', 'FP1-F7', 10, 'EEG, seizure'],
  ['emgdb', 'Healthy', 'EMG', 2, 'Needle EMG, healthy'], ['gaitndd', 'Healthy control', 'left-foot', 10, 'Foot force, walking'], ['noneeg', 'Physical stress', 'EDA', 60, 'Skin conductance']];
(async () => {
  const out = [];
  for (const [d, label, sig, len, title] of LIST) {
    const db = window.PHYSIONET.find(x => x.db.startsWith(d + '/'));
    for (const w of PN.windows(db, label, len)) {
      const s = sig || PN.signals(db, w.rec)[0][0]; if (!PN.signals(db, w.rec).some(x => x[0] === s)) continue;
      const o = await PN.load(db, w, [s]), c = o.ch[0]; if (c.gaps || new Set(c.y).size < 10) continue;
      out.push({ title, db: db.db, name: db.name, rec: db.records[w.rec][0], signal: c.name, unit: c.unit, start: o.start / PN.fsOf(db, w.rec), fs: o.fs, y: c.y.map(v => +v.toPrecision(5)) });
      console.log(title, db.db, db.records[w.rec][0], c.name, o.fs, c.y.length); break;
    }
  }
  if (out.length !== LIST.length) throw Error('missing example');
  fs.writeFileSync(__dirname + '/../assets/examples.js', '/* Segments from PhysioNet (https://physionet.org), Open Data Commons Attribution License v1.0. Each entry names its database and record. Made by tests/build_examples.js. */\nwindow.EXAMPLES=[\n' + out.map(o => JSON.stringify(o)).join(',\n') + '\n];\n');
  console.log(fs.statSync(__dirname + '/../assets/examples.js').size, 'bytes');
})();
