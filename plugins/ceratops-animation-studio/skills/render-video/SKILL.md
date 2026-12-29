---
name: render-video
description: "Build, repair, preview and render a Ceratops Animation Studio project. Use for shot reviews, changes to aspect or resolution, and MP4 delivery."
---

# Render a 2D project

Use the selected project under `ceratops-2d-studio/projects/`. Ask which
project if ambiguous. Follow [setup](../make-2d-video/references/install.md)
for dependencies and permissions. Read the
[engine API](../make-2d-video/references/engine-api.md),
[visual guide](../make-2d-video/references/style-bible.md) and
[render checklist](../make-2d-video/references/render-qc.md).

## Build and review

Write reusable sets in `scenes/sets/` and shot modules in `scenes/shots/`.
Register each shot ID from `story/shots.json`. Use the sample project to learn
the API. Work in batches of eight to twelve shots.

```sh
node render.mjs --project projects/<slug> --sheet --scale 0.5
node render.mjs --project projects/<slug> --stills 1,2,3 --scale 0.5
node render.mjs --project projects/<slug> --from 0 --to 30 --scale 0.5
```

Open every generated contact sheet in `build/sheets/`. Inspect motion at
representative times, fix missing scenes and errors, and check typography.
A partial batch can report missing shots while producing review sheets.
Show the preview in `build/preview.mp4` before the full render. Repeat the
visual review after an aspect change.

## Deliver

Set `resolution` and `aspect` in `config.json`. Run
`node render.mjs --project projects/<slug>`. Use fewer workers with
`--workers N` on memory-limited systems. Use `--gl swiftshader` for
software rendering. Monitor progress and report the estimate based on actual
frame throughput. The silent render is `build/video_silent.mp4`.

Use [audio mixing](../video-sound/SKILL.md) for the final soundtrack. Inspect
the finished MP4 for timing, sound and composition. Return the file path.

## Review details

For an initial inventory use `--sheet --scale 0.4`. Review each PNG in
`build/sheets/` and the console output. Identify missing shots by ID.
Use `--stills` for several points in one scene and `--from` with `--to`
for a moving preview. Check that titles, labels and captions display
every glyph, including translated text. When the composition changes,
inspect the revised frames before the full render.

Use `--format jpeg` for faster frame capture when appropriate. Watch
memory use and adjust the number of workers. For a long job, use Codex
background execution and report remaining time from the observed rate.
After mixing, compare the duration to `story/shots.json`, check the
audio stream and inspect the final frame grid.
