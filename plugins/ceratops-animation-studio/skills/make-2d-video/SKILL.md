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
