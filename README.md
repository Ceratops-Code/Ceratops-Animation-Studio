# Ceratops Animation Studio

Create an animated explainer from a voice recording, or stage a 3D film with
rigged GLB characters. The Codex plugin includes both engines, example scenes
and eight skills. Rendering runs locally in Chromium with FFmpeg.

## Install

Clone this repository and run these commands from its root.

```sh
codex plugin marketplace add .
codex plugin add ceratops-animation-studio@ceratops-animation-studio
```

Open a new Codex session. Attach a voiceover and ask for an animated video.
For a 3D film, supply GLB characters and a script. The sample uses simple
placeholder models. Tripo Studio is optional.

## Skills

| Skill | Use |
| --- | --- |
| `master-prompt` | Develop an idea and write a narration script |
| `new-video` | Time the speech and plan the shots |
| `make-2d-video` | Create a complete narrated video |
| `video-styles` | Compare five visual treatments |
| `render-video` | Inspect shots and export the film |
| `video-sound` | Mix voice, effects and music |
| `tripo-characters` | Prepare reference views and guide GLB creation |
| `make-3d-video` | Animate characters and props in 3D |

Use the plugin namespace, for example
`$ceratops-animation-studio:make-2d-video`.

## Project setup

The [setup guide](plugins/ceratops-animation-studio/skills/make-2d-video/references/install.md)
covers project-local dependencies. Use Node.js 20 or newer, Chromium, FFmpeg
and FFprobe. The 2D engine also uses Python 3.11 or newer, NumPy and SciPy.
Whisper is needed for automatic transcription. A timed script can supply
the timings directly. The first transcription downloads a model.

The plugin copies its engine into a project folder. Keep recordings, models,
working files and exports outside the source repository. Use the original
music workflow through Sound or supply your own audio.

## Development

The [SDLC contract](.ceratops/sdlc/sdlc.yml) declares the plugin as an
installable application. The marketplace points to the same source that
Codex installs. The documentation, scripts and example scenes ship together.

## License

The package is available under the [MIT license](LICENSE).

## Credits

This English adaptation is based on the animation plugin supplied for this project.
The original README credits GrowKaz for the underlying 2D engine.
