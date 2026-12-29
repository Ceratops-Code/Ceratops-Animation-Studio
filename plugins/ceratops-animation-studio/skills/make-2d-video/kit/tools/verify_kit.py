"""tools/verify_kit.py — confirm every studio file was written exactly (run right after installing).

  python tools/verify_kit.py
Prints MISMATCH/MISSING for any file that differs from the tested version; copy those files again from the plugin kit folder.
(Line endings and leading/trailing blank lines are ignored. Files you customise later, e.g. engine/styles.js, will of course differ.)
"""

import hashlib
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EXPECTED = {
    "audio/dsp.py": "65e12251f167777e",
    "audio/mix.py": "ca5d60d860955690",
    "audio/music.py": "8d38ed11072082bc",
    "audio/sfx.py": "8b7cab9de4229611",
    "engine/core.js": "1467a67e3074905a",
    "engine/fx2d.js": "d09f93f6d44366fa",
    "engine/player.js": "716e49c955a89c39",
    "engine/rig2d.js": "ec2a665e0aa8ffed",
    "engine/styles.js": "11ff108de54346e5",
    "engine/three-kit.js": "02e249e302b95420",
    "engine/ui2d.js": "5dc3058db084478d",
    "examples/reaction-time/config.json": "8295134447799f2c",
    "examples/reaction-time/scenes/cast.js": "e4faad3c508a5cf5",
    "examples/reaction-time/scenes/sets/cafe.js": "fb9adaa553e87b74",
    "examples/reaction-time/scenes/sets/lab.js": "a2da3ca0fff2d8c4",
    "examples/reaction-time/scenes/shots/01_cafe.js": "931e9c360ba052b3",
    "examples/reaction-time/scenes/shots/02_orbit3d.js": "77897bcae80a501e",
    "examples/reaction-time/scenes/shots/03_explain.js": "c22f0e7a8f505c78",
    "examples/reaction-time/story/bible.md": "690c3f6be802aa33",
    "examples/reaction-time/story/shots.json": "9b1921e8e42c2498",
    "package.json": "e8e7c728029a4365",
    "player.html": "5ffdd7da4a48cd4b",
    "render.mjs": "27ed500fcc9982e3",
    "tools/beats.py": "fce29d0be8f2dd88",
    "tools/common.py": "5cc78177f8312ed0",
    "tools/doctor.py": "30536403a12e710f",
    "tools/new_project.py": "ab589ca5045b3071",
    "tools/parse_script.py": "3af83c55fdcec1d1",
    "tools/transcribe.py": "a6b3b6fa5b5c020c",
}
bad = 0
for rel, want in EXPECTED.items():
    p = os.path.join(ROOT, *rel.split("/"))
    if not os.path.exists(p):
        print(f"MISSING   {rel}")
        bad += 1
        continue
    got = hashlib.sha256(
        open(p, "rb").read().replace(b"\r\n", b"\n").strip()
    ).hexdigest()[:16]
    if got != want:
        print(f"MISMATCH  {rel}")
        bad += 1
print(
    f"{len(EXPECTED) - bad}/{len(EXPECTED)} files verified."
    + (
        ""
        if not bad
        else "  Copy the files listed above again from the plugin's kit folder, then run this again."
    )
)
sys.exit(1 if bad else 0)
