# Sound design

Use Sound for original music by default. For a supplied or generated track,
copy the authorized file into the project's input folder and set
`config.music.file`. The mixer loops or trims the track and fades the end.
For silence, disable music. Use the bundled procedural score only when
explicitly requested or Sound is unavailable.

## Score

Plan contiguous sections in `story/shots.json` under `music`. Change mood
at story turns, often every 30 to 90 seconds. Use `mystery`, `tension`,
`action`, `wonder`, `hopeful`, `sad`, `triumph`, `playful`, `calm`,
`dark` or `epic`. Increase intensity from zero to one for more rhythmic
activity. For the built-in generator, leave the file field empty.

```json
{"music":[{"start":0,"end":30,"mood":"wonder","intensity":0.4}]}
```

## Effects

Use `python audio/sfx.py --list` for available effects. A shot's `at` offset
is relative to its start. Global effects use absolute time `t`. A name can
also be a project-relative audio path. Place accents on visible actions.

```json
{"sfx":[{"at":0.3,"name":"whoosh","gain":-8}],"amb":{"name":"rain","gain":-20}}
```

Match a pop to a graphic, a footstep to ground contact or a riser to a
reveal. Limit simultaneous effects. Use a restrained bed of rain, wind,
city, room tone, murmur or hum. Adjust music and effects in 2 dB steps.
The mixer reduces music by 9 dB and ambience by 5 dB under speech. The
default master target is -14 LUFS. Listen for intelligibility and clipping.
