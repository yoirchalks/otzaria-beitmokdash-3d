const STORAGE_KEY = "mikdash.muted";
const ECHO_SECONDS = 3;

// One sound system for the app: the context browsers allow only after a
// click or key, the court's echo every sound may take some of, and the
// muting kept between visits, with any number of buttons showing it.
export function createAudio() {
  let muted = localStorage.getItem(STORAGE_KEY) === "true";
  let context = null;
  let output = null;
  let dry = null;
  let echo = null;
  const buttons = new Set();
  const waiting = new Set();

  function refresh() {
    const label = muted ? "הפעלת צליל" : "השתקה";

    for (const button of buttons) {
      button.textContent = muted ? "🔇" : "🔊";
      button.title = label;
      button.setAttribute("aria-label", label);
    }
    if (output) output.gain.value = muted ? 0 : 1;
  }

  function createEcho() {
    const { sampleRate } = context;
    const samples = Float32Array.from(
      { length: ECHO_SECONDS * sampleRate },
      (_, i) => (Math.random() * 2 - 1) * Math.exp((-i / sampleRate) * 2.5),
    );
    const convolver = context.createConvolver();

    convolver.buffer = audio.buffer(samples);
    return convolver;
  }

  function unlock() {
    if (!context) {
      context = new AudioContext();
      output = context.createGain();
      output.connect(context.destination);
      dry = context.createGain();
      dry.connect(output);
      echo = createEcho();
      echo.connect(output);
      refresh();
      for (const ready of waiting) ready(context);
      waiting.clear();
    }

    if (context.state !== "running") context.resume().catch(() => {});
  }

  for (const event of ["pointerdown", "click", "keydown"]) {
    window.addEventListener(event, unlock, { capture: true });
  }

  const audio = {
    get context() {
      return context;
    },
    // Calls `ready(context)` once sound is allowed.
    whenReady(ready) {
      if (context) ready(context);
      else waiting.add(ready);
    },
    buffer(samples) {
      const buffer = context.createBuffer(1, samples.length, context.sampleRate);

      buffer.getChannelData(0).set(samples);
      return buffer;
    },
    // Plays `buffer` with `dryLevel` of it straight and `wet` through the
    // echo; returns a stop(fade seconds).
    play(buffer, { dry: dryLevel = 1, wet = 0.5, gain = 1, loop = false, offset = 0 } = {}) {
      if (!context) return () => {};

      const source = context.createBufferSource();
      const level = context.createGain();
      const straight = context.createGain();
      const echoed = context.createGain();

      source.buffer = buffer;
      source.loop = loop;
      level.gain.value = gain;
      straight.gain.value = dryLevel;
      echoed.gain.value = wet;
      source.connect(level);
      level.connect(straight).connect(dry);
      level.connect(echoed).connect(echo);
      source.start(0, offset % buffer.duration);

      let stopped = false;

      return (fade = 0.15) => {
        if (stopped) return;
        stopped = true;

        const now = context.currentTime;

        level.gain.setValueAtTime(level.gain.value, now);
        level.gain.linearRampToValueAtTime(0, now + fade);
        source.stop(now + fade + 0.02);
      };
    },
    // A mute button in `parent`, kept in step with the others.
    muteButton(parent) {
      const button = document.createElement("button");

      button.type = "button";
      button.addEventListener("click", () => {
        muted = !muted;
        localStorage.setItem(STORAGE_KEY, String(muted));
        refresh();
      });
      parent.append(button);
      buttons.add(button);
      refresh();

      return button;
    },
  };

  return audio;
}
