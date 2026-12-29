# Ceratops Animation Studio visual guide

Use this guide as the visual reference. Design the illustrations for the
current script. Keep the same visual language across the film.

## The look

Use pure black figures from `S().ink`, with round heads, broad limbs and
rounded ends. A fine luminous rim follows the edge facing the light.
Place the figures in dark, cinematic vector sets with flat fills. Give
each shot one strong light source, such as a sunset window, streetlight,
stadium floodlight or monitor. Combine deep violet or blue shadows with
warm amber light, soft glow, floating dust or rain and shallow depth of
field. Blur foreground and background layers. Keep the camera moving
slowly. Use letterboxing, film grain and a vignette.

Identify each recurring character with one colored garment or accessory.
Use minimal faces with white dots or rings for eyes, a simple white mouth
and occasional eyebrows. Break the rhythm with full-frame faces, frozen
particles, glowing counters, animated charts, dark blue technical drawings
and low-poly 3D shots using the same figures and palette. The figures are
simple. The lighting carries the drama.

## Characters

### Anatomy and depth

`drawFigure` builds the head as a circle with radius 26 rig units. The
torso is 15 units wide and the limbs are 11 to 13 units wide. Feet point
slightly forward. Reserve fingers and detailed hands for close inserts.
Draw them as thick rounded capsules. The rig automatically uses black
for the near arm and leg and a dark violet gray `inkFar` for the far pair.

Every lit figure needs rim light. Use
`rim: { color: M.rim, dir: [dx, dy] }`. Point the vector from the figure
toward the light. Use `[0, -1]` for a window or sun behind the figure,
or `[-1, -0.3]` for light from the left. Aim for a width of four to five
pixels at 1080p. The rim separates a dark silhouette from a dark set.

### Wardrobe

Give each recurring character one strong identifying color and keep it
fixed throughout the story. Possible choices include these combinations.

- Red-orange hoodie `#d64a33` or yellow cap `#f2c21a`
- Pink knit hat `#f29ac0` or green cap `#3fb950`
- Blue T-shirt `#3a6ea5` or purple tracksuit `#8a5ad6`
- White coat and round glasses for a scientist
- Black trench coat, hat and sunglasses for a mysterious mentor or
  antagonist, often partially in shadow
- Bright headband for an athlete, or a ponytail or bun for a distinctive
  silhouette

Use `kid: true` for children at 72 percent scale. Background figures and
crowds can stay entirely black.

### Expressions and speech

Draw the face in three-quarter view on the side the figure faces. Change
expressions on meaningful words. Available expressions include
`neutral`, `smile`, `happy`, `joy`, `surprised`, `shocked`, `scared`,
`worried`, `nervous`, `angry`, `determined`, `sad`, `cry`, `smirk`,
`sleepy`, `thinking`, `confused` and `awe`.

Vary the blink cycle per character between 2.5 and 4 seconds. A simple
example is `blink: (t % 3.1) > 3.0`. Animate mouths only for a character's
spoken dialogue. Use `talk: talkAmount(info.globalT, lineStart, lineEnd)`
to follow real word times. Add two or three faint expanding `FX.rings`
around the speaker's head. Keep mouths still during narration.

### Movement and scale

Make the action legible in silhouette. Use
`posesAt(t, [[0, 'stand'], [0.6, 'point']])` with a transition of about
0.3 seconds. Wrap standing or seated poses in `breathe(pose, t, 1, seed)`.
During a time freeze, hold the world still and animate only the protagonist.

Use `walkPose(phase, { run })` with horizontal travel matched to the gait.
Walking covers roughly `160 * s` units per second and running covers
`420 * s`. Use `t * 2 * Math.PI * 0.9` for a walk cycle and a multiplier
of 1.6 for a run. For superhuman speed add `trail: { count: 4, dx: -40 }`.

Use scale 0.8 to 1.2 for wide shots, where the figure occupies roughly
15 to 25 percent of the frame height. Use 1.5 to 1.8 for medium shots.
For an emotional close-up use `bigFace` with a radius of 280 to 360 at
1080p. Place the head a little below center, crop the shoulders at the
bottom and add a crescent of light on the lit side. Plant feet on a
surface with a contact shadow.

