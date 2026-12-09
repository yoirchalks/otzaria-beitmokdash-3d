// The sounds of the events, made from nothing but numbers so the plugin
// needs no recordings and no network. Each kind returns one channel of
// samples at `sampleRate`, its loudest point at PEAK.
//
// What is sourced is which instrument sounds and when (each event's own
// sources); how it sounded is reconstruction: the pitch of the trumpets,
// the tunes and the mode of the Levi'im's song, the sound of the magrefah.
// Loops (`loop: true`) are made so their end runs into their start.

const TAU = 2 * Math.PI;
const PEAK = 0.8;

// The same "random" sound each time.
function seeded(seed) {
  let state = seed >>> 0 || 1;

  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;

    return (state >>> 0) / 4294967296;
  };
}

const pitch = (base, semitones) => base * 2 ** (semitones / 12);

function normalize(samples) {
  let peak = 0;

  for (const value of samples) peak = Math.max(peak, Math.abs(value));
  if (peak > 0) for (let i = 0; i < samples.length; i++) samples[i] *= PEAK / peak;

  return samples;
}

// Draws into `seconds` of samples plus a tail, then folds the tail over the
// start, so the loop's end rings into its beginning.
function loopable(sampleRate, seconds, tail, draw) {
  const length = Math.round(seconds * sampleRate);
  const long = new Float32Array(length + Math.round(tail * sampleRate));

  draw(long);

  const samples = long.slice(0, length);

  for (let i = length; i < long.length; i++) samples[i % length] += long[i];

  return samples;
}

// A struck partial: a sine dying away, by the two-term recursion.
function ring(out, sampleRate, start, frequency, decay, amplitude, phase = 0) {
  const w = (TAU * frequency) / sampleRate;

  if (w >= Math.PI) return;

  const r = Math.exp(-1 / (decay * sampleRate));
  const turn = 2 * r * Math.cos(w);
  const r2 = r * r;
  let last = (amplitude * Math.sin(phase - w)) / r;
  let beforeLast = (amplitude * Math.sin(phase - 2 * w)) / r2;
  const first = Math.floor(start * sampleRate);
  const end = Math.min(out.length, first + Math.ceil(decay * 7 * sampleRate));

  for (let i = first; i < end; i++) {
    const value = turn * last - r2 * beforeLast;

    out[i] += value;
    beforeLast = last;
    last = value;
  }
}

// --- The silver trumpets (Bamidbar 10:2; Tamid 7:3) ---------------------

const TRUMPET = 330;

function trumpetNote(out, sampleRate, start, seconds, frequency, level) {
  const first = Math.floor(start * sampleRate);
  const count = Math.min(Math.floor(seconds * sampleRate), out.length - first);
  const attack = 0.045;
  const release = Math.min(0.12, seconds / 3);
  let phase = 0;

  for (let i = 0; i < count; i++) {
    const t = i / sampleRate;
    const env = Math.max(0, Math.min(1, t / attack, (seconds - t) / release));
    // The lips settle onto the note, and waver a little on a long one.
    const f =
      frequency * (1 - 0.04 * Math.exp(-t / 0.025)) * (1 + 0.003 * Math.sin(TAU * 5.2 * t));

    phase += f / sampleRate;

    let value = 0;

    // Louder is brighter: the upper partials come in with the breath.
    for (let k = 1; k <= 12 && k * f < sampleRate / 2.2; k++) {
      value += (Math.sin(TAU * k * phase) * env ** (0.4 + 0.22 * k)) / k ** 0.55;
    }

    out[first + i] += level * env * value;
  }
}

// A tekiah, long; a teruah, broken into short blasts.
function blasts(out, sampleRate, start, pattern, frequency, level) {
  let time = start;

  for (const kind of pattern) {
    if (kind === "tekiah") {
      trumpetNote(out, sampleRate, time, 1.5, frequency, level);
      time += 1.5;
    } else {
      for (let i = 0; i < 9; i++) {
        trumpetNote(out, sampleRate, time, 0.11, frequency, level);
        time += 0.155;
      }
    }

    time += 0.3;
  }

  return time;
}

