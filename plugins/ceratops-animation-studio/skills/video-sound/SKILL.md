---
name: video-sound
description: "Mix a narrated animation with a music track, timed effects and ambience. Adjust levels or replace audio and export the finished MP4."
---

# Mix an animation

Use the [sound guide](../make-2d-video/references/sound-design.md). Ask for
the project if ambiguous. Confirm file paths and replacements. Use the
user's own track or create original music through Sound by default. Use the
bundled score engine when explicitly selected or Sound is unavailable.

## 2D

Work in the copied 2D studio with its Python environment. Set
`config.music.file` to the approved track relative to the project, or disable
music in the configuration. Use `story/shots.json` for the score plan and
timed effects. Run `python audio/sfx.py --list` for the effect library.

```sh
python audio/mix.py --project projects/<slug>
```

Use `--no-music` or `--no-sfx` for disabled tracks. Adjust gain in small
steps. The mixer writes `build/mix.wav` and, with a silent render available,
`out/<title>.mp4`. Check that narration stays clear and the audio matches the
video duration.

## 3D

Use the timeline for shot boundaries and the voice track. In FFmpeg, delay
each effect with `adelay`, combine tracks with `amix` and set loudness with
`loudnorm`. Save the mix under an approved new path in `audio/`. Preserve
the recording. Pass the mix to the renderer from the 3D studio.

```sh
node render.mjs --project my-film --video --res 1080 --audio my-film/audio/mix.wav
```
