// Developer tool: node tests/build_examples.js   writes assets/examples.js and assets/examples/*.js
// (600 s PhysioNet segments for the filter generator, stored as the original 16-bit samples in base64).
global.window = {}; require('../assets/physionet-index.js'); const PN = require('../assets/physionet.js'), fs = require('fs'), path = require('path');
const SEC = 600, OUT = path.join(__dirname, '../assets/examples');
const LIST = [ // id, title, database, record, signal, start in s (or a function that looks for one)
  ['ecg_motion', 'ECG with electrode motion, 6 dB', 'nstdb/1.0.0', '118e06', 'MLII', 300], ['muscle', 'Muscle artifact', 'nstdb/1.0.0', 'ma', 'noise1', 0], ['wander', 'Baseline wander', 'nstdb/1.0.0', 'bw', 'noise1', 0],
  ['ecg_normal', 'ECG, normal rhythm', 'mitdb/1.0.0', '100', 'MLII', 0], ['ecg_af', 'ECG, atrial fibrillation', 'afdb/1.0.0', ['Rhythm: Atrial fibrillation'], 'ECG1'], ['ecg_pvc', 'ECG, frequent premature ventricular beats', 'mitdb/1.0.0', '119', 'MLII', 0],
  ['ecg_1000', 'ECG, 1000 Hz (maternal chest lead)', 'nifeadb/1.0.0', 'NR_02', 'ECG', 0], ['ppg', 'PPG', 'mimicdb/1.0.0', '485/', 'PLETH', 14400], ['resp', 'Respiration', 'fantasia/1.0.0', 'f1y01', 'RESP', 600],
  ['bp', 'Arterial blood pressure', 'slpdb/1.0.0', 'slp01a', 'BP', 1350], ['eeg_awake', 'EEG, awake', 'sleep-edfx/1.0.0', ['Awake'], 'EEG Pz-Oz'], ['eeg_deep', 'EEG, deep sleep', 'sleep-edfx/1.0.0', ['Sleep stage 4'], 'EEG Fpz-Cz'],
  ['eeg_seizure', 'EEG with a seizure', 'chbmit/1.0.0', 'chb01/chb01_03.edf', 'FP1-F7', 2716], ['emg', 'Chin EMG during sleep', 'capslpdb/1.0.0', 'n1.edf', 'EMG1-EMG2', 3600], ['accel', 'Trunk acceleration, daily activity', 'ltmm/1.0.0', 'CO001', 'v-acceleration', 'active'], ['eda', 'Skin conductance, stress tasks', 'noneeg/1.0.0', 'Subject10_AccTempEDA', 'EDA', 200]];
const info = async (d, r) => (await (await fetch('https://physionet.org/lightwave/server?action=info&db=' + d + '&record=' + encodeURIComponent(r))).json()).info;
const sd = y => { const m = y.reduce((a, b) => a + b, 0) / y.length; return Math.sqrt(y.reduce((a, b) => a + (b - m) ** 2, 0) / y.length); };
(async () => {
  fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT); const index = [];
  for (let [id, title, d, rec, sig, start] of LIST) {
    const known = window.PHYSIONET.find(x => x.db === d); let cover = '';
    if (Array.isArray(rec)) { // longest interval with this label, window centered in it
      const iv = known.labels.find(l => l[0] === rec[0])[1].filter(([r]) => known.sets[known.records[r][3]].some(s => s[0] === sig)).sort((a, b) => (b[2] - b[1]) / known.records[b[0]][1] - (a[2] - a[1]) / known.records[a[0]][1])[0];
      const R = known.records[iv[0]], f = R[1]; cover = ((iv[2] - iv[1]) / f).toFixed(0); rec = R[0]; start = Math.max(0, Math.min(R[2] / f - SEC, Math.floor((iv[1] + iv[2]) / 2 / f - SEC / 2)));
    }
    const i = await info(d, rec); if (!i || !i.signal) throw Error('no info ' + d + ' ' + rec);
    const s = i.signal.find(x => x.name === sig); if (!s) throw Error(d + ' ' + rec + ' has ' + i.signal.map(x => x.name));
    const f = i.tfreq, db = { db: d, seconds: s.tps > 1, records: [[rec, f, 0, 0]], sets: [[[sig, s.tps, s.units || 'mV']]] }, read = (t, sec) => PN.load(db, { rec: 0, start: Math.round(t * f), n: Math.round(sec * f) }, [sig]);
    if (start === 'active') { let best = -1; for (let t = 3600 * 2; t < 3600 * 14; t += 1200) { const o = await read(t, 60), v = sd(o.ch[0].y); if (v > best) { best = v; start = t; } } }
    const o = await read(start, SEC), c = o.ch[0], n = Math.round(SEC * o.fs), raw = c.y.map(v => Math.round(v * c.gain + c.base));
    if (c.y.length !== n || raw.some(v => v < -32768 || v > 32767)) throw Error(id + ' length or range ' + c.y.length);
    fs.writeFileSync(path.join(OUT, id + '.js'), `/* ${title}: ${d}, record ${rec}, ${c.name}, from ${start} s. PhysioNet (https://physionet.org), Open Data Commons Attribution License v1.0. */\n(window.EXAMPLE_DATA=window.EXAMPLE_DATA||{}).${id}="${Buffer.from(Int16Array.from(raw).buffer).toString('base64')}";\n`);
    index.push({ id, title, db: d, name: (known || {}).name || { fantasia: 'Fantasia', nifeadb: 'Non-Invasive Fetal ECG Arrhythmia', mimicdb: 'MIMIC', capslpdb: 'CAP Sleep', ltmm: 'Long Term Movement Monitoring' }[d.split('/')[0]], rec, signal: c.name, unit: s.units || (d.startsWith('fantasia') || d.startsWith('mimic') ? '' : 'mV'), start, sec: SEC, fs: o.fs, n, gain: c.gain, base: c.base });
    let flat = 0; for (let k = 0; k < n; k += Math.round(10 * o.fs)) if (sd(c.y.slice(k, k + Math.round(10 * o.fs))) < 1e-9) flat++;
    console.log(id, d, rec, sig, 'start', start, 'fs', o.fs, 'n', n, 'gaps', c.gaps, 'flat10s', flat, 'distinct', new Set(raw).size, 'range', Math.min(...raw.slice(0, 1e5)), Math.max(...raw.slice(0, 1e5)), cover && 'label interval ' + cover + ' s', fs.statSync(path.join(OUT, id + '.js')).size);
  }
  fs.writeFileSync(path.join(__dirname, '../assets/examples.js'), '/* Segments from PhysioNet (https://physionet.org), Open Data Commons Attribution License v1.0. Samples are in assets/examples/. Made by tests/build_examples.js. */\nwindow.EXAMPLES=[\n' + index.map(o => JSON.stringify(o)).join(',\n') + '\n];\n');
})();
