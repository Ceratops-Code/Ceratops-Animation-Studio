# 2D engine API

The player imports JavaScript modules under `scenes/` except files starting
with an underscore. Use absolute imports for engine modules and relative
imports for project assets. Each project stores its inputs, timeline,
story, scenes, build files and final output in separate directories.

## Studio layout

```text
ceratops-2d-studio/
  render.mjs  player.html  package.json
  engine/  core.js styles.js rig2d.js fx2d.js ui2d.js three-kit.js player.js
  tools/   doctor.py verify_kit.py new_project.py transcribe.py
           parse_script.py beats.py common.py
  audio/   dsp.py sfx.py music.py mix.py
  examples/reaction-time/
  projects/<slug>/
    config.json  input/  timeline/
    story/shots.json  story/bible.md
    scenes/cast.js  scenes/sets/  scenes/shots/
    build/  sheets/  stills/  styles/  parts/
    out/<title>.mp4
```

## Configuration

```text
{ title,
aspect: "16:9"|"9:16",
resolution: "720p"|"1080p"|"1440p"|"2160p",
fps: 24,
style: "emerald",
voiceover,
script,
duration,
captions: bool,
captionStyle?: {y,size,max},
bars: null|"wide"|"scope"|"none"|number,
fadeIn: 0.5,
fadeOut: 0.8,
music: {enabled,
gainDb,
file?,
seed?,
key?},
sfx: {enabled,
gainDb},
loudness: -14 }
```

## Story format

The example shows one entry from a longer timeline. Use an actual transition
name in `in.type`. The choices are `cut`, `fade`, `dip`, `dipWhite`,
`flash`, `whip` and `zoom`.

```json
{ "title": "…", "duration": 312.4,
  "shots": [ { "id": "s001", "start": 0, "end": 3.4, "line": "Narration", "scene": "Visible action", "set": "cafe",
               "bars": null, "in": {"type": "cut", "dur": 0.4, "dir": 1},
               "sfx": [{"at": 0.4, "name": "buzz", "gain": -10}], "amb": {"name": "murmur", "gain": -26},
               "params": {}, "vignette": true, "captions": true, "notes": "" } ],
  "music": [ {"start": 0, "end": 42, "mood": "mystery", "intensity": 0.4} ],
  "sfx": [ {"t": 120.5, "name": "impact", "gain": -6} ] }
```

## Shot modules

```js
import { E, V, registerShot, mood, layer, blurLayer, veil, ease, prog, key, wordTime, talkAmount } from '/engine/core.js';
import { drawFigure, POSES, posesAt, breathe, walkPose, bigFace, headPos } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';  import * as UI from '/engine/ui2d.js';
import { lab } from '../sets/lab.js';  import { MAX, DOC } from '../cast.js';

registerShot('s013', { draw(g, t, info) {
  const cam = { z: 1 + 0.06 * ease.inOut(t / info.dur), x: -30 };
  const { GY, M } = lab(g, t, cam);
  layer(g, cam, 1, g => drawFigure(g, { x: E.W/2 - 40, y: GY, s: 1.4, facing: -1, outfit: DOC,
        pose: breathe(posesAt(t, [[0, 'stand'], [0.4, 'point']]), t), expr: 'smile', rim: { color: M.rim, dir: [0, -1] } }));
  FX.dust(g, t);
}});
registerShot('s008', { kind: '3d',
  init(T, info) { const st = T.stage({ mood: 'golden' });  return { stage: st }; },
  draw(s, t, info, T) { T.orbit(s.stage.camera, t, { target: [0, 1, 0], radius: 6, height: 2.5, from: -0.8, to: 0.3, dur: info.dur }); },
  overlay(g, t, info, s) {  } });
```

The draw callback receives a canvas context, local time in seconds and
`info` with duration, global time, progress, narration and shot parameters.
Initialize a 3D stage once and draw it per frame. Use overlay for 2D graphics.

## Function index

Use logical coordinates of 1920 by 1080 for landscape and 1080 by 1920
for portrait. The engine context `E` provides width, height, pixel scale,
frame rate, orientation, configuration, words and shots. Use `V(h, v)`
to choose the landscape or portrait value.

```text
E V(h, v) clamp lerp prog ease{linear,in,out,inOut,sine,outBack,outElastic} key(t, [[t,v],…], ease) mixVal rng(seed) noise(x, seed) shake(t, amp, freq, seed) talkAmount(globalT, from, to) wordTime(word, afterGlobalT) rgb css mix alpha shade mood(name) S() setStyle rr seg poly circle ring linGrad radGrad glow fillRect backdrop veil text measure FONTS layer(g, cam, depth, fn) blurLayer(g, amount, fn, cam?, depth?) registerShot getShot

drawFigure(g, {x, y, s, facing, pose, rot, outfit, expr, talk, blink, look:[x,y], rim:{color, dir, w}, dim, alpha, prop, shadow, trail}) POSES.{stand, relaxed, talk, explain, point, pointUp, wave, cheer, handsOnHead, crossArms, think, shrug, holdFront, phone, reach, sad, facepalm, ready, crouch, sit, sitBack, kneel, lie(+rot), dive(+rot), kick, jump, fall} posesAt, blendPose, breathe, walkPose(phase, {run}) face(g, x, y, r, {expr, talk, blink, look, front}) bigFace(g, cx, cy, r, {outfit, expr, talk, blink, look, rimColor, rimSide, tilt}) headPos(o) → [x, y, r] soccerBall(g, x, y, r, rot) phone, ball, paper, cup, paddle, pointer, tablet, flashlight top: hoodie|labcoat|trench|jersey|tshirt|suit|dress|tracksuit|none, color, color2, legs, head: cap|capBack|beanie|fedora|headband|visor|hood|ponytail|bun|curly|spiky|none, headColor, face: glasses|sunglasses, gloves, number, kid {...POSES.sit, hF:[34,-188]}

rain drops dust snow stars fog sun moon godRays lightCone pool lensStreak sparkle lightning speedLines rings skyline hills clouds tree pine lampPost windowFrame facade door chair stool counter screen bed clock floorLines crowd

titleCard bigLine badge readout callout dimension dataCard compareBars meter blueprint bpStroke lineFigure bubble endScreen captions endScreen button

T.stage({mood, fov, fog:[near, far], sky, keyPos, keyIntensity, ambient, bloom}) {scene, camera, composer, sun, add(...objs), render(), dispose()} box cyl cone sphere plane ground(w, d, color, tex) planks tiles windowPane(w, h, {glowColor, cols, rows, power, interior}) shaft(w, len, color, opacity) building(w, h, d, {color, win, lit}) tree3D pine3D crowd3D({rows, perRow, width, step, rise, colors}) figure3D(outfit, {rim, pose, s}) → .setPose(pose) mat basic canvasTex orbit(camera, t, {target, radius, height, from, to, dur}) dolly(camera, t, [[t, {pos, look, fov}], …])
```

The rig supports custom poses with eleven points. Copy a preset before
changing a joint, for example `{...POSES.sit, hF:[34,-188]}`. The
`endScreen` button defaults to “Subscribe”.

The 3D toolkit uses meters. A figure stands approximately 1.7 meters tall
and faces positive x. The player applies the same color grade, grain and
bars to 3D frames. Keep the floor dark and let windows and lights supply
the brightest highlights.
