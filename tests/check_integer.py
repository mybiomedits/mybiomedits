"""Developer check: python3 tests/check_integer.py  (needs node, gcc, numpy, scipy)
Integer filters: the generated C (as C and C++), the generated Python and the page's preview give identical integers,
for small, large and saturating inputs, and the rounded coefficients keep the designed response."""
import json, os, subprocess, sys, tempfile
import numpy as np
from scipy import signal
HERE = os.path.dirname(os.path.abspath(__file__))
JS = """const D=require(process.argv[1]),cs=[],xs=JSON.parse(process.argv[2]);
const add=(k,f,o)=>{for(const bits of [16,32]){let q;try{q=D.quantize(f,bits)}catch(e){cs.push({k,bits,o,err:e.message});continue}const g=D.real(q),stable=!g.sos||D.stable(g.sos);
 cs.push({k,bits,o,f,g,stable,safe:D.safeInput(q),gen:stable?D.generateInt(q,{name:'flt',about:k+JSON.stringify(o)}):null,out:stable?xs.map(x=>D.runInt(q,x)):null})}};
for(const t of ['lowpass','highpass','bandpass','bandstop'])for(const [fs,a,b] of [[250,20,45],[1000,.5,40],[500,49,51],[8000,300,3400],[250,.5,40]]){
 for(let N=1;N<=8;N++)add('iir',{sos:D.butter(t,N,fs,a,b)},{t,N,fs,a,b});
 for(const N of [5,101])add('fir',{fir:D.fir(t,N,fs,a,b,'hamming')},{t,N,fs,a,b})}
for(const q of [1,30])add('notch',{sos:D.notch(250,50,q)},{q});
add('ema',{sos:D.ema(100,5)},{});add('ema',{sos:D.ema(1000,.1)},{});add('ma',{fir:D.movingAverage(8)},{});add('ma',{fir:D.movingAverage(512)},{});
console.log(JSON.stringify(cs));"""
rng = np.random.default_rng(1)
xs = [[((i * 7919) % 2001) - 1000 for i in range(300)], [int(v) for v in rng.integers(-2048, 2048, 300)],
      [int(v) for v in rng.integers(-2**27, 2**27, 200)], [2**31 - 1] * 60 + [-2**31] * 60 + [0] * 60, [1000] * 400, [3] + [0] * 300]
p = subprocess.run(["node", "-e", JS, os.path.join(HERE, "../assets/dsp.js"), json.dumps(xs)], capture_output=True, text=True, check=True)
cases, bad = json.loads(p.stdout), []
ok = [c for c in cases if c.get("stable")]
print(f"{len(cases)} designs, {len(ok)} stable; not usable:", [(c["k"], c["bits"], c["o"].get("t"), c["o"].get("N"), c["o"].get("a")) for c in cases if not c.get("stable")][:6], "...")
gens = {c["gen"]["name"]: c["gen"] for c in ok}
if len(gens) != len(ok): bad.append("name collision")
flat = [x for s in xs for x in s]
with tempfile.TemporaryDirectory() as d:
    src = "#include <stdio.h>\n" + "\n".join(g["c"] for g in gens.values()) + "\nint main(void) {\n  static const int32_t x[] = {" + ",".join(str(v) if v != -2**31 else "INT32_MIN" for v in flat) + "};\n  int i, k;\n"
    src += f"  static const int len[] = {{{','.join(str(len(s)) for s in xs)}}};\n"
    for n in gens: src += f"  {{ const int32_t *p = x; for (k = 0; k < {len(xs)}; k++) {{ {n}_t f; {n}_init(&f); for (i = 0; i < len[k]; i++) printf(\"%ld\\n\", (long){n}_update(&f, *p++)); }} }}\n"
    src += "  return 0;\n}\n"
    outs = []
    for lang in ("c", "c++"):
        open(d + "/all.src", "w").write(src)
        subprocess.run(["gcc", "-x", lang, "-O1", "-Wall", "-Wextra", "-Werror", "-fsanitize=undefined", "-fno-sanitize-recover=all", d + "/all.src", "-o", d + "/all"], check=True)
        outs.append([int(v) for v in subprocess.run([d + "/all"], capture_output=True, text=True, check=True).stdout.split()])
js = [v for c in ok for s in c["out"] for v in s]
ns, py = {}, []
for c in ok:
    g, m = c["gen"], {}
    exec(g["py"], m)
    for s in xs:
        st = m[g["name"] + "_init"]()
        py += [m[g["name"] + "_update"](st, v) for v in s]
    stray = [k for k in m if not k.startswith(g["name"]) and k not in ("__builtins__", "__doc__")]
    if stray: bad.append(("Python names without prefix", stray))
print(f"{len(ok)} filters x {len(flat)} samples: C = C++:", outs[0] == outs[1], " C = Python:", outs[0] == py, " C = page preview:", outs[0] == js)
if not (outs[0] == outs[1] == py == js): bad.append("outputs differ")
# self-test of a few generated files, as the header comment describes
for c in ok[:: max(1, len(ok) // 12)]:
    g = c["gen"]; n = g["name"]
    with tempfile.TemporaryDirectory() as d:
        open(f"{d}/{n}.h", "w").write(g["c"]); open(f"{d}/{n}.py", "w").write(g["py"])
        subprocess.run(["gcc", "-x", "c", "-Wall", "-Wextra", "-Werror", f"-D{n.upper()}_TEST", f"{d}/{n}.h", "-o", d + "/t"], check=True)
        a = subprocess.run([d + "/t"], capture_output=True, text=True).stdout
        b = subprocess.run([sys.executable, "-c", f"import {n} as m; m.{n}_selftest()"], cwd=d, capture_output=True, text=True).stdout
        if a != b or a.count("\n") != 1000: bad.append(("self-test", n))
def resp(f, w):
    return signal.sosfreqz([[*s[:3], 1, *s[3:]] for s in f["sos"]], w)[1] if "sos" in f else signal.freqz(f["fir"], 1, w)[1]
w = np.linspace(0, np.pi, 4001); worst = {16: 0, 32: 0}; where = {}; low = 2**31
for c in ok:
    e = np.max(np.abs(resp(c["g"], w) - resp(c["f"], w)))
    if e > worst[c["bits"]]: worst[c["bits"]] = e; where[c["bits"]] = (c["k"], c["o"])
    # inputs inside the stated range must not saturate; low-pass and notch keep their gain at 0 Hz
    low = min(low, c["safe"])
    if c["safe"] < 2**15: bad.append(("input range below 16 bits", c["safe"], c["k"], c["bits"], c["o"]))
    if c["k"] in ("iir", "notch", "ema") and c["o"].get("t", "lowpass") in ("lowpass", "bandstop"):
        g = abs(resp(c["g"], np.array([0.0]))[0])
        if abs(g - 1) > (1e-2 if c["bits"] == 16 else 1e-4): bad.append(("gain at 0 Hz", g, c["bits"], c["k"], c["o"]))
    if c["o"].get("t") in ("highpass", "bandpass") and c["k"] == "iir" and abs(resp(c["g"], np.array([0.0]))[0]) > 1e-12: bad.append(("0 Hz is not blocked", c["bits"], c["o"]))
print("smallest input range: +/-", low)
print("largest response error: 32-bit %.1e, 16-bit %.1e" % (worst[32], worst[16]), where.get(16))
if worst[32] > 5e-3: bad.append(("32-bit response", worst[32], where[32]))
for b in bad[:12]: print("FAIL", b)
print("FAILED" if bad else "integer: all checks passed"); sys.exit(bool(bad))
