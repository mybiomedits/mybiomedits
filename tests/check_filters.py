"""Developer check: python3 tests/check_filters.py  (needs node, gcc, numpy, scipy)
1. Designs match scipy.  2. Generated C and Python print identical output.
3. All generated filters work together in one C and one Python program."""
import json, os, subprocess, sys, tempfile
import numpy as np
from scipy import signal
HERE = os.path.dirname(os.path.abspath(__file__))
JS = """const D=require(process.argv[1]);const out=[];
for(const t of ['lowpass','highpass','bandpass','bandstop'])for(const [fs,a,b] of [[250,20,45],[1000,.5,40],[500,49,51],[8000,300,3400]]){
 for(let N=1;N<=8;N++)out.push({k:'iir',t,N,fs,a,b,f:{sos:D.butter(t,N,fs,a,b)}});
 for(const win of ['rect','hann','hamming','blackman'])for(const N of [5,31,101])out.push({k:'fir',t,N,fs,a,b,win,f:{fir:D.fir(t,N,fs,a,b,win)}});}
for(const q of [1,30])out.push({k:'notch',fs:250,a:50,q,f:{sos:D.notch(250,50,q)}});
out.push({k:'x',f:{sos:D.ema(100,5)}},{k:'x',f:{fir:D.movingAverage(8)}});
for(const o of out){o.gen=[false,true].map(s=>D.generate(o.f,{name:'flt',single:s,about:'t'}));o.stable=o.f.sos?D.stable(o.f.sos):true}
const o=D.spectrum(Array.from({length:1000},(_,i)=>3*Math.sin(2*Math.PI*50*i/1000)),1000);
console.error(JSON.stringify(Math.max(...o.a)));console.log(JSON.stringify(out));"""
p = subprocess.run(["node", "-e", JS, os.path.join(HERE, "../assets/dsp.js")], capture_output=True, text=True, check=True)
print("3.0-amplitude sine peak:", p.stderr.strip())
cases, worst, bad, ident = json.loads(p.stdout), 0.0, [], 0
for c in cases:
    w = np.linspace(0.001, np.pi - 0.001, 2000)
    ref = None
    if c["k"] == "iir":
        wn = [c["a"], c["b"]] if c["t"].startswith("band") else c["a"]
        ref = signal.sosfreqz(signal.butter(c["N"], wn, c["t"], fs=c["fs"], output="sos"), w)[1]
    elif c["k"] == "fir":
        wn = [c["a"], c["b"]] if c["t"].startswith("band") else c["a"]
        ref = signal.freqz(signal.firwin(c["N"], wn, window={"rect": "boxcar"}.get(c["win"], c["win"]), pass_zero=c["t"], fs=c["fs"]), 1, w)[1]
    elif c["k"] == "notch":
        ref = signal.freqz(*signal.iirnotch(c["a"], c["q"], c["fs"]), w)[1]
    if not c["stable"]: bad.append(("unstable", c["k"], c.get("t"), c.get("N"), c.get("fs")))
    if ref is not None:
        f = c["f"]
        h = signal.sosfreqz([[*s[:3], 1, *s[3:]] for s in f["sos"]], w)[1] if "sos" in f else signal.freqz(f["fir"], 1, w)[1]
        e = np.max(np.abs(h - ref)); worst = max(worst, e)
        if e > 1e-5: bad.append(("response", e, c["k"], c["t"], c["N"], c["fs"]))
    for g in c["gen"]:
        with tempfile.TemporaryDirectory() as d:
            n = g["name"]
            open(f"{d}/{n}.h", "w").write(g["c"]); open(f"{d}/{n}.py", "w").write(g["py"])
            subprocess.run(["gcc", "-x", "c", "-O2", "-Wall", "-Werror", "-ffp-contract=off", f"-D{n.upper()}_TEST", f"{d}/{n}.h", "-o", d + "/t"], check=True)
            a = subprocess.run([d + "/t"], capture_output=True, text=True).stdout
            b = subprocess.run([sys.executable, "-c", f"import {n} as m; m.{n}_selftest()"], cwd=d, capture_output=True, text=True).stdout
            if any(l.startswith("class ") for l in g["py"].splitlines()): bad.append(("class in Python", n))
            if a == b and a.count("\n") == 1000: ident += 1
            else: bad.append(("C/Python differ", c["k"], c.get("t"), c.get("N"), c.get("fs")))
print(f"designs {len(cases)}, worst response error vs scipy {worst:.2e}")
print(f"C/Python identical: {ident}/{2 * len(cases)}")

# Every filter in one program, all given the same name by the user, running interleaved.
gens = {g["name"]: g for c in cases for g in c["gen"]}
for c in cases:
    for g in c["gen"]:
        if gens[g["name"]] != g: bad.append(("name collision", g["name"]))
xs = [((i * 7919) % 2001) - 1000 for i in range(30)]
with tempfile.TemporaryDirectory() as d:
    src = "#include <stdio.h>\n" + "\n".join(g["c"] for g in gens.values()) + "\nint main(void) {\n  int i;\n"
    src += "\n".join(f"  static {n}_t {n}_x;" for n in gens) + "\n" + "\n".join(f"  {n}_init(&{n}_x);" for n in gens)
    src += "\n  for (i = 0; i < 30; i++) {\n    double x = (i * 7919) % 2001 - 1000;\n"
    src += "\n".join(f'    printf("%.17g\\n", (double){n}_update(&{n}_x, x));' for n in gens) + "\n  }\n  return 0;\n}\n"
    outs = []
    for lang in ("c", "c++"):
        open(d + "/all.src", "w").write(src)
        subprocess.run(["gcc", "-x", lang, "-O1", "-Wall", "-Werror", "-ffp-contract=off", d + "/all.src", "-o", d + "/all"], check=True)
        outs.append(subprocess.run([d + "/all"], capture_output=True, text=True).stdout)
    ns = {}
    exec("\n".join(g["py"] for g in gens.values()), ns)
    st = {n: ns[n + "_init"]() for n in gens}
    outs.append("".join("%.17g\n" % ns[n + "_update"](st[n], x) for x in xs for n in gens))
    stray = [k for k in ns if not k.startswith("flt_") and k not in ("__builtins__", "ctypes", "__doc__")]
    if stray: bad.append(("Python names without prefix", stray))
    same = outs[0] == outs[1] == outs[2] and outs[0].count("\n") == 30 * len(gens)
    if not same: bad.append(("combined programs differ",))
print(f"combined in one program: {len(gens)} filters, C = C++ = Python: {same}")
for b in bad: print("FAIL", b)
sys.exit(bool(bad))
