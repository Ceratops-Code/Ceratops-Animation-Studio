"""tools/doctor.py — check (and optionally install) everything the studio needs.

python tools/doctor.py            # report
python tools/doctor.py --install  # also run the install commands that are safe to automate
"""

import importlib.util
import os
import platform
import shutil
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OS = platform.system()  # Windows | Darwin | Linux
WIN = OS == "Windows"
PY = sys.executable
for _s in (sys.stdout, sys.stderr):  # Windows pipes default to the ANSI code page
    if hasattr(_s, "reconfigure"):
        _s.reconfigure(encoding="utf-8", errors="replace")
# commands are printed so they work in PowerShell, cmd and bash alike (no `&&`, no quoted .exe at the start of a line)
NPM, NPX = ("npm.cmd", "npx.cmd") if WIN else ("npm", "npx")
_p = shutil.which("python")
PYCMD = (
    "python"
    if _p
    and os.path.normcase(os.path.realpath(_p)) == os.path.normcase(os.path.realpath(PY))
    else (f'& "{PY}"' if WIN else f'"{PY}"')
)
rows: list = []
fixes: list = []
auto: list = []


def ok(name, good, detail="", fix=None, cmd=None):
    rows.append((("OK " if good else "MISSING ") + name, detail))
    if not good and fix:
        fixes.append(fix)
    if not good and cmd:
        auto.append(cmd)


def ver(cmd):
    try:
        return (
            subprocess.run(
                cmd, capture_output=True, encoding="utf-8", errors="replace", timeout=30
            )
            .stdout.strip()
            .splitlines()[0]
        )
    except Exception:
        return None


ff = shutil.which("ffmpeg") and shutil.which("ffprobe")
ok(
    "ffmpeg + ffprobe",
    bool(ff),
    ver(["ffmpeg", "-version"]) or "",
    {
        "Windows": "winget install --id Gyan.FFmpeg -e   (then open a NEW terminal)",
        "Darwin": "brew install ffmpeg",
    }.get(OS, "sudo apt-get install -y ffmpeg"),
)
nv = ver(["node", "--version"])
ok(
    "Node.js >= 18",
    bool(nv) and int(nv.lstrip("v").split(".")[0]) >= 18,
    nv or "",
    {"Windows": "winget install OpenJS.NodeJS.LTS", "Darwin": "brew install node"}.get(
        OS,
        "install Node 20 LTS from https://nodejs.org or: curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash - && sudo apt-get install -y nodejs",
    ),
)
nm = all(
    os.path.isdir(os.path.join(ROOT, "node_modules", p))
    for p in [
        "three",
        "playwright",
        "@fontsource/fredoka",
        "@fontsource/nunito",
        "@fontsource/playfair-display",
    ]
)
ok(
    "npm packages (three, playwright, fonts)",
    nm,
    "",
    f"{NPM} install   (inside {ROOT})",
    [NPM, "install", "--ignore-scripts"],
)
chrom = False
try:
    out = subprocess.run(
        [
            "node",
            "-e",
            "import('playwright').then(p=>{console.log(p.chromium.executablePath())})",
        ],
        cwd=ROOT,
        capture_output=True,
        encoding="utf-8",
        errors="replace",
        timeout=60,
    ).stdout.strip()
    chrom = bool(out) and os.path.exists(out)
except Exception:
    pass
ok(
    "Chromium for Playwright",
    chrom,
    "",
    f"{NPX} playwright install chromium   (inside {ROOT})",
    [NPX, "playwright", "install", "chromium"],
)
for mod, pipname in [
    ("numpy", "numpy"),
    ("scipy", "scipy"),
    ("faster_whisper", "faster-whisper"),
]:
    ok(
        f"python: {pipname}",
        importlib.util.find_spec(mod) is not None,
        "",
        f"{PYCMD} -m pip install {pipname}"
        + (" --break-system-packages" if OS == "Linux" else ""),
        [PY, "-m", "pip", "install", pipname]
        + (["--break-system-packages"] if OS == "Linux" else []),
    )
ok(
    "python >= 3.9",
    sys.version_info >= (3, 9),
    sys.version.split()[0],
    "install Python 3.10+ from https://python.org",
)

print("\nCeratops Animation Studio — environment check\n")
for a, b in rows:
    print(f"  {a:45s} {b}")
gpu = "unknown"
try:
    gpu = (
        "NVIDIA GPU found"
        if shutil.which("nvidia-smi")
        else "no NVIDIA GPU (CPU render / transcription — slower, works fine)"
    )
except Exception:
    pass
print(f"\n  {OS} {platform.machine()}, {os.cpu_count()} CPU threads, {gpu}")
if fixes:
    print("\nTo fix, run:")
    for f in fixes:
        print("  " + f)
    if "--install" in sys.argv:
        for c in auto:
            print(f"\n>>> {' '.join(c)}", flush=True)
            subprocess.run(c, cwd=ROOT, check=True)
        print("\nRe-run: python tools/doctor.py")
    sys.exit(1)
else:
    print(
        "\nAll good. Whisper downloads its model (~150-500 MB) the first time tools/transcribe.py runs."
    )
