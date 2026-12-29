# Visual direction

Design each scene for its spoken line. Use simple dark figures, clear
silhouettes and a strong light source. Let a single detail identify each
character. Carry the same clothing, color and screen direction across cuts.

## Composition

Use wide views to establish the space, medium views for dialogue and
close-ups for emotions. A figure in a wide shot can occupy 15 to 25 percent
of frame height. Give the foreground, action and background distinct depth.
Anchor sets to `GY = E.H * V(0.8, 0.68)` and `CX = E.W / 2`. Extend walls,
ground and sky beyond the frame to accommodate camera movement.

Build a room from recognizable details such as window light, a floor line
and a few story-specific props. Use soft backgrounds and sharp silhouettes.
Combine a key light, a rim and grounded shadows. Use dust, rain or haze only
when it supports the setting. Keep practical light sources brighter than
the floor. Use colors from `mood()` and `S()`.

## Action

Use `posesAt` and `breathe` for gestures, `walkPose` for steps and `bigFace`
for close-ups. Synchronize speaking with `talkAmount`. Follow a moving
subject, push in for a reveal or drift slowly across a still composition.
Use `layer` for parallax. Derive movement from frame time and seeded random
values. Use a freeze frame to isolate a decisive action.

## Graphics

Time the appearance of a number, chart or label using `wordTime`. Use
`dataCard`, `compareBars`, `meter` and `blueprint` for explanations.
Show one comparison at a time. Reserve space for captions. Avoid tiny
text and unnecessary detail. Preview the actual framing at both aspect
ratios. In vertical shots, stack elements and use `V` for every dimension
that depends on aspect ratio.

## Style continuity

Keep one palette and consistent contrast across scenes. Use the five
presets in the style comparison. For a custom preset, start from an
existing mood and adjust lift, gamma, gain, saturation, contrast, vignette,
grain and bloom. Review the results on the same shots before choosing.
