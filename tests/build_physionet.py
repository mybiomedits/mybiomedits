"""Developer tool: python3 tests/build_physionet.py  (standard library only, needs internet)
Reads annotation files of a few PhysioNet databases and writes assets/physionet-index.js:
which part of which record carries which label. Samples are not stored; the web page reads them from PhysioNet."""
import json, os, re, struct, sys, time, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../assets/physionet-index.js")
PER_RECORD, PER_LABEL = 8, 80


def get(url):
    for k in range(4):
        try:
            return urllib.request.urlopen(url, timeout=60).read()
        except urllib.error.HTTPError as e:
            if e.code in (403, 404): return None
        except Exception:
            pass
        time.sleep(2 * k + 1)
    raise RuntimeError(url)


raw = lambda db, f: get("https://physionet.org/files/%s/%s" % (db, urllib.parse.quote(f)))
lw = lambda **k: json.loads(get("https://physionet.org/lightwave/server?" + urllib.parse.urlencode(k)) or b"{}")


def ann(b):  # WFDB MIT annotation format -> [sample, code, aux]
    out, t, i = [], 0, 0
    while i + 2 <= len(b):
        w = struct.unpack_from("<H", b, i)[0]; i += 2
        c, n = w >> 10, w & 1023
        if w == 0: break
        if c == 59:
            h, l = struct.unpack_from("<HH", b, i); i += 4
            t += struct.unpack("<i", struct.pack("<I", h << 16 | l))[0]
        elif c == 63:
            if out: out[-1][2] = b[i:i + n].split(b"\0")[0].decode("latin1")
            i += n + (n & 1)
        elif c < 60:
            t += n; out.append([t, c, ""])
    return out


def merge(iv):
    out = []
    for a, b, l in sorted(iv):
        same = [o for o in out if o[2] == l and abs(o[1] - a) <= 1]
        if same: same[-1][1] = b
        else: out.append([a, b, l])
    return out


BEAT = {1: "Normal beat", 2: "Left bundle branch block beat", 3: "Right bundle branch block beat", 5: "Premature ventricular contraction", 6: "Fusion of ventricular and normal beat", 8: "Atrial premature beat", 9: "Supraventricular premature beat", 11: "Nodal escape beat", 10: "Ventricular escape beat", 12: "Paced beat", 38: "Fusion of paced and normal beat", 34: "Atrial escape beat", 4: "Aberrated atrial premature beat", 7: "Nodal premature beat"}
RHY = {"(N": "Normal sinus rhythm", "(NSR": "Normal sinus rhythm", "(AFIB": "Atrial fibrillation", "(AFL": "Atrial flutter", "(VT": "Ventricular tachycardia", "(VFL": "Ventricular flutter", "(VF": "Ventricular fibrillation", "(VFIB": "Ventricular fibrillation", "(B": "Ventricular bigeminy", "(T": "Ventricular trigeminy", "(SVTA": "Supraventricular tachyarrhythmia", "(P": "Paced rhythm", "(PREX": "Pre-excitation (WPW)", "(BII": "Second degree heart block", "(SBR": "Sinus bradycardia", "(IVR": "Idioventricular rhythm", "(NOD": "Nodal rhythm", "(AB": "Atrial bigeminy", "(J": "Junctional rhythm", "(ASYS": "Asystole", "(HGEA": "High grade ventricular ectopy", "(NOISE": "Noise", "(VER": "Ventricular escape rhythm", "(BI": "First degree heart block", "(PM": "Paced rhythm"}


def rhythms(a, n):
    r = [(t, x) for t, c, x in a if c == 28 and x.startswith("(")]
    return [[t, (r[i + 1][0] if i + 1 < len(r) else n), "Rhythm: " + RHY[x]] for i, (t, x) in enumerate(r) if x in RHY]


def beats(a):  # a beat is a point: start = end
    return [[t, t, "Beat: " + BEAT[c]] for t, c, _ in a if c in BEAT]


