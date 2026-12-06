import * as THREE from "three";
import { clockHours, everyFrame } from "../../dailySchedule.js";

// Amot a second, about a person's pace. People walk in real time whatever
// the clock's speed; the clock only says where they should be.
export const PACE = 2.5;

// Seconds to spare when setting out, so they arrive before they are due.
const SPARE = 3;

// A clock jump bigger than this (the slider dragged, an era shown again)
// puts everyone straight where they should be.
const JUMP = 0.1;

const since = (hours, from) => (hours - from + 24) % 24;

// Whether `hours` is from `from` up to `to`, through midnight if need be.
export function during(hours, from, to) {
  return since(hours, from) < since(to, from);
}

// Sets `figure` walking along `route`, a list of [x, y, z] points. `plan`
// gives, for the hour, the index of the point where he should be, or
// "round" to keep walking round a route that ends where it starts. Its
// second argument, `setOut(at, to)`, is the hour to leave the point he is
// at to be at point `to` by `at`. `face` turns him at a point where he
// stops: { [index]: angle }. With `hidden`, he is not shown while at the
// first point (inside a building).
export function walk(figure, { route, plan, face = {}, hidden = false }) {
  // A point's height may be a function, read on every frame: where it
  // follows an opinion the model can switch (the Mizbeach's height).
  const heights = route.map(([, y]) => y);
  const points = route.map(
    ([x, y, z]) => new THREE.Vector3(x, typeof y === "function" ? y() : y, z),
  );
  const along = [0];

  for (let i = 1; i < points.length; i++) {
    along.push(along[i - 1] + points[i].distanceTo(points[i - 1]));
  }

  const length = along.at(-1);
  const round = points[0].distanceTo(points.at(-1)) < 0.01;
  const { root } = figure;

  let s = 0;
  let last = null;
  let phase = 0;
  let stride = 0;

  const setOut = (at, to) =>
    at - clockHours(Math.abs(along[to] - s) / PACE + SPARE);

  function place() {
    let i = 1;

    while (i < points.length - 1 && along[i] < s) i++;

    const a = points[i - 1];
    const b = points[i];
    const t = (s - along[i - 1]) / (along[i] - along[i - 1] || 1);

    const u = THREE.MathUtils.clamp(t, 0, 1);
    const height = (j) =>
      typeof heights[j] === "function" ? heights[j]() : points[j].y;

    root.position.lerpVectors(a, b, u);
    root.position.y = THREE.MathUtils.lerp(height(i - 1), height(i), u);

    return [b.x - a.x, b.z - a.z];
  }

  function step(delta, hours) {
    const want = plan(hours, setOut);
    const jump = last === null || Math.min(since(hours, last), since(last, hours)) > JUMP;
    const reach = want === "round" ? null : along[want];
    let direction = 1;

    last = hours;

    if (want === "round") {
      if (!jump) s = (s + PACE * delta) % length;
    } else if (jump) {
      s = reach;
    } else if (round && reach === 0 && s > 0) {
      // Finish the round rather than walk it backwards.
      s = Math.min(s + PACE * delta, length);
      if (s === length) s = 0;
    } else {
      direction = Math.sign(reach - s);
      s += direction * Math.min(PACE * delta, Math.abs(reach - s));
    }

    const [dx, dz] = place();
    const moving = want === "round" || (reach !== null && Math.abs(reach - s) > 0.01 && !jump);

    if (moving && Math.hypot(dx, dz) > 0.01) {
      root.rotation.y = Math.atan2(direction * dx, direction * dz);
    } else if (!moving && face[want] !== undefined) {
      root.rotation.y = face[want];
    }

    // Arms and feet swing while walking and settle when he stops.
    stride = THREE.MathUtils.damp(stride, moving ? 1 : 0, 8, delta);
    phase += delta * PACE * 2.4 * stride;

    const swing = Math.sin(phase) * stride;
    const { left, right } = figure.arms;

    left.rotation.x = swing * 0.45;
    if (!figure.holding) right.rotation.x = -swing * 0.45;

    figure.feet.forEach((foot, i) => {
      const sway = i ? swing : -swing;

      foot.position.z = sway * 0.25;
      foot.position.y = Math.max(0, -Math.cos(phase + i * Math.PI)) * 0.08 * stride;
    });

    root.visible = !(hidden && s < 0.01 && want === 0);
  }

  everyFrame(root, step);
}

const height = (y) => (typeof y === "function" ? y() : y);

// The same closed route, starting `distance` along it: for several people
// walking one round apart.
export function startAlong(route, distance) {
  const points = route.slice(0, -1);
  let left = distance;

  for (let i = 0; i < points.length; i++) {
    const a = points[i];
    const b = route[i + 1];
    const step = Math.hypot(b[0] - a[0], b[2] - a[2]);

    if (left <= step) {
      const t = step ? left / step : 0;
      const start = [
        a[0] + (b[0] - a[0]) * t,
        typeof a[1] === "function" || typeof b[1] === "function"
          ? () => THREE.MathUtils.lerp(height(a[1]), height(b[1]), t)
          : a[1] + (b[1] - a[1]) * t,
        a[2] + (b[2] - a[2]) * t,
      ];

      return [start, ...route.slice(i + 1, -1), ...route.slice(0, i + 1), start];
    }

    left -= step;
  }

  return route;
}

// The length of a route along the ground.
export function lengthOf(route) {
  let total = 0;

  for (let i = 1; i < route.length; i++) {
    total += Math.hypot(route[i][0] - route[i - 1][0], route[i][2] - route[i - 1][2]);
  }

  return total;
}
