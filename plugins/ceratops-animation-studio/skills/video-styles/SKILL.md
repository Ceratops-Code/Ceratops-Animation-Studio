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

## Compare and refine

Use the user's shots. If there are fewer than three, prepare the cast,
one or two frequent locations and the three representative moments.
Sample around 45 percent into each shot. Each row of the grid shows one
style. Ask which to keep.

| Preset | Best suited to |
| --- | --- |
| Ceratops Emerald | Default look with warm light and vivid contours |
| Ember Forge | Drama, danger, history and motivation |
| Arctic Glass | Science and technology with minimal grain |
| Sakura Bloom | Relationships and emotional scenes with soft haze |
| Retro Print | Nostalgia and historical scenes with coarse grain |

For a custom style, copy the nearest entry with a new ID, name and
description. Adjust each mood's `sky`, `key`, `rim`, `wall`, `floor`
and `practical`. Increase blue lift for cooler shadows or red gain for
warmer highlights. Tune RGB gamma, saturation, contrast, vignette, grain
and 3D bloom. Set the UI gold, accent, cream and blueprint colors and
`rimWidth`. Compare both options at the same times.

```sh
node render.mjs --project projects/<slug> --styles custom,emerald --at 2,9,22 --scale 0.5
```

Use the actual ID and times. If a scene ignores a style change, replace
hard-coded colors with `mood()` or `S()` values. A customized working copy
will differ from the original kit's integrity record.
