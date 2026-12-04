import { SWING_SECONDS, openness } from "../dailySchedule.js";

// The Heichal's great gate was heard opening as far as Jericho (Tamid 3:8),
// so it is equally loud wherever one stands. What it sounded like is
// reconstruction: the bolt drawn back (Tamid 3:7), the leaves groaning on
// their hinges, and the thud as they come to rest.
const SECONDS = 4.5;
const ECHO_SECONDS = 3;

const STORAGE_KEY = "mikdash.muted";

// Resonances of the leaves: [Hz, ring time in seconds, level].
const RESONANCES = [
  [74, 0.09, 1],
  [163, 0.06, 0.8],
  [347, 0.035, 0.5],
  [610, 0.02, 0.3],
];

export function synthesizeGate(sampleRate) {
  const samples = new Float32Array(Math.ceil(SECONDS * sampleRate));

  // The hinges catch and slip; every slip knocks the leaves.
  const slips = new Float32Array(samples.length);

  for (let time = 0.35; time < SWING_SECONDS; ) {
    const progress = time / SWING_SECONDS;
    const strength = Math.sin(Math.PI * progress) ** 0.5;

    slips[Math.floor(time * sampleRate)] =
      strength * (0.6 + 0.4 * Math.random());

    const rate = 24 + 30 * Math.sin(Math.PI * progress) + 5 * Math.sin(time * 9);
    time += (0.85 + 0.3 * Math.random()) / rate;
  }

  for (const [frequency, ring, level] of RESONANCES) {
    const decay = Math.exp(-1 / (ring * sampleRate));
    const turn = 2 * decay * Math.cos((2 * Math.PI * frequency) / sampleRate);
    const gain = level * Math.sin((2 * Math.PI * frequency) / sampleRate);
    let last = 0;
    let beforeLast = 0;

    for (let i = 0; i < samples.length; i++) {
      const value = gain * slips[i] + turn * last - decay * decay * beforeLast;

      samples[i] += value;
      beforeLast = last;
      last = value;
    }
  }

  function thud(start, frequency, ring, level) {
    const first = Math.floor(start * sampleRate);

    for (let i = first; i < samples.length; i++) {
      const time = (i - first) / sampleRate;
      const knock = (Math.random() * 2 - 1) * Math.exp(-time / 0.012) * 0.3;
      const boom =
        Math.sin(2 * Math.PI * frequency * time) * Math.exp(-time / ring);

      samples[i] += level * (boom + knock);
    }
  }

  thud(0, 120, 0.07, 0.8);
  thud(0.18, 95, 0.08, 0.6);
  thud(SWING_SECONDS, 52, 0.35, 1.6);

  const peak = samples.reduce((max, v) => Math.max(max, Math.abs(v)), 0);

  return samples.map((value) => value / peak);
}

function createBuffer(context, samples) {
  const buffer = context.createBuffer(1, samples.length, context.sampleRate);

  buffer.getChannelData(0).set(samples);
  return buffer;
}

function createEcho(context) {
  const { sampleRate } = context;
  const samples = Float32Array.from(
    { length: ECHO_SECONDS * sampleRate },
    (_, i) => (Math.random() * 2 - 1) * Math.exp((-i / sampleRate) * 2.5),
  );
  const echo = context.createConvolver();

  echo.buffer = createBuffer(context, samples);
  return echo;
}

// Sounds when the gate on view begins to open, with a button in `panel` to
// mute it.
export function createGateSound(panel, dayNight) {
  const button = document.createElement("button");

  button.type = "button";
  panel.append(button);

  let muted = localStorage.getItem(STORAGE_KEY) === "true";
  let context = null;
  let output = null;
  let recording = null;
  let sounding = false;
  let gate = null;
  let wasShut = false;

  function refresh() {
    const label = muted ? "הפעלת צליל" : "השתקה";

    button.textContent = muted ? "🔇" : "🔊";
    button.title = label;
    button.setAttribute("aria-label", label);
    if (output) output.gain.value = muted ? 0 : 1;
  }

  // Browsers allow sound only once the user has clicked or pressed a key.
  function unlock() {
    if (!context) {
      context = new AudioContext();
      output = context.createGain();
      output.connect(context.destination);

      const dry = context.createGain();
      const wet = context.createGain();

      dry.gain.value = 0.6;
      wet.gain.value = 0.9;
      dry.connect(output);
      wet.connect(createEcho(context)).connect(output);

      recording = {
        buffer: createBuffer(context, synthesizeGate(context.sampleRate)),
        outputs: [dry, wet],
      };
      refresh();
    }

    if (context.state !== "running") context.resume().catch(() => {});
  }

  for (const event of ["pointerdown", "click", "keydown"]) {
    window.addEventListener(event, unlock, { capture: true });
  }

  function play() {
    if (!context || sounding) return;

    const source = context.createBufferSource();

    source.buffer = recording.buffer;
    for (const node of recording.outputs) source.connect(node);
    source.onended = () => (sounding = false);
    sounding = true;
    source.start();
  }

  button.addEventListener("click", () => {
    muted = !muted;
    localStorage.setItem(STORAGE_KEY, String(muted));
    refresh();
  });

  refresh();
  button.hidden = true;

  return {
    // The hours of the great gate in the model on view, if it has one.
    setGate(hours = null) {
      gate = hours;
      wasShut = false;
      button.hidden = !gate;
    },
    update() {
      if (!gate) return;

      const hours = dayNight.getHours();
      const shut = openness(hours, gate) === 0;

      // Not when the clock is put back to while it was being shut.
      if (wasShut && !shut && hours < gate.closes) play();
      wasShut = shut;
    },
  };
}
