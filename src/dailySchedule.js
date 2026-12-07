import { MathUtils } from "three";

// What changes in the Temple over the day, in hours of the model's clock
// (sunrise at 6, sunset at 18). The sources give the order of the service,
// not the hour: the gates opened in the morning, the Heichal's before the
// morning tamid was slaughtered (Tamid 3:7), and were locked toward evening.
// The exact times, and the order of the gates among themselves, are
// reconstruction.
export const HOURS = {
  mountGates: { opens: 4.9, closes: 17.8 },
  azarahGates: { opens: 5, closes: 17.5 },
  // Tamid 3:7: the kohen went in by the northern wicket to open the Heichal.
  heichalWicket: { opens: 5.1, closes: 17.3 },
  heichalGate: { opens: 5.4, closes: 17 },
  // Pesachim 5:1: the afternoon tamid was offered at nine and a half hours;
  // the lamps were lit after it and burned until morning (Shemot 27:21).
  menorah: { lit: 16, tended: 5.7 },
};

// While an event plays, its own hours for some gates (as { heichalGate:
// { closes: 18.4 } }); the gates read HOURS as they swing. Returns what
// puts the usual hours back.
export function setGateHours(changes = {}) {
  const saved = Object.entries(changes).map(([gate, hours]) => [gate, { ...HOURS[gate] }, hours]);

  for (const [gate, , hours] of saved) Object.assign(HOURS[gate], hours);

  return () => {
    for (const [gate, usual] of saved) {
      delete HOURS[gate].shut;
      Object.assign(HOURS[gate], usual);
    }
  };
}

// How long a gate takes to swing while the day plays, in real seconds.
export const SWING_SECONDS = 3;

// The same in hours of the model's clock, so it depends on the clock's speed.
let swing = 0;

// `speed` is how many times faster than real time the day plays.
export function setClockSpeed(speed) {
  swing = (SWING_SECONDS * speed) / 3600;
}

// 0 when shut, 1 when open. `shut` are spans [from, to] of the day when
// they are shut again (as an event sets them).
export function openness(hours, { opens, closes, shut = [] }) {
  const between = (from, to) =>
    MathUtils.smoothstep(hours, from, from + swing) - MathUtils.smoothstep(hours, to, to + swing);
  let open = between(opens, closes);

  for (const [from, to] of shut) open *= 1 - between(from, to);

  return open;
}

// Calls `update(hours)` as the day goes on, while the object's model is on
// view. The object is kept out of the merged static meshes.
export function followDay(object, update) {
  object.userData.skipBatching = true;
  object.userData.followDay = update;
}

export function collectFollowers(root) {
  const followers = [];

  root.traverse(({ userData }) => {
    if (userData.followDay) followers.push(userData.followDay);
  });

  return followers;
}

// Real seconds as hours of the model's clock at its current speed.
export function clockHours(seconds) {
  return (seconds * swing) / SWING_SECONDS;
}

// Calls `update(delta, hours)` on every frame while the object's model is
// on view, also while the clock is paused: for what moves in real time,
// such as people walking. The object is kept out of the merged meshes.
export function everyFrame(object, update) {
  object.userData.skipBatching = true;
  object.userData.everyFrame = update;
}

export function collectAnimators(root) {
  const animators = [];

  root.traverse(({ userData }) => {
    if (userData.everyFrame) animators.push(userData.everyFrame);
  });

  return animators;
}
