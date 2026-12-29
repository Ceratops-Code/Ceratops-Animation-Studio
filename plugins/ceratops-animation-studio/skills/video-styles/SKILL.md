---
name: video-styles
description: "Compare or change visual styles for an animated 2D project. Preview Emerald, Ember, Arctic, Sakura and Retro on the same scenes."
---

# Choose a visual style

Use the current project in the copied 2D studio. Follow
[setup](../make-2d-video/references/install.md) for file permissions.
Read the [visual guide](../make-2d-video/references/style-bible.md).

Select three representative moments from the user's scenes. Include a wide
shot, a face close-up and an information graphic or 3D moment. Prepare missing
shots with the [engine API](../make-2d-video/references/engine-api.md).

```sh
node render.mjs --project projects/<slug> --styles emerald,ember,arctic,sakura,retro --at <t1>,<t2>,<t3> --scale 0.5
```

Inspect and show `build/styles/style_grid.png`. Describe each option briefly.

- Emerald uses forest shadows, warm gold and lime edges.
- Ember uses charcoal, crimson and copper.
- Arctic uses icy teal, white light and a blue rim.
- Sakura uses plum shadows, pink skies and peach light.
- Retro uses faded teal, mustard and printed grain.

Record the chosen style in `config.json`. For a custom look, add a distinct
entry to `STYLES` in the working copy's `engine/styles.js`. Adjust moods
and grading, then compare it with the closest preset before saving the choice.
