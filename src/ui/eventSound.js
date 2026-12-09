import { SOUNDS } from "../events/sounds.js";
import SoundWorker from "../events/soundWorker.js?worker&inline";

// Plays an event's sounds (see ctx.sound in events/stage.js) as the event
// plays: a one-shot when its moment is passed while playing, a loop while
// the event plays inside its span. Dragging or pausing silences them.
export function createEventSound(audio) {
  const buffers = new Map();
  const loops = new Map();
  const shots = new Set();
  let worker = null;
  let triedWorker = false;
  let cues = [];

  function made(kind, samples) {
    buffers.set(kind, audio.buffer(samples));
  }

  // Made on the page instead, if the worker cannot run.
  function makeHere(kind) {
    setTimeout(() => made(kind, SOUNDS[kind].make(audio.context.sampleRate)), 0);
  }

  function startWorker() {
    try {
      worker = new SoundWorker();
      worker.onmessage = ({ data }) => made(data.kind, data.samples);
      worker.onerror = () => {
        worker = null;
        for (const [kind, buffer] of buffers) if (!buffer) makeHere(kind);
      };
    } catch {
      worker = null;
    }
  }

  function request(kind) {
    if (buffers.has(kind)) return;

    buffers.set(kind, null);
    if (worker) worker.postMessage({ kind, sampleRate: audio.context.sampleRate });
    else makeHere(kind);
  }

  function prepare() {
    audio.whenReady(() => {
      if (!triedWorker) {
        triedWorker = true;
        startWorker();
      }
      for (const cue of cues) request(cue.kind);
    });
  }

  function play(cue, offset = 0) {
    const buffer = buffers.get(cue.kind);

    if (!buffer) return null;

    const { loop = false, wet = 0.5 } = SOUNDS[cue.kind];

    return audio.play(buffer, { loop, wet, dry: 1, gain: cue.gain, offset });
  }

  function silence(fade) {
    for (const stop of loops.values()) stop(fade);
    loops.clear();
    for (const stop of shots) stop(fade);
    shots.clear();
  }

  return {
    setCues(list = []) {
      silence(0.3);
      cues = list;
      prepare();
    },
    // From `before` to `t` seconds of the event; `playing` if it moved on
    // by itself rather than by a drag or a step.
    update(before, t, playing) {
      if (!playing) {
        if (loops.size || shots.size) silence(playing === false ? 0.4 : 0.1);
        return;
      }

      for (const cue of cues) {
        if (SOUNDS[cue.kind].loop) {
          const inside = t >= cue.from && t < cue.to;
          const stop = loops.get(cue);

          if (inside && !stop) {
            const started = play(cue, t - cue.from);

            if (started) loops.set(cue, started);
          } else if (!inside && stop) {
            stop(0.8);
            loops.delete(cue);
          }
        } else if (before < cue.from && cue.from <= t) {
          const stop = play(cue);

          if (stop) {
            shots.add(stop);
            setTimeout(() => shots.delete(stop), (buffers.get(cue.kind).duration + 1) * 1000);
          }
        }
      }
    },
    stop() {
      silence(0.4);
      cues = [];
    },
  };
}
