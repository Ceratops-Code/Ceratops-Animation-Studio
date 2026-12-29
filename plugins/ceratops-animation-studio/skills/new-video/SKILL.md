---
name: new-video
description: "Start a narrated 2D animation project, import timed subtitles or transcribe a voiceover, then write a storyboard and shot plan."
---

# Start a video

Ask once for missing inputs. Require the voiceover. Offer an optional script,
title, aspect ratio, resolution, captions, music and sound effects. Default
to 16:9, 1080p, 24 fps, Emerald, original music through Sound and effects.
Use captions by default for 9:16. Support 720p, 1080p, 1440p and 2160p.

## Prepare the project

Follow the [studio setup](../make-2d-video/references/install.md). Agree on
output paths and obtain permission before installing dependencies, downloading
models or replacing files. Use the studio Python environment for all commands.
Work in the copied 2D studio and choose a new ASCII project slug.

```sh
python tools/new_project.py --name <slug> --voice "<voice-file>" --title "<title>" --aspect 16:9 --resolution 1080p
```

Use the chosen settings. Add `--script "<script-file>"` and `--captions` when
applicable. The tool copies inputs to `projects/<slug>/input/`.

## Time the narration

- For SRT, VTT, JSON or timestamped TXT, run
  `python tools/parse_script.py --project projects/<slug> --script projects/<slug>/input/script.<ext>`.
  JSON supports segments or timed words. Text can use `[00:12.5] Text`.
- For plain text, run
  `python tools/transcribe.py --project projects/<slug>
  --script projects/<slug>/input/script.txt --lang en --model small`.
  Preserve exact wording. Flag a match below 90% for review.
- With no script, run
  `python tools/transcribe.py --project projects/<slug> --lang en --model small`.
  Use the actual language code. Choose `base` for speed or `large-v3` for
  difficult audio.

Check `timeline/transcript.txt` against the recording. Generate a draft with
`python tools/beats.py --project projects/<slug> --tail 0`. Use `--force`
only with approval to replace the existing shot plan.

## Plan the story

Read the [visual guide](../make-2d-video/references/style-bible.md) and
[story guide](../make-2d-video/references/story-breakdown.md). Write
`story/bible.md`, `scenes/cast.js` and `story/shots.json` in the project.
Describe the story, recurring characters, sets, lighting, visual motifs and
music. Give each shot a concrete action and contiguous timing. Present the
plan in five to ten lines. Stop here for a planning request. For a full film,
continue to [style selection](../video-styles/SKILL.md).

## Input formats and handoff

For timed JSON use an array of `{start,end,text}` segments, a
`segments` collection or a `words` collection. Timed text can use
`00:12 - 00:15 Text` or `00:00:12,500 --> 00:00:15,000 Text`.
If a text file has no timecodes, align it with the recording using the
plain-text workflow. For other languages, set the corresponding Whisper
language code. Check that the transcript reads naturally and its end
is close to the audio duration.

Use a memorable piece of clothing for each character. Record each set's
window view, props and lighting. Specify transitions, bars, effects and
ambience where needed. Explain the next step in plain language and offer
the style comparison when the user asked for planning only.
