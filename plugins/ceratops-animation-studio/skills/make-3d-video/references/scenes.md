# 3D scene modules

Use meters. Positive x points right, y up and z toward the camera. A character
faces positive z. Use absolute imports under `/engine/`, `/sets/` and `/project/`.

## Timeline

```js
export const FILM = {
  fps: 24,
  voice: 'audio/voice.wav',
  shots: [
    { id: 's1', start: 0, end: 3.2, line: 'Narration', scene: 'Visible action' },
    { id: 's2', start: 3.2, end: 6, line: '...', scene: '...' },
  ],
};
```

## Shot module

The character enters a bedroom, stops after 1.2 seconds, turns toward
the camera, waves and speaks. Set `voice` to `null` for a silent film.

```js
import { THREE, makeHero, shotCam, yawTo, ease, prog } from '/engine/lib.js';
import { buildRoom } from '/sets/room.js';

export default { async init({ start, end }) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(34, 16 / 9, 0.1, 50), D = end - start;
  buildRoom(scene, { lamp: 1 });
  const hero = await makeHero('robot', { height: 1.8, eyes: true, dummy: 'robot' });
  scene.add(hero.obj);
  const v = hero.speed('walk'), stop = 1.2;

  return { scene, camera, fadeIn: 0.3, exposure: 1.3, bloom: { strength: 0.5 }, update(lt, t) {
    hero.obj.position.set(-1.6 + v * Math.min(lt, stop), 0, -0.8);
    const turn = ease.inOut(prog(lt, stop, stop + 0.4));
    hero.obj.rotation.y = Math.PI / 2 * (1 - turn) + yawTo(hero.obj.position, camera.position) * turn;
    hero.pose('walk', lt, {
      mix: ['idle', lt, prog(lt, stop - 0.15, stop + 0.2)],
      wave: prog(lt, 1.5, 1.8) * (1 - prog(lt, 2.6, 2.9)),
      talk: prog(lt, 2.6, 3.0),
    });
    shotCam(camera, ease.inOut(prog(lt, 0, D)), [[0.2, 1.5, 2.8], [0.2, 1.5, 1.9]], [[-0.3, 1, -0.8], [0, 1.2, -0.8]], lt);
  } };
} };
```

## Imported motion

```js
import { loadMotion, retarget } from '/engine/retarget.js';
const src = await loadMotion('/project/motions/dance.fbx');
hero.addClip('dance', retarget(src, hero, { from: 0, to: 4, inPlace: true }));
hero.pose('dance', lt);
```

## Motion and camera

Use local time `lt` and global time `t` in seconds. Load assets once in
`init` and derive each frame from time in `update`. Use seeded `rng` for
variation. Return optional fades in seconds, exposure and bloom settings.

- `makeHero` loads a new instance from `models/`. Set height, eyes, turn
  and the fallback figure. Move `hero.obj`. Check `hero.real` before delivery.
- `makeProp` loads an unrigged object. Set width or height and rotation.
- Use `hero.pose` with idle, walk, march, step, run, tpose or wake. Multiply
  speed and time by the same factor to keep planted feet stable. Stagger
  time in a crowd, or keep it synchronized for a parade.
- Blend a second pose with `mix`. Set `look` in degrees, `wave` with `hand`
  and `talk` from zero to one. Talk animates gestures and head movement.
  Use medium shots for characters without facial bones.
- Retarget imported clips in `init`. Use `inPlace: false` to retain travel.
  Imported clips loop independently of procedural gesture layers.

## Sets and lighting

Use `buildStreet` for a night street, `buildRoom` for a bedroom and
`buildCellar` for a cellar. Call the cellar's `set.update(lt)` to swing
the bulb. Keep the camera inside interior walls. Use `shotCam` to move
between camera and target positions. Aim a `makeBeam` spotlight each frame.
Use `glowSprite`, `canvasTex` and `envMap` for lighting and reflections.

## Rendering

Use `--check` to inspect models, `--sheet 12` for a contact sheet and
`--stills 1.2,3.5` for individual frames. Use `--video` for MP4 and
`--serve` for a local browser preview. Options include `--res 480`,
`--fps 24`, `--range 2-5`, `--shots s1,s3` and `--audio <path>`.

## Scene coordinates and effects

The street follows z with a road from x = -7 to 7. Change the seed to
vary the houses. The cellar spans x = -2.4 to 2.4 and z = -3 to 3.2
with a ceiling at 2.75. The bedroom spans x = -2.6 to 2.6 and z = -2.4
to 3. Set `lamp: 0` for moonlight only. For an indoor medium shot start
at z near 2 with a field of view of 32 to 38 degrees.

Use `prog(lt, a, b)` for a clamped progress value and `ease.inOut`,
`ease.out`, `ease.in` or `ease.outBack` for smoothing. `yawTo(a, b)`
turns a character toward a target. Use `beam.aim(start, end)` each frame.
A color such as `new THREE.Color(8, 0.3, 0.2)` produces a strong glow.
Paint repeatable textures with `canvasTex(w, h, draw, [x, y])` and use
`envMap('night')` or `envMap('warm')` for metal reflections.

Set `eyes: true` for glowing red eyes or specify `color`, `size`, `dx`,
`up` and `fwd` relative to the head bone. Use `hero.head` for the head
and `prop.size` for object dimensions. Prop origins are centered. Use
`dummy: 'robot'` or `dummy: 'human'` for missing characters.

The wake motion blends the initial pose into idle over 0.9 seconds.
Positive look angles turn toward the character's left shoulder and down.
Use `hand: 'L'` for a left-handed wave. Use `mix: ['run', lt, weight]`
to blend in a second movement. Imported motions support FBX, BVH and GLB.

Start with stills and sheets. Render a 720p draft before a 1080p final.
Use absolute timeline times for individual stills. Shot selection limits
the frames and audio to the selected intervals.
