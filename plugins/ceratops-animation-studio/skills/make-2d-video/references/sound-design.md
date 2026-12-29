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

## Library and cue placement

To audition the built-in score when selected, use
`python audio/music.py --mood tension --intensity 0.7 --dur 20 --out build/test_tension.wav`.
Use `python audio/sfx.py --demo build/sfx_demo` to audition effects.
Confirm the output location. A cue can include `dur`, `seed` and `pitch`.

- Camera and motion effects include `whoosh`, `swish`, `slowmo`,
  `freeze`, `powerup` and `glitch`.
- Graphic accents include `pop`, `blip`, `counter`, `ding`, `shimmer`,
  `flash`, `buzz`, `tick` and `clock`.
- Action and reveal effects include `riser`, `impact`, `stinger`,
  `heartbeat`, `hit`, `kick`, `footstep` and `whistle`.
- Scene sounds include `carpass`, `phonebuzz`, `phonering`, `cheer`,
  `applause`, `murmur`, `rain`, `thunder`, `wind`, `roomtone`,
  `city` and `hum`.

Use a riser one to two seconds before a reveal, followed by an impact or
stinger on the reveal. Use slow motion at the start of a slowdown and
freeze at the instant time stops. Pair a discovery with a ding or shimmer.
Keep at most two simultaneous cues under dialogue.

Start with quiet UI sounds at -16 to -12 dB, ordinary effects at -10 to
-6 dB and dramatic accents at -6 to -3 dB. Loop ambience across most
shots at -28 to -18 dB with 0.4-second fades. The default music gain is
-17 dB relative to narration and the effects gain is -6 dB. Adjust with
`config.music.gainDb` and `config.sfx.gainDb`. Set `config.loudness`
for a different target. Measure the finished audio with FFmpeg.

```sh
ffmpeg -i out/film.mp4 -af ebur128=framelog=quiet -f null -
```