## Sets and atmosphere

Use flat shapes and gentle linear gradients. Avoid outlines, photography,
clip art and emoji. Limit texture to floorboards, window frames, blinds
and grids of illuminated windows.

Keep 60 to 75 percent of the frame in dark midtones. Darken the mood's
wall and floor colors with `shade(c, -0.3)` when needed. Add one to three
bright areas, such as windows, lamps, screens, floodlights or sunset.
Stage the black figures against the brightest areas.

Use `layer(g, cam, depth, fn)` for parallax. Arrange the planes as follows.

| Plane | Depth |
| --- | --- |
| Sky | 0.1–0.2 |
| Horizon and hills | 0.3–0.4 |
| Back wall or facade | 0.5–0.6 |
| Floor and props | 0.8–0.9 |
| Characters | 1.0 |
| Soft foreground | 1.5–1.8 |

Use `blurLayer(g, 12, fn, cam, 1.7)` with a blur of 8 to 14 units.
Frame most medium shots with a soft foreground object such as dishes,
foliage, a railing, a crowd or another character's shoulder.

Use large framed windows with a gradient sky, sunset, golden hour or
nighttime city lights. Add a sun or moon glow and occasional blinds.
Night streets can include warm windows, a porch, pools of streetlight,
parked cars and rounded tree silhouettes.

Choose places from the script. Examples include laboratories, cafes,
moonlit bedrooms, kitchens, classrooms, offices, hospitals, locker rooms,
stadiums with crowds and scoreboards, streets, rooftops, sunset docks,
night roads, parks, airports and outer space. Make each set reusable in
`scenes/sets/<name>.js`. Anchor it to `GY = E.H * V(0.8, 0.68)` and
`CX = E.W / 2`. Extend walls, sky and ground beyond the camera's reach.

Add atmosphere in most shots. Use `FX.dust` indoors, `FX.rain` for storms
and nights, `FX.drops` for suspended droplets or bubbles, stars in the
night sky, `FX.lensStreak` across bright sources, `FX.godRays` from a
window or sun and soft bands of fog.

## Light and color

Assign a mood to each setting. `M = mood('night')` provides `sky`,
`ambient`, `key`, `rim`, `wall`, `floor`, `dark`, `practical`, `grass`,
`road` and `fog`. Source colors from the mood, `S()` or the character's
wardrobe so that changing the style affects the complete scene.

Cool the image for tension with `night`, `storm` or `interiorCool`.
Warm it for tenderness or triumph with `golden`, `dusk` or
`interiorWarm`. Use `void` or a blueprint for explanations.

Show the main source and spread its light through the set. Use `glow()`
around it, `FX.pool()` on the floor, `FX.lightCone()` under lamps and
`FX.godRays()` from windows or the sun. The style grades both 2D and 3D
frames. Lift colors the shadows and gain colors highlights. Gamma,
contrast, saturation, vignette and grain affect the image. Bloom is
available in 3D.

## Camera and shot selection

Move the camera in every shot. Push in from `z: 1` to 1.05–1.10, drift
sideways by 20 to 60 units, pull back to reveal a space, tilt by roughly
0.02 radians for unease or use `shake(t, amp)` on impact. Use
`ease.inOut` for smooth moves and `ease.out` for abrupt moves.

Mix these shot types to fit the story. The proportions are approximate.

1. **Establishing view, 10 percent.** Open each new location with small
   figures and a slow push. Consider a 3D view.
2. **Medium two-shot, 25 percent.** Place characters in profile facing
   each other for conversation and action.
3. **Over the shoulder, 10 percent.** Blur the foreground silhouette at
   depth 1.6 and keep the second figure sharp.
4. **Full-frame face, 10 to 15 percent.** Use `bigFace` for reactions,
   discoveries, direct address and dialogue. Darken the blurred set with
   `veil`.
5. **Insert, 10 percent.** Isolate hands, a phone, watch, ball, cup or
   handle against a soft background.
6. **Overhead view or diagram, 5 percent.** Show a table from above with
   a dashed trajectory and a time label.
