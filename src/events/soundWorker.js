import { SOUNDS } from "./sounds.js";

// Makes the events' sounds away from the page, so a song taking a few
// hundred milliseconds does not stop the picture.
self.onmessage = ({ data: { kind, sampleRate } }) => {
  const samples = SOUNDS[kind].make(sampleRate);

  self.postMessage({ kind, samples }, [samples.buffer]);
};
