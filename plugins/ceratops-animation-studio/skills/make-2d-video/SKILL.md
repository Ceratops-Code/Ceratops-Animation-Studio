---
name: make-2d-video
description: "Create a complete animated explainer or cartoon from narration, with 2D figures, charts, low-poly 3D scenes, captions, music and MP4 export. Use for a full video without custom GLB characters."
---

# Animate a voiceover

Keep the narration intact and synchronize each shot with the spoken words.
Create fresh scenes for this story. The reaction-time project demonstrates
the API. Use English for captions and on-screen text unless the user requests
another language. Match transcription to the actual speech.

## Production sequence

1. Follow [project setup](../new-video/SKILL.md) for intake, dependencies,
   word timings and the story plan. Work in the copied studio.
2. Build the most frequent sets and three representative shots. Include a wide
   shot with two characters, a close-up and a diagram or 3D shot. Follow
   [style selection](../video-styles/SKILL.md) to show the five looks.
3. Follow [rendering](../render-video/SKILL.md) for the remaining shots, frame
   reviews and preview. Use a deliberate camera move, rim lighting, atmospheric
   detail and a clear distribution of light and shadow. Time graphics with
   `wordTime()` and use `V()` for aspect-dependent values.
4. Follow [sound design](../video-sound/SKILL.md) for the soundtrack and cues.
   Mix after rendering the silent video.
5. Inspect the final video and audio using the
   [delivery checklist](references/render-qc.md). Return the MP4 and its path.

Ask for missing inputs together. Show the style comparison and a preview
before the long render. Use agreed defaults for optional preferences and
wait for required approvals. Keep changes within the requested stages.

## Directing the film

A shot is one continuous piece between cuts. A frame is a single image.
Explain progress in the user's language, using “scene” for a shot.
Estimate completion time from the observed render speed.

The engine draws each frame in HTML Canvas or Three.js. Chromium captures
the result and FFmpeg assembles the video. Preserve every spoken word in
its original order. Show the concrete action while the corresponding line
plays. For an abstract phrase, use a metaphor, diagram or reaction.

Do not ask for a style before there are representative scenes to compare.
Choose the look from the user's own shots. If a choice is optional, use
Emerald as the default. Keep one identifying color per character. For
uncertain framing, choose a close-up for emotion, an insert for an object,
a technical diagram for a mechanism or 3D for a wide space.

Use the [story guide](references/story-breakdown.md) for timing and the
[engine reference](references/engine-api.md) for scene code. Inspect
motion and captions before the full render. Use the
[audio reference](references/sound-design.md)
for score sections, effects and ambience. To preview the sound first,
run `python audio/mix.py --project projects/<slug>` in the working studio
and listen to `build/mix.wav`. Finish with the silent render and mix.
Check the final duration, the soundtrack and a contact sheet sampled at
ten-second intervals. Deliver the MP4 and its location.
