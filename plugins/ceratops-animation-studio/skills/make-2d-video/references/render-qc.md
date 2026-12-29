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