def L_rhythm_beat(d, r, i, n):
    a = ann(raw(d, r + ".atr")); return rhythms(a, n) + beats(a)
def L_rhythm(d, r, i, n): return rhythms(ann(raw(d, r + ".atr")), n)
def L_beat(d, r, i, n): return beats(ann(raw(d, r + ".atr")))


def L_apnea(d, r, i, n):
    b = raw(d, r + ".apn")
    if not b: return []
    return merge([[t, min(n, t + 6000), "Apnea minute" if c == 8 else "Minute without apnea"] for t, c, _ in ann(b) if c in (1, 8) and t < n])


STAGE = {"W": "Awake", "1": "Sleep stage 1", "2": "Sleep stage 2", "3": "Sleep stage 3", "4": "Sleep stage 4", "R": "REM sleep"}
EV = {"H": "Hypopnea", "HA": "Hypopnea with arousal", "OA": "Obstructive apnea", "X": "Obstructive apnea with arousal", "CA": "Central apnea", "CAA": "Central apnea with arousal", "L": "Leg movements", "LA": "Leg movements with arousal", "A": "Arousal"}


def L_slp(d, r, i, n):
    o = []
    for t, c, x in ann(raw(d, r + ".st")):
        p = x.split(); e = min(n, t + int(30 * i["tfreq"]))
        if not p or t >= n: continue
        if p[0] in STAGE: o.append([t, e, STAGE[p[0]]])
        o += [[t, e, "Event in this epoch: " + EV[k]] for k in set(p[1:]) if k in EV]
    return merge(o)


def L_hyp(d, r, i, n):
    f = [x for x in HYP if x.startswith(r[:-9])][0]; b = raw(d, f); hl = int(b[184:192])
    o = []
    for on, du, x in re.findall(rb"\+([0-9.]+)\x15([0-9.]+)\x14([^\x14]+)\x14", b[hl:]):
        k = x.decode().replace("Sleep stage ", "")
        if k in STAGE: o.append([int(float(on) * 100), min(n, int((float(on) + float(du)) * 100)), STAGE[k]])
    return [v for v in o if v[0] < v[1]]


def L_eegmmi(d, r, i, n):
    run = int(r[-6:-4]); task = "executed" if run in (3, 7, 11, 5, 9, 13) else "imagined"
    if run == 1: return [[0, n, "Rest, eyes open"]]
    if run == 2: return [[0, n, "Rest, eyes closed"]]
    pair = ("left fist", "right fist") if run in (3, 4, 7, 8, 11, 12) else ("both fists", "both feet")
    o = []
    for t, c, x in ann(raw(d, r + ".event")):
        m = re.match(r"T([012]) duration: ([0-9.]+)", x)
        if m: o.append([t, min(n, t + int(float(m[2]) * i["tfreq"])), "Rest between movements" if m[1] == "0" else "Movement %s: %s" % (task, pair[int(m[1]) - 1])])
    return o


def L_chb(d, r, i, n):
    b = raw(d, r + ".seizures"); o = []; s = None
    if not b: return [[0, n, "No seizure in this recording"]]
    for t, c, _ in ann(b):
        if c == 32: s = t
        elif c == 33 and s is not None:
            f = i["tfreq"]; o += [[s, t, "Seizure"], [max(0, int(s - 60 * f)), s, "One minute before a seizure"]]; s = None
    return o


def L_nst(d, r, i, n):
    if r in ("bw", "em", "ma"): return [[0, n, "Noise only: " + {"bw": "baseline wander", "em": "electrode motion", "ma": "muscle artifact"}[r]]]
    db = {"_6": "-6"}.get(r[4:], str(int(r[4:].replace("_", "-")))); f = i["tfreq"]; o = [[0, int(300 * f), "Clean ECG"]]
    for k in range(5, 30, 4): o.append([int(k * 60 * f), min(n, int((k + 2) * 60 * f)), "ECG + electrode motion, SNR %s dB" % db])
    return o