// Two trumpets, never quite together.
function trumpets(sampleRate, pattern) {
  const seconds = pattern.reduce((sum, kind) => sum + (kind === "tekiah" ? 1.8 : 1.7), 0.1);
  const out = new Float32Array(Math.ceil(seconds * sampleRate));

  blasts(out, sampleRate, 0, pattern, TRUMPET, 1);
  blasts(out, sampleRate, 0.018, pattern, TRUMPET * 2 ** (6 / 1200), 0.9);

  return normalize(out);
}

// --- The cymbal (Tamid 7:3: "Ben Arza struck the cymbal") ----------------

function clash(out, sampleRate, start, level, random, { low = 340, partials = 70, decay = 2.4 } = {}) {
  for (let i = 0; i < partials; i++) {
    const octaves = random() * 4.6;
    const frequency = low * 2 ** octaves;

    ring(
      out,
      sampleRate,
      start,
      frequency,
      (0.25 + decay * random()) * (1 - octaves / 6),
      (level * (0.3 + random())) / 2 ** (octaves * 0.4),
      random() * TAU,
    );
  }

  // The crack of the two plates meeting.
  const first = Math.floor(start * sampleRate);

  for (let i = 0; i < 0.08 * sampleRate && first + i < out.length; i++) {
    out[first + i] += level * 2 * (random() * 2 - 1) * Math.exp(-i / sampleRate / 0.012);
  }
}

function cymbal(sampleRate) {
  const out = new Float32Array(Math.ceil(4 * sampleRate));

  clash(out, sampleRate, 0, 1, seeded(7));

  return normalize(out);
}

// --- The magrefah (Tamid 5:6) ----------------------------------------------

// Thrown down between the Ulam and the Mizbeach. Here a heavy iron shovel
// strikes the stone, bounces and comes to rest; heard, they said, as far
// as Jericho (Tamid 3:8).
function magrefah(sampleRate) {
  const out = new Float32Array(Math.ceil(3.5 * sampleRate));
  const random = seeded(31);
  const hits = [
    [0, 1],
    [0.21, 0.55],
    [0.36, 0.35],
    [0.46, 0.2],
    [0.52, 0.12],
  ];

  for (const [time, level] of hits) {
    clash(out, sampleRate, time, level, random, { low: 160, partials: 40, decay: 1.2 });
    ring(out, sampleRate, time, 70 + 20 * random(), 0.25, level * 6);
  }

  return normalize(out);
}

// --- Plucked strings: the kinor and the nevel -----------------------------

function pluck(out, sampleRate, start, frequency, level, random, { seconds = 2.2, damp = 0.995, soft = 0.5 } = {}) {
  const size = Math.max(2, Math.round(sampleRate / frequency));
  const line = new Float32Array(size);
  let smooth = 0;
  let mean = 0;

  for (let i = 0; i < size; i++) {
    smooth += soft * (random() * 2 - 1 - smooth);
    line[i] = smooth;
    mean += smooth / size;
  }

  for (let i = 0; i < size; i++) line[i] -= mean;

  const first = Math.floor(start * sampleRate);
  const count = Math.min(Math.floor(seconds * sampleRate), out.length - first);
  let at = 0;

  for (let i = 0; i < count; i++) {
    const next = (at + 1) % size;
    const value = line[at];

    line[at] = damp * 0.5 * (value + line[next]);
    out[first + i] += level * value * Math.min(1, (count - i) / (0.1 * sampleRate));
    at = next;
  }
}

// --- The chalil: a pipe of reed, "for its voice is sweet" (Arachin 2:3) ---

