# Break the narration into shots

Start with the timed words and the draft from `tools/beats.py`. Identify
the question, turning points and resolution. Write the premise and tone
in `story/bible.md`. Give each character a distinct visual detail and
stable colors in `scenes/cast.js`. Describe each setting's main light,
background and recurring props. Plan changes in music at story turns.

For each beat, decide what the viewer must see. Show a concrete action,
an expressive reaction or a diagram. Use a wide shot to establish a new
location before cutting closer. Keep direction consistent across cuts.

In `story/shots.json`, start at zero and make each end the next start.
Place cuts about 0.1 to 0.2 seconds ahead of the next phrase when useful.
Aim for a median shot length of two to three and a half seconds. Hold
longer for detailed diagrams. Split fast actions into shorter shots.
Match the final end to the duration. Label each shot with its line,
action, set, transition, graphics and relevant sound cues.

Preview the plan in five to ten lines. Include the cast, locations, shot
count and strongest visual moment in each section.

## Story worksheet

Read the transcript twice. Identify the person addressed as “you” in a
second-person story. Record recurring characters in a table with ID, role,
outfit, identifying color, personality and common expressions. Use outfit
fields `top`, `color`, `head`, `headColor`, `face`, `legs`, `gloves` and
`kid`. Choose one bright item per recurring character.

For each location record the name, mood, key light, window view, three
to six recognizable props and depth layers from sky to foreground.
Available moods include `day`, `golden`, `dusk`, `night`, `storm`,
`interiorWarm`, `interiorCool` and `void`. Connect recurring motifs to
the story. Frozen drops can signal slowed time, a corner badge can show
a multiplier and a pulse line or color can signal power.

Write each shot with `id`, `start`, `end`, `line`, `scene`, `set`,
`bars`, `in`, `sfx`, `amb` and `notes`. Example scene description.
“Over Jake's blurred shoulder, Max stands at the window in the rain
as the camera slowly pushes in.”

Aim for 15 to 25 shots per minute. Cut fast action every 0.8 to 2 seconds.
Give dialogue and emotional moments four to eight seconds. Add a new
action or camera move before a ten-second hold. A closing hold of about
1.5 seconds is available with `--tail 1.5` when requested. The standard
workflow uses `--tail 0` to match the recording.
