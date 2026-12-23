#!/usr/bin/env python3
"""Compile every C++ listing in the chapters with NVIDIA's compiler. No GPU needed.
pip install nvidia-cuda-nvcc nvidia-cuda-runtime nvidia-cuda-cccl nvidia-cublas nvidia-nccl-cu13
A listing is a ```cpp block whose first line is `// name.cu`. Python blocks are parsed only."""
import ast, concurrent.futures as cf, pathlib, re, subprocess, sys, sysconfig, tempfile
R = pathlib.Path(__file__).resolve().parent.parent
nv = pathlib.Path(sysconfig.get_paths()["purelib"]) / "nvidia"; cu = nv / "cu13"
bad, jobs = 0, []
for f in sorted(R.glob("*.md")):
    for lang, code in re.findall(r"^```(\w+)\n(.*?)^```", f.read_text(encoding="utf-8"), re.S | re.M):
        if lang == "python":
            try: ast.parse(code)
            except SyntaxError as e: bad += 1; print(f.name, "python:", e)
        elif lang == "cpp":
            m = re.match(r"// (\w+\.cu)\n", code)
            if m: jobs.append((f.name, m.group(1), code))
            else: bad += 1; print(f.name, "a C++ block does not name its file")
def run(j):
    with tempfile.TemporaryDirectory() as d:
        p = pathlib.Path(d) / j[1]; p.write_text(j[2])
        r = subprocess.run([cu / "bin/nvcc", "-std=c++17", "-c", p, "-o", p.with_suffix(".o"), f"-I{cu}/include", f"-I{cu}/include/cccl", f"-I{nv}/nccl/include"], capture_output=True, text=True)
        return j[0], j[1], r.returncode, r.stderr.strip()
with cf.ThreadPoolExecutor(4) as x:
    for page, name, rc, err in x.map(run, jobs):
        print(("ok    " if not rc else "FAIL  ") + page + " " + name + (("\n" + err[-800:]) if err else "")); bad += bool(rc)
print(len(jobs), "listings compiled" if not bad else f"listings, {bad} problems"); sys.exit(bool(bad))