function pipeNote(out, sampleRate, start, seconds, frequency, level, random) {
  const first = Math.floor(start * sampleRate);
  const count = Math.min(Math.floor(seconds * sampleRate), out.length - first);
  const harmonics = [1, 0.55, 0.42, 0.25, 0.2, 0.12, 0.08];
  let phase = random();
  let breath = 0;

  for (let i = 0; i < count; i++) {
    const t = i / sampleRate;
    const env = Math.max(0, Math.min(1, t / 0.035, (seconds - t) / 0.07));
    const vibrato = 1 + 0.005 * Math.min(1, t / 0.3) * Math.sin(TAU * 5.5 * t);

    phase += (frequency * vibrato) / sampleRate;

    let value = 0;

    harmonics.forEach((amplitude, k) => {
      value += amplitude * Math.sin(TAU * (k + 1) * phase);
    });

    breath += 0.25 * (random() * 2 - 1 - breath);
    out[first + i] += level * env * (value + 0.25 * breath);
  }
}

// --- Voices -----------------------------------------------------------------

// Men's formants: [F1, F2, F3] in Hz.
const VOWELS = {
  a: [730, 1090, 2440],
  e: [530, 1840, 2480],
  i: [300, 2200, 2950],
  o: [570, 840, 2410],
  u: [330, 870, 2240],
};
const FORMANT_LEVELS = [1, 0.55, 0.3];
const FORMANT_WIDTHS = [90, 110, 160];

// Rough voices (a sawtooth, softened like a throat) under one mouth: the
// vowels at their times through three resonances. `voices` are
// { pitch(t) → Hz or 0, level(t) }; `vowelAt(t)` is a key of VOWELS.
function sing(out, sampleRate, voices, vowelAt) {
  const source = new Float32Array(out.length);

  // Pitch and loudness are asked for once a block.
  const BLOCK = 32;

  voices.forEach((voice, v) => {
    let phase = (v * 0.37) % 1;
    let soft = 0;
    let frequency = 0;
    let level = 0;

    for (let i = 0; i < out.length; i++) {
      if (i % BLOCK === 0) {
        const t = i / sampleRate;

        frequency = voice.pitch(t);
        level = frequency ? voice.level(t) : 0;
      }

      if (!frequency) {
        soft *= 0.99;
        continue;
      }

      phase += frequency / sampleRate;
      if (phase >= 1) phase -= 1;
      soft += 0.35 * (phase * 2 - 1 - soft);
      source[i] += level * soft;
    }
  });

  const formants = [0, 0, 0];
  const state = FORMANT_LEVELS.map(() => [0, 0]);
  let coefficients = [];

  for (let i = 0; i < out.length; i++) {
    if (i % BLOCK === 0) {
      const target = VOWELS[vowelAt(i / sampleRate)] ?? VOWELS.a;

      coefficients = target.map((frequency, k) => {
        // Glide between vowels rather than jump.
        formants[k] = formants[k] ? formants[k] + 0.25 * (frequency - formants[k]) : frequency;

        const r = Math.exp((-Math.PI * FORMANT_WIDTHS[k]) / sampleRate);

        return [2 * r * Math.cos((TAU * formants[k]) / sampleRate), r * r, (1 - r) * FORMANT_LEVELS[k]];
      });
    }

    let value = 0;

    for (let k = 0; k < 3; k++) {
      const [turn, r2, gain] = coefficients[k];
      const [last, beforeLast] = state[k];
      const y = gain * source[i] + turn * last - r2 * beforeLast;

      state[k][1] = last;
      state[k][0] = y;
      value += y;
    }

    out[i] += value;
  }
}

// --- The Levi'im's song -------------------------------------------------

// Tunes as [semitones above the tonic, beats], a null pitch a rest. The
// tunes and their modes are reconstruction: what the Levi'im sang to is not
// known.
const TUNES = {
  psalm: {
    tonic: 147,
    beat: 0.42,
    notes: [
      [0, 1], [3, 1], [5, 2], [5, 1], [5, 1], [7, 1], [5, 1], [3, 2], [5, 1], [3, 1], [2, 1], [0, 3],
      [7, 1], [7, 1], [8, 1], [10, 2], [8, 1], [7, 1], [5, 2], [7, 1], [5, 1], [3, 1], [2, 1], [0, 3],
      [null, 1],
    ],
  },
  joy: {
    tonic: 165,
    beat: 0.34,
    notes: [
      [0, 1], [4, 1], [7, 2], [7, 1], [9, 1], [7, 1], [5, 1], [4, 2], [5, 1], [7, 1], [4, 1], [2, 1], [0, 2],
      [7, 1], [9, 1], [12, 2], [11, 1], [9, 1], [7, 2], [9, 1], [7, 1], [5, 1], [4, 1], [2, 1], [0, 3],
      [null, 1],
    ],
  },
};

