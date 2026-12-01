"""Developer check: python3 tests/check_counter.py   Every tracked HTML page must have the visitor counter."""
import os, re, subprocess, sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
code, bad = re.search(r"goatcounter: '(\w+)'", open("content.js").read()).group(1), []
host = f"https://{code}.goatcounter.com"
if host not in open("assets/counter.js").read(): bad.append("assets/counter.js uses another code than content.js")
pages = subprocess.run(["git", "ls-files", "*.html", "*.htm"], capture_output=True, text=True, check=True).stdout.split()
for p in pages:
    s = re.sub(r"<!--.*?-->", "", open(p, encoding="utf8").read(), flags=re.S)
    n = len(re.findall(r'<script[^>]+src="[^"]*assets/(?:site|counter)\.js', s))
    if n != 1: bad.append(f"{p}: {n} counters, expected 1")
    csp = re.search(r'Content-Security-Policy" content="([^"]*)', s)
    if csp and host not in (re.search(r"connect-src[^;]*", csp.group(1)) or [""])[0]: bad.append(f"{p}: connect-src does not allow {host}")
print("\n".join(bad) or f"counter: all {len(pages)} pages have it"); sys.exit(bool(bad))
