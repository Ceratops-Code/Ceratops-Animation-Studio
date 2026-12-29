// Shot times are in seconds from the start of the film. Each scene lives in shots/<id>.js.
export const FILM = {
  fps: 24,
  // Set the narration path here, for example audio/voice.wav.
  voice: null,
  shots: [
    { id: 's1', start: 0, end: 3, line: 'Robots march down the street at night.', scene: 'Robots march toward the camera under a drone with a red spotlight.' },
    { id: 's2', start: 3, end: 6, line: 'Someone is waiting for you in the cellar.', scene: 'Grandma waves in the cellar, then speaks.' },
  ],
};