7. **Time freeze, one to three per film.** Hold airborne particles, cool
   the palette and display a multiplier such as 100x. Add slow rings and
   camera rotation. Enter with `flash` and the `freeze` sound.
8. **3D orbit or fly-through, roughly once per minute.** Use the 3D kit
   for stadiums, streets and halls.
9. **Data card.** Animate a number as the narrator says it.
10. **Blueprint.** Explain a mechanism on a dark blue grid with light
    blue lines, gold accents and timed labels.
11. **Title.** Place luminous uppercase type over a wide cinematic shot,
    often directly after the opening hook.
12. **End screen.** Use an italic serif question, a comment bubble, a
    subscribe button and a lineup of the cast.

Use `wide` bars for the default 2:1 frame. Use `scope` for a 2.39:1
dramatic title, freeze, climax or tense close-up. Select `none` for
full-frame graphics. Let the bars move smoothly between shots.

## Editing and transitions

Use hard `cut` transitions for at least 80 percent of edits. Use `flash`
for freezes, superpowers and discoveries. Use `dip` to black for a jump
in time or a new chapter. Use `fade` for tender scenes, sleep and titles.
A `whip` connects energetic location changes. A `zoom` enters an
explanation. Preserve clothing, screen direction and the geometry of
the set. A character on the left should keep looking toward the right
throughout a conversation.

## Graphics and typography

Use Fredoka Bold for glowing uppercase titles and large lines with generous
tracking. Use Nunito Black for numbers and labels. Use Playfair Display
Black Italic for the final question. The engine uses Nunito Black when
Fredoka lacks the required glyphs. Check the actual language for overflow.

Use `S().ui.gold` for headline numbers, `ui.accent` for urgent values,
`ui.cream` for labels and `ui.blueprint` for technical drawings.

- Use `titleCard` for titles, `bigLine` for questions and `badge` for
  multipliers or day counters.
- Use `readout` for a value such as “Normal 0.25 s” and `dataCard` for a
  heading, counter and animated curve.
- Use `compareBars`, `dimension` with arrows and units, `callout` and
  `meter` for comparisons and measurements.
- Use `blueprint` with `lineFigure`, then `bubble`, `endScreen` and
  `captions` where appropriate.

Time every spoken number or measurement with `wordTime()`. Keep one or
two short labels visible at a time. Reserve full sentences for the title,
question or closing screen. Bring graphics in with `ease.outBack` and a
`pop` or `blip`. Fade them before the cut.

## Story rhythm

For a hypothetical story, use only the beats present in the script.
Open with a dramatic moment, often a freeze. Show the title, ordinary
life and the discovery. Escalate with concrete numbers, introduce a cost
or reversal, reach the climax and resolve it. Use a blueprint to examine
the science behind the premise. Finish with a question and invitation.
For documentaries, history and explainers, let the characters act out
examples, data cards carry figures and diagrams explain mechanisms.

## Avoid these mistakes

Avoid photorealism, gradients on figures, thick outlines, photos, emoji,
clip art and plain white backgrounds except during flashes. Keep camera
motion, rim light on lit figures and grounded feet. Avoid lip movement
during narration, walls of text and more than four sharp characters at
once except in crowds. Use thirds for composition except in a full-face
close-up. Preserve wardrobe and use the palette tokens. Use `rng(seed)`
and time `t` instead of `Math.random()` or `Date.now()` in scene logic.

## Vertical 9:16

The logical canvas is 1080 by 1920 when `E.vertical` is true. Use
`V(landscape, vertical)` for format-dependent placement and size.

- Favor medium and close shots. Stack the sky, building and ground
  vertically in wide views. Put figures in the middle third.
- Keep faces and labels inside the central 900 by 1500 area, away from
  platform controls. Captions sit near 79 percent of the height.
- Stack diagrams vertically, such as eye above brain above hand. Raise
  data cards and enlarge text. The UI helpers already use `V()`.
- Default to `none` for bars. Use `scope` for thin bars. Place the ground
  at `E.H * 0.68` and keep figures above captions. Disable captions for
  titles and end screens if they duplicate visible text.
- Render a vertical contact sheet before delivery. A landscape layout
  can crop a character when the aspect ratio changes.