def L_noneeg(d, r, i, n):
    a = [x for x in ann(raw(d, r + ".atr")) if x[2]]
    nm = {"Relax": "Relaxation", "PhysicalStress": "Physical stress", "CognitiveStress": "Cognitive stress", "EmotionalStress": "Emotional stress"}
    return [[t, a[k + 1][0] if k + 1 < len(a) else n, nm[x]] for k, (t, c, x) in enumerate(a) if x in nm]


whole = lambda fn: lambda d, r, i, n: [[0, n, fn(r, i)]]
L_emg = whole(lambda r, i: {"emg_healthy": "Healthy", "emg_myopathy": "Myopathy", "emg_neuropathy": "Neuropathy"}[r])
L_ptt = whole(lambda r, i: {"sit": "Sitting", "walk": "Walking", "run": "Running"}[r.split("_")[1]])
L_gait = whole(lambda r, i: {"als": "Amyotrophic lateral sclerosis", "hunt": "Huntington's disease", "park": "Parkinson's disease", "control": "Healthy control"}[re.match("[a-z]+", r)[0]])
L_icu = whole(lambda r, i: "Intensive care recording")


def L_ptb(d, r, i, n):
    h = raw(d, r + ".hea").decode("latin1"); m = re.search(r"# *Reason for admission: *(.+)", h)
    k = m[1].strip() if m else ""
    return [[0, n, k]] if k and k.lower() not in ("n/a", "unknown") else []


ev = lambda step: lambda R: R[::step]
DBS = [  # database, name, what it is, records, labels, signals to keep
    ("mitdb/1.0.0", "MIT-BIH Arrhythmia", "Two-lead ambulatory ECG with beat and rhythm labels", ev(1), L_rhythm_beat),
    ("afdb/1.0.0", "MIT-BIH Atrial Fibrillation", "Long ECG recordings with rhythm labels", ev(1), L_rhythm),
    ("vfdb/1.0.0", "MIT-BIH Malignant Ventricular Ectopy", "ECG with ventricular tachycardia, flutter and fibrillation", ev(1), L_rhythm),
    ("svdb/1.0.0", "MIT-BIH Supraventricular Arrhythmia", "ECG with supraventricular beats", ev(3), L_beat),
    ("ptbdb/1.0.0", "PTB Diagnostic ECG", "12-lead and Frank-lead ECG by diagnosis", ev(3), L_ptb),
    ("nstdb/1.0.0", "MIT-BIH Noise Stress Test", "ECG with calibrated noise, and noise-only recordings", ev(1), L_nst),
    ("apnea-ecg/1.0.0", "Apnea-ECG", "Overnight ECG with apnea labels for each minute", lambda R: [r for r in R if re.fullmatch("[abc][0-9]{2}", r)], L_apnea),
    ("pulse-transit-time-ppg/1.1.0", "Pulse Transit Time PPG", "Wrist and finger PPG, ECG and motion sensors during activity", ev(1), L_ptt),
    ("bidmc/1.0.0", "BIDMC PPG and Respiration", "PPG, ECG and respiration in intensive care", ev(2), L_icu),
    ("slpdb/1.0.0", "MIT-BIH Polysomnographic", "ECG, blood pressure, EEG and respiration during sleep", ev(1), L_slp),
    ("sleep-edfx/1.0.0", "Sleep-EDF Expanded", "EEG and EOG with sleep stages", lambda R: [r for r in R if "cassette" in r][:20], L_hyp),
    ("eegmmidb/1.0.0", "EEG Motor Movement/Imagery", "64-channel EEG during real and imagined movement", lambda R: [r for r in R if r[:4] in ("S001", "S002", "S003")], L_eegmmi),
    ("chbmit/1.0.0", "CHB-MIT Scalp EEG", "Pediatric EEG with seizure labels", lambda R: [r for r in R if r[:5] in ("chb01", "chb03", "chb05")], L_chb),
    ("emgdb/1.0.0", "Examples of Electromyograms", "Needle EMG: healthy, myopathy and neuropathy", ev(1), L_emg),
    ("gaitndd/1.0.0", "Gait in Neurodegenerative Disease", "Foot force while walking", ev(1), L_gait),
    ("noneeg/1.0.0", "Non-EEG Stress", "Skin conductance, temperature and motion during stress tasks", lambda R: [r for r in R if "AccTempEDA" in r], L_noneeg),
]
HYP = []


