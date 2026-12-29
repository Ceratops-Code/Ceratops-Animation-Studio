# Review the render

Check each contact sheet before the final export. A missing scene or error
message identifies a shot to repair. Read the renderer's output for the
source of an error. Inspect several adjacent frames for movement.

## Frame review

- Keep heads, hands, labels and captions inside the safe area.
- Check silhouette, lighting, color consistency and screen direction.
- Read every title, number and caption. Check for missing glyphs.
- Inspect the beginning and end of transitions, fast motion and close-ups.
- Compare characters and props across cuts. Check vertical framing separately.

## Final delivery

Estimate time from measured frames per second and remaining frames. Reduce
workers if memory is tight. For software rendering use `--gl swiftshader`.
Check the output from FFprobe for video and audio streams and duration.

```sh
ffprobe -v error -show_entries stream=codec_type,duration -of compact out/film.mp4
ffmpeg -i out/film.mp4 -vf fps=1/10,scale=320:-1,tile=6x5 -frames:v 1 build/final_sheet.png
```

Use the actual filename and an approved output path. Review the finished
frames, listen to the opening, transitions and ending, and compare duration
with the shot list. If speech and picture diverge, inspect the source word
timings and the final shot end before rendering again. Return the MP4 path.

## Render settings and timing

Use `--workers N` to limit parallel Chromium processes. The default is
half the available CPU threads, capped at eight and limited by clip length.
Allow roughly 0.6 to 1.5 GB per worker at 1080p and more at 4K. Windows and
macOS can use `--gl auto`. Linux defaults to SwiftShader. JPEG capture with
`--format jpeg` can be about 1.5 times faster for previews.

At 24 fps, multiply duration by 24 to estimate the frame count. The
original 47-second sample took about ten minutes on a two-thread cloud
CPU at 720p. Its rough multipliers were 2 for 1080p, 3.5 for 1440p and 8
for 4K. An eight-core desktop may be three to five times faster. GPU
acceleration helps most with 3D. Measure the actual rate before estimating
a long render. Run long jobs in the background and monitor their output.

For a correction, render the entire project or use
`--from A --to B --out build/fix.mp4` and splice the matching segment
with FFmpeg. Check the cut points, frame rate and soundtrack continuity.

## Contact sheet checklist

- [ ] No missing shots, red error overlays or scene errors in the console.
- [ ] Each image follows its narration and the action lands on the key word.
- [ ] Titles, labels and subtitles use the right font and every glyph appears.
- [ ] Rim light separates figures from the background. No faces are clipped.
- [ ] Characters have support and shadows, consistent outfits and direction.
- [ ] The scene has one to three bright areas and a coherent palette.
- [ ] Every shot has camera motion and appropriate atmosphere.
- [ ] Labels fit the safe area, read on a phone and match the spoken numbers.
- [ ] Vary framing after at most three consecutive shots of the same type.
- [ ] In portrait format, important action stays clear of captions.
- [ ] The voice is clear, effects stay distinct and loudness meets the target.

## Troubleshooting

- **Wrong font or empty squares.** Reinstall the studio's font packages.
  For Cyrillic text check the font files in `node_modules/@fontsource` and
  the corresponding entries in `engine/player.js`.
- **Player failed to boot.** Read the error and inspect `config.json`,
  `story/shots.json` and scene import paths. Check the console for failed
  imports.
- **Black 3D shot.** Try `--gl swiftshader`, inspect Three.js errors and
  check that the initializer returns `{ stage }`.
- **Memory pressure or 4K crash.** Use one or two workers and reduce large
  blur effects.
- **Slow transcription.** Use `--model base`. For a match below 90 percent,
  ask the user to confirm that the script matches the audio.
- **Duration mismatch.** Match `story.duration` to the last shot's end.
  Correct the timing manually or regenerate the draft with permission.
- **PyAV errors.** Check FFmpeg on PATH. The tools decode the audio through
  FFmpeg before transcribing.
- **Windows paths.** Quote paths containing spaces and use the studio's
  Python executable.