const SYLLABLES = ["a", "o", "e", "a", "i", "u", "o", "a", "e", "o", "a", "i"];

function timeline(tune) {
  let time = 0;

  const notes = tune.notes.map(([semitones, beats], i) => {
    const note = {
      start: time,
      end: time + beats * tune.beat,
      frequency: semitones === null ? 0 : pitch(tune.tonic, semitones),
      semitones,
      vowel: SYLLABLES[i % SYLLABLES.length],
    };

    time = note.end;

    return note;
  });

  return { notes, seconds: time };
}

function noteAt(notes, t, seconds) {
  const time = ((t % seconds) + seconds) % seconds;

  return notes.find((note) => time < note.end) ?? notes[notes.length - 1];
}

// The Levi'im on the dukhan: men's voices, and the Levite boys an octave
// above, singing "with the mouth, to add flavour to the sweetness"
// (Arachin 2:6); kinorot plucking with the tune,
// nevalim low beneath it. `pipe` adds the chalil on the tune, `cymbals` a
// clash at each phrase.
function song(sampleRate, { tune: name = "psalm", voices = true, pipe = false, cymbals = false } = {}) {
  const tune = TUNES[name];
  const { notes, seconds } = timeline(tune);
  const random = seeded(name.length * 97 + (pipe ? 5 : 0) + (cymbals ? 11 : 0));

  return normalize(
    loopable(sampleRate, seconds, 2.5, (out) => {
      const strings = new Float32Array(out.length);

      notes.forEach((note, i) => {
        if (!note.frequency) return;

        pluck(strings, sampleRate, note.start, note.frequency * 2, 0.5, random);

        // Each beat, a note of the chord on the kinor.
        const beats = Math.round((note.end - note.start) / tune.beat);

        for (let b = 1; b < beats; b++) {
          pluck(strings, sampleRate, note.start + b * tune.beat, pitch(tune.tonic, [12, 19, 15][b % 3]), 0.3, random);
        }

        // The nevel at the start of each phrase and on the long notes.
        if (i % 6 === 0 || beats >= 3) {
          pluck(strings, sampleRate, note.start, pitch(tune.tonic, -12), 0.7, random, {
            seconds: 3,
            damp: 0.998,
            soft: 0.3,
          });
        }

        if (pipe) {
          pipeNote(strings, sampleRate, note.start, note.end - note.start - 0.02, note.frequency * 2, 0.22, random);
        }
      });

      if (cymbals) {
        for (let time = 0; time < seconds; time += tune.beat * 8) {
          clash(strings, sampleRate, time, 0.12, random);
        }
      }

      for (let i = 0; i < out.length; i++) out[i] += strings[i];

      if (!voices) return;

      // The voices loop exactly, so they are sung around the circle.
      const length = Math.round(seconds * sampleRate);
      const choir = [];

      for (let v = 0; v < 8; v++) {
        const octave = v === 7 ? 2 : 1;
        const detune = 2 ** ((random() - 0.5) * 0.25 / 12);
        const late = random() * 0.06;
        let glide = 0;

        choir.push({
          pitch(t) {
            const note = noteAt(notes, t - late, seconds);

            if (!note.frequency) return 0;

            const target = note.frequency * octave * detune;

            glide = glide ? glide + 0.06 * (target - glide) : target;

            return glide * (1 + 0.004 * Math.sin(TAU * (5 + v * 0.3) * t));
          },
          level(t) {
            const note = noteAt(notes, t - late, seconds);
            const into = (((t - late) % seconds) + seconds) % seconds - note.start;
            const left = note.end - note.start - into;

            // A breath between syllables.
            return (octave === 2 ? 0.45 : 1) * Math.min(1, into / 0.06, left / 0.05 + 0.35);
          },
        });
      }

      const voicesOut = new Float32Array(length);

      sing(voicesOut, sampleRate, choir, (t) => noteAt(notes, t, seconds).vowel);

      let peak = 0;

      for (const value of voicesOut) peak = Math.max(peak, Math.abs(value));
      for (let i = 0; i < length; i++) out[i] += (1.6 * voicesOut[i]) / (peak || 1);
    }),
  );
}

