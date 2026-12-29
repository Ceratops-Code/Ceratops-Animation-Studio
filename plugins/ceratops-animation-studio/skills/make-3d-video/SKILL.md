---
name: make-3d-video
description: "Animate rigged GLB characters or simple placeholders in a 3D film using Three.js. Create scenes and camera moves, check rigs, preview motion and export an MP4."
---

# Animate 3D characters

Ask for the model folder, character assignments, story and optional voiceover.
Use [character design](../tripo-characters/SKILL.md) if the user needs models.
Use placeholders for a draft when models are unavailable. Default to 16:9,
24 fps, a 720p preview and a 1080p final. A silent film can follow a script.

## Prepare the film

Follow [setup](../make-2d-video/references/install.md). Work inside the
copied 3D studio. Use an unused project directory and copy assets into
`models/`, `audio/` and `motions/` with permission. Reuse an existing
2D project's narration and timing when available. Read the
[scene guide](references/scenes.md) and the sample timeline and shots.

Create `timeline.js` and run `node render.mjs --project my-film --check`
when GLBs are present. Inspect `out/check.jpg` for size, front orientation,
skin deformation and joint movement. Set height in meters and rotate props
with `turn`. A humanoid needs a rig. Rerun rigging if limbs pull the torso
or clothing apart. Simplify models over 60,000 triangles or 40 MB and
export without Draco or meshopt compression.

## Compose and review

Use contiguous two- to five-second shots. Give each one action and a clear
camera move. Alternate wide, medium and close shots. Present the storyboard
for approval. Write one module per shot under `shots/`. Inspect key moments
before rendering the whole film.

```sh
node render.mjs --project my-film --sheet 12
node render.mjs --project my-film --stills 2.1,2.4,2.7
node render.mjs --project my-film --range 2-5 --video
node render.mjs --project my-film --video --res 1080
```

Use `--shots s1,s2` for a focused review. For custom movement, use a
user-provided or authorized FBX, BVH or GLB motion clip. Check its license
and scan downloaded files before use. Follow the retargeting instructions
in the scene guide.

Set `voice` in the timeline or pass `--audio <path>`. Use
[sound design](../video-sound/SKILL.md) for additional cues. Inspect the
timestamped MP4 in `out/` for visible errors, duration and audio.
