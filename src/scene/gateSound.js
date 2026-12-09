import { SWING_SECONDS, openness } from "../dailySchedule.js";

// The Heichal's great gate was heard opening as far as Jericho (Tamid 3:8),
// so it is equally loud wherever one stands. What it sounded like is
// reconstruction: the bolt drawn back (Tamid 3:7), the leaves groaning on
// their hinges, and the thud as they come to rest.
const SECONDS = 4.5;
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

// Sounds when the gate on view begins to open, with a button in `panel` to
// mute it.
export function createGateSound(panel, dayNight, audio) {
  const button = audio.muteButton(panel);
  let recording = null;
  let sounding = false;
  let gate = null;
  let wasShut = false;

  audio.whenReady((context) => {
    recording = audio.buffer(synthesizeGate(context.sampleRate));
  });

  function play() {
    if (!recording || sounding) return;

    sounding = true;
    audio.play(recording, { dry: 0.6, wet: 0.9 });
    setTimeout(() => (sounding = false), recording.duration * 1000);
  }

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
