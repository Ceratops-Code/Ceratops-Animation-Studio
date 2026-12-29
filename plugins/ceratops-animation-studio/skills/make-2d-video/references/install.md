# Prepare a studio

Work in the user's project folder. Confirm paths and purpose before
creating files. Get approval for dependency installation, model downloads
and replacement of existing files. Treat the plugin as read-only.

Copy the requested engine's adjacent `kit/` directory once. Use
`ceratops-2d-studio` for the 2D kit or `ceratops-3d-studio` for 3D.
Reuse an existing studio and preserve projects and custom styles.
Run commands from the studio root. Use a single writer per project.

## Dependencies

Use Node.js 20 or newer, FFmpeg and FFprobe. For 2D use Python 3.11 or
newer. Install the JavaScript dependencies and Chromium.

```sh
npm install --ignore-scripts --no-audit --no-fund
node node_modules/playwright/cli.js install chromium --no-shell
```

On Windows use `npm.cmd`. Set the browser location before installation and
reuse it for rendering. Install the Windows dependency checker.

```powershell
$env:PLAYWRIGHT_BROWSERS_PATH = (Join-Path (Get-Location) "chromium")
node node_modules/playwright/cli.js install winldd
```

If FFmpeg tools are missing on Windows x64, install them locally.

```powershell
npm.cmd install --no-save --ignore-scripts --no-audit --no-fund @ffmpeg-installer/win32-x64@4.1.0 @ffprobe-installer/win32-x64@5.1.0
```

Add both package directories to the process PATH for each studio command.
For 2D, use `uv venv .venv --python 3.14` and install dependencies with
`uv pip install --python .venv/Scripts/python.exe numpy scipy faster-whisper`.
On Unix use `.venv/bin/python`. Run all Python commands with that interpreter.
Whisper downloads the requested model on first use. Confirm the download.

## First use

Run `python tools/verify_kit.py` on a fresh 2D copy and expect 29 matches.
Run `python tools/doctor.py` to identify missing dependencies. For a 2D
test use `node render.mjs --project examples/reaction-time --sheet --scale 0.3`.
For 3D use `node render.mjs --project example --sheet 8 --res 480`.
Inspect the sample contact sheet. Keep test files in an approved scratch
directory and remove only the files created for the test.

## Project ownership

Keep user inputs, scenes and scripts in the project. The timing tools
write `timeline/` and the draft shot list. The renderer owns numbered
frames and previews in `build/`. Its temporary video parts are removed
after assembly. The mixer owns the mix in `build/` and the MP4 in `out/`.
The 3D engine writes previews and timestamped films in `out/`. Ask before
replacing user files.
