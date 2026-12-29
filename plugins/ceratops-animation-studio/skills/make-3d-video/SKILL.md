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

## Project layout and source timing

Use `my-film/timeline.js` for timing and `my-film/shots/s1.js` for the
first scene. Place GLB models in `models/`, a WAV or MP3 in `audio/`,
imported clips in `motions/` and rendered files in `out/`. Copy assets
with short English names. Preserve the originals.

For an existing 2D film, look under `ceratops-2d-studio/projects/<slug>/`.
Use `timeline/words.json` for word start and end times and
`story/shots.json` for shot boundaries. If timings are missing, use the
[project preparation skill](../new-video/SKILL.md) or ask for timestamps
for key lines. In `timeline.js` describe the spoken line in `line` and
the visible action and trigger word in `scene`. Cut at a pause when possible.

## Model inspection

The model report lists file sizes, triangle counts and bones. In
`out/check.jpg`, read each row from the original pose through standing,
walking, running, talking and waving. Props appear from four directions.
Use `height: 1.75` to set a character's height. A rigged model faces the
camera using its arm positions. If a prop faces the wrong way, set
`turn` to 90, 180 or -90 degrees. For crowd scenes, aim for 10,000 to
20,000 triangles per character.

If bones are missing, show the user the names and compare the model
report with the aliases in `engine/anim.js`. If the shoulder pulls the
torso or clothing apart, redo the binding with a T-pose that separates
the arms from the torso.

## Scene assignment

For up to three scenes, write the modules directly. For a longer film,
prepare and review one representative scene first. If the user requests
delegation, assign one or two scenes per contributor. Supply the scene
reference, timeline, sample shot and character position and direction at
each cut. Limit changes to the assigned `shots/<id>.js` and any new
`sets/<name>.js`. Keep engine, renderer, timing and other shots intact.
Use one renderer at a time to avoid exhausting GPU memory.

The library includes a night street, a cellar lined with jars and a
bedroom. Build other environments with boxes, cylinders, painted textures,
fog, one key light and details along the borders.

## Review each sheet

- Check for frozen T-poses, floating feet, sinking or sliding.
- Keep the face readable when the character talks and separate the
  silhouette from the background.
- Inspect exposure, cropped subjects and props or beams across faces.
- Synchronize the key action to its spoken word.

Raise scene exposure or set lighting for a dark shot. Move a washed-out
face away from the light or reduce `light`. For sliding, use
`hero.speed('walk') * lt` for travel. A purple frame signals a failed
scene. Find the corresponding error in the renderer output and review
the corrected frames. Use `--res 480` for software-rendered previews.

## External motion

Built-in movements include idle, walk, march, run, gaze, wave and talk.
For a dance, fight or fall, use a compatible clip. With permission,
obtain a binary FBX at 30 fps from Mixamo or a BVH from the CMU motion
capture collection. The user handles account sign-in. Inspect the
license for the intended use. Scan the downloaded motion file, for
example with Windows Defender using
`MpCmdRun.exe -Scan -ScanType 3 -File "<path>"`. Use only motion data.
Review poses after retargeting because the skeletons can differ.