// The chalil alone before the procession (Bikkurim 3:3).
function chalil(sampleRate) {
  const tune = TUNES.joy;
  const { notes, seconds } = timeline(tune);
  const random = seeded(3);

  return normalize(
    loopable(sampleRate, seconds, 0.5, (out) => {
      for (const note of notes) {
        if (note.frequency) {
          pipeNote(out, sampleRate, note.start, note.end - note.start - 0.03, note.frequency * 2, 1, random);
        }
      }
    }),
  );
}

// --- The people answering ------------------------------------------------

// "Baruch shem kevod malchuto le'olam va'ed" (Yoma 3:8, 6:2): many voices,
// not quite together.
const ANSWER = [
  ["a", 0.22], ["u", 0.3], ["e", 0.4], ["e", 0.2], ["o", 0.35], ["a", 0.22],
  ["u", 0.22], ["o", 0.38], ["e", 0.2], ["o", 0.22], ["a", 0.4], ["a", 0.24], ["e", 0.9],
];

function answer(sampleRate) {
  const random = seeded(17);
  const seconds = ANSWER.reduce((sum, [, length]) => sum + length, 0);
  const out = new Float32Array(Math.ceil((seconds + 1) * sampleRate));
  const vowelAt = (t) => {
    let time = 0;

    for (const [vowel, length] of ANSWER) {
      time += length;
      if (t < time) return vowel;
    }

    return ANSWER[ANSWER.length - 1][0];
  };

  const crowd = Array.from({ length: 30 }, () => {
    const base = 105 + 90 * random();
    const late = random() * 0.12;
    const stretch = 0.95 + 0.1 * random();

    return {
      pitch(t) {
        const u = (t - late) / stretch;

        // Falling a little through the words, as said aloud.
        return u < 0 || u > seconds ? 0 : base * (1.08 - 0.12 * (u / seconds));
      },
      level(t) {
        const u = (t - late) / stretch;

        if (u < 0 || u > seconds) return 0;

        let time = 0;

        for (const [, length] of ANSWER) {
          if (u < time + length) {
            const into = u - time;

            return Math.min(1, into / 0.04, (length - into) / 0.04 + 0.4);
          }
          time += length;
        }

        return 0;
      },
    };
  });

  sing(out, sampleRate, crowd, vowelAt);

  return normalize(out);
}

// Each kind: how to make it, whether it loops, and how much of the court's
// echo it takes.
export const SOUNDS = {
  // Tekiah, teruah, tekiah.
  trumpets: { make: (rate) => trumpets(rate, ["tekiah", "teruah", "tekiah"]), wet: 0.7 },
  tekiah: { make: (rate) => trumpets(rate, ["tekiah"]), wet: 0.7 },
  cymbal: { make: cymbal, wet: 0.6 },
  magrefah: { make: magrefah, wet: 0.9 },
  song: { make: (rate) => song(rate, { tune: "psalm" }), loop: true, wet: 0.5 },
  hallel: { make: (rate) => song(rate, { tune: "joy", pipe: true }), loop: true, wet: 0.5 },
  rejoicing: {
    make: (rate) => song(rate, { tune: "joy", pipe: true, cymbals: true }),
    loop: true,
    wet: 0.6,
  },
  chalil: { make: chalil, loop: true, wet: 0.2 },
  answer: { make: answer, wet: 0.9 },
};