def spread(v, k): return v if len(v) <= k else [v[round(j * (len(v) - 1) / (k - 1))] for j in range(k)]


def build(d, name, text, pick, lab):
    recs = pick(lw(action="rlist", db=d)["record"])
    if d.startswith("sleep-edfx"):
        x = get("https://physionet-open.s3.amazonaws.com/?list-type=2&prefix=sleep-edfx/1.0.0/sleep-cassette/&max-keys=1000").decode()
        HYP.extend(k[len("sleep-edfx/1.0.0/"):] for k in re.findall("<Key>([^<]+Hypnogram.edf)", x))

    def one(r):
        i = lw(action="info", db=d, record=r).get("info")
        if not i or not i["signal"] or not i["duration"]: return None
        p = [float(x) for x in i["duration"].split(":")]; n = int(round(sum(x * 60 ** k for k, x in enumerate(reversed(p))) * i["tfreq"]))
        names = [s["name"] for s in i["signal"]]
        sig = [[s["name"], s["tps"], s["units"] or "mV"] for s in i["signal"] if names.count(s["name"]) == 1 and s["name"] not in ("-", "--0", "--1", "--2", "--3", "--4") and s["units"] is not None or s["units"] is None and names.count(s["name"]) == 1]
        try: iv = lab(d, r, i, n)
        except Exception as e: print("  skip", d, r, repr(e)); return None
        return r, i["tfreq"], n, sig, [v for v in iv if 0 <= v[0] < n]
    with ThreadPoolExecutor(4) as ex: got = [g for g in ex.map(one, recs) if g and g[4]]
    by = {}
    for k, g in enumerate(got):
        mine = {}
        for a, b, l in g[4]: mine.setdefault(l, []).append([k, a, b])
        for l, v in mine.items(): by.setdefault(l, []).append(spread(sorted(v, key=lambda x: (x[1] - x[2], x[1]))[:PER_RECORD] if v[0][1] != v[0][2] else v, PER_RECORD))
    labels, used = {}, set()
    for l, per in by.items():  # take from every record in turn
        flat = []
        for j in range(PER_RECORD): flat += [p[j] for p in per if j < len(p)]
        labels[l] = sorted(flat[:PER_LABEL]); used |= {x[0] for x in labels[l]}
    keep = sorted(used); m = {k: j for j, k in enumerate(keep)}; sets = []
    R = []
    for k in keep:
        r, f, n, sig, _ = got[k]
        if sig not in sets: sets.append(sig)
        R.append([r, f, n, sets.index(sig)])
    print(d, len(R), "records", {l: len(v) for l, v in labels.items()}, sorted({r[1] for r in R}), flush=True)
    return {"db": d, "name": name, "text": text, "sets": sets, "records": R, "labels": [[l, [[m[k], a, b] for k, a, b in labels[l]]] for l in sorted(labels)]}


if __name__ == "__main__":
    out = [build(*x) for x in DBS]
    with open(OUT, "w") as f: f.write("/* Made by tests/build_physionet.py. Labels from PhysioNet annotation files. */\nwindow.PHYSIONET=" + json.dumps(out, separators=(",", ":")).replace("},{\"db\"", "},\n{\"db\"") + ";\n")
    print(os.path.getsize(OUT), "bytes")
