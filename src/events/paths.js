import * as THREE from "three";
import { acceleratedRaycast, MeshBVH } from "three-mesh-bvh";
import { createRaycaster } from "../scene/raycasting.js";

// Keeps the people of an event out of the walls. An event's script says
// where each one is at each moment and walks him straight from one place
// to the next; here each walk is tried against the model on view, as one
// walking there would go (see scene/firstPerson.js): on the floor, up
// steps no higher than an amah and down none deeper than a step and a
// half, and not through anything solid at the shins or the head. A walk
// that is blocked goes round by the nearest way the grid search finds,
// arriving when the script says; one that is clear follows the floor up
// and down the steps. Walks no one sees, and those marked `free` (up a
// ladder), are left as written; so is a walk with no way round.

const STEP = 1.05;
const DROP = 1.6;
const SHIN = STEP + 0.1;
const HEAD = 2.8;
// Half a body's width, kept from walls ahead.
const REACH = 0.3;
// How far apart the floor is tried along a walk.
const SAMPLE = 0.7;
// The shortest stride tried on a stair.
const MIN_STRIDE = 0.2;
// The grid searched for a way round (twice as coarse for a walk longer
// than LONG), how far beside the walk it goes and how much of it.
const CELL = 1;
const LONG = 30;
const MARGIN = 30;
const MAX_NODES = 2500;
// How near his place one may be stopped by what he stands against.
const SLACK = 1.6;
// How far below his place a floor is still taken as his.
const SNAP = 8;
// How near his place one may be brought when it cannot be reached.
const NEAR = 8;

const DOWN = new THREE.Vector3(0, -1, 0);
// Squares of the ground the model's meshes are filed by, and how far
// down a floor is looked for.
const BUCKET = 12;
const FLOOR_DEPTH = 80;

const flat = (a, b) => Math.hypot(b[0] - a[0], b[2] - a[2]);

// `world` is the model's group (in the model's frame), without the event's
// own people and things.
export function createGround(world) {
  world.updateMatrixWorld(true);

  const raycaster = createRaycaster();
  const toWorld = world.matrixWorld;
  const ignored = new Set();

  // Doors and gates that open with the hour, and fire and smoke, do not
  // stop anyone: the event opens what it passes through.
  world.traverse((object) => {
    const { followDay, everyFrame } = object.userData;

    if (followDay || everyFrame) object.traverse((child) => ignored.add(child));
  });

  const shown = new Map();

  function isShown(object) {
    if (object === world) return true;
    if (shown.has(object)) return shown.get(object);

    const result = object.visible && (!object.parent || isShown(object.parent));

    shown.set(object, result);

    return result;
  }

  const solid = (object) =>
    object.isMesh &&
    !ignored.has(object) &&
    !object.userData.passable &&
    object.material.side !== THREE.BackSide &&
    !object.material.transparent &&
    isShown(object);

  // The solid meshes, by squares of the ground (in the scene's frame) that
  // their bounds cover, so that a ray is tried only against those near it.
  const buckets = new Map();
  const bucketOf = (i, j) => `${i},${j}`;
  const box = new THREE.Box3();

  world.traverse((object) => {
    if (!solid(object)) return;

    box.setFromObject(object);

    if (box.isEmpty()) return;

    const entry = { mesh: object, box: box.clone(), stamp: 0 };
    const { geometry } = object;

    // A search tree for every mesh, small ones too: the walks cast many
    // rays at the same few.
    if ((geometry.index ?? geometry.attributes.position).count > 36) {
      geometry.boundsTree ??= new MeshBVH(geometry, { indirect: true });
    }

    for (let i = Math.floor(box.min.x / BUCKET); i <= Math.floor(box.max.x / BUCKET); i++) {
      for (let j = Math.floor(box.min.z / BUCKET); j <= Math.floor(box.max.z / BUCKET); j++) {
        const key = bucketOf(i, j);

        if (!buckets.has(key)) buckets.set(key, []);
        buckets.get(key).push(entry);
      }
    }
  });

  const from = new THREE.Vector3();
  const to = new THREE.Vector3();
  const direction = new THREE.Vector3();
  const near = [];
  const hits = [];
  let stamp = 0;

  // The nearest solid hit of the raycaster's ray, which ends at `end`.
  function cast(end) {
    stamp++;
    near.length = 0;
    hits.length = 0;
    box.makeEmpty().expandByPoint(raycaster.ray.origin).expandByPoint(end);

    for (let i = Math.floor(box.min.x / BUCKET); i <= Math.floor(box.max.x / BUCKET); i++) {
      for (let j = Math.floor(box.min.z / BUCKET); j <= Math.floor(box.max.z / BUCKET); j++) {
        for (const entry of buckets.get(bucketOf(i, j)) ?? []) {
          if (entry.stamp === stamp) continue;

          entry.stamp = stamp;
          if (entry.box.intersectsBox(box)) near.push(entry.mesh);
        }
      }
    }

    for (const mesh of near) {
      if (mesh.geometry.boundsTree) acceleratedRaycast.call(mesh, raycaster, hits);
      else mesh.raycast(raycaster, hits);
    }

    let best = null;

    for (const found of hits) if (!best || found.distance < best.distance) best = found;

    return best;
  }

  // The first solid hit on the way from `a` to `b` (model frame), if any.
  function hit(a, b, extra = 0) {
    from.set(...a).applyMatrix4(toWorld);
    to.set(...b).applyMatrix4(toWorld);
    direction.subVectors(to, from);

    const length = direction.length();

    if (length < 1e-6) return null;

    direction.divideScalar(length);
    raycaster.set(from, direction);
    raycaster.far = length + extra;

    return cast(to.addScaledVector(direction, extra));
  }

  const floors = new Map();

  // The floor under (x, z) for one standing at about `y`: what a ray down
  // from just above the highest step meets. Water and the like are no floor.
  function floor(x, z, y) {
    // By twentieths of an amah across and quarters up, as one number.
    const key =
      ((Math.round(x * 20) + 20000) * 40000 + Math.round(z * 20) + 20000) * 2000 +
      Math.round(y * 4) +
      1000;

    if (floors.has(key)) return floors.get(key);

    from.set(x, y + STEP + 0.05, z).applyMatrix4(toWorld);
    raycaster.set(from, DOWN);
    raycaster.far = FLOOR_DEPTH;

    const found = cast(to.copy(from).addScaledVector(DOWN, FLOOR_DEPTH));
    let result = -Infinity;

    if (found && !found.object.userData.noWalk) {
      result = world.worldToLocal(found.point.clone()).y;
    }

    floors.set(key, result);

    return result;
  }

  // One step from `a` (on its floor) to (x, z): the floor there, or null
  // if it is too high, too deep or something stands in the way.
  function stride(a, x, z) {
    const y = floor(x, z, a[1]);
    const reach = Math.hypot(x - a[0], z - a[2]);

    // Too high or deep for one step: perhaps two, on a stair's treads.
    if (!(y <= a[1] + STEP && y >= a[1] - DROP)) {
      if (reach < MIN_STRIDE * 2 || !Number.isFinite(y)) return null;

      const half = stride(a, (a[0] + x) / 2, (a[2] + z) / 2);

      return half && stride(half, x, z);
    }

    const extra = Math.min(REACH, reach);

    // Above the higher floor, so that on a stair the next riser is not a
    // wall.
    const shin = Math.max(a[1], y) + SHIN;

    if (hit([a[0], shin, a[2]], [x, shin, z], extra)) return null;
    if (hit([a[0], a[1] + HEAD, a[2]], [x, y + HEAD, z], extra)) return null;

    return [x, y, z];
  }

  // The walk from `a` to `b` in short strides: the points on the floor
  // along it, or null if it is blocked. One who stops against something
  // (at the altar, a table) is let reach his place: the last `slack` amot
  // need not be clear.
  function walk(a, b, slack = 0) {
    const length = flat(a, b);
    const n = Math.max(1, Math.ceil(length / SAMPLE));
    const points = [];
    let at = a;

    for (let i = 1; i <= n; i++) {
      const u = i / n;
      const next = stride(at, a[0] + (b[0] - a[0]) * u, a[2] + (b[2] - a[2]) * u);

      if (!next) {
        if (length * (1 - (i - 1) / n) > slack) return null;

        points.push(b);

        return points;
      }

      points.push(next);
      at = next;
    }

    return points;
  }

  // Can one stand at `b` and come to it from any side?
  function reachable(b) {
    // Not within something solid (from inside, its faces are not seen):
    // nothing to stand on just over his feet.
    if (floor(b[0], b[2], b[1] + 2.4) > b[1] + 0.3) return false;

    for (let k = 0; k < 8; k++) {
      const angle = (k * Math.PI) / 4;
      const x = b[0] + Math.sin(angle) * 1.5;
      const z = b[2] + Math.cos(angle) * 1.5;
      const y = floor(x, z, b[1]);

      if (Math.abs(y - b[1]) > STEP) continue;

      // Coming to it on its own floor, not onto something over it.
      const way = walk([x, y, z], b);

      if (way && Math.abs(way.at(-1)[1] - b[1]) < 0.3) return true;
    }

    return false;
  }

  // The way round from `a` to `b`, the nearest the grid search finds,
  // drawn tight. If `b` cannot be reached
  // (the script set him within a closed room), the way to the nearest place
  // to it that can, if that is near; else null.
  function around(a, b) {
    // Coarser first for a long way, so that the search reaches as far;
    // finer if that finds no way through.
    const tight = (way) => way && flat(way.at(-1), b) < 0.01;
    let way = flat(a, b) > LONG ? search(a, b, CELL * 2) : null;

    if (!tight(way)) {
      const fine = search(a, b, CELL);

      if (fine && (!way || tight(fine) || flat(fine.at(-1), b) < flat(way.at(-1), b))) way = fine;
    }

    return way;
  }

  // A* on a grid of `cell` amot about `a`.
  function search(a, b, cell) {
    const minX = Math.min(a[0], b[0]) - MARGIN;
    const maxX = Math.max(a[0], b[0]) + MARGIN;
    const minZ = Math.min(a[2], b[2]) - MARGIN;
    const maxZ = Math.max(a[2], b[2]) + MARGIN;
    const nodes = new Map();
    const open = [];
    const goal = (p) => Math.hypot(b[0] - p[0], b[2] - p[2]);
    const start = { i: 0, j: 0, p: a, g: 0, f: goal(a), parent: null };

    nodes.set("0,0", start);
    open.push(start);

    let expanded = 0;
    let closest = start;

    while (open.length && expanded++ < MAX_NODES) {
      let best = 0;

      for (let k = 1; k < open.length; k++) if (open[k].f < open[best].f) best = k;

      const node = open[best];

      open[best] = open[open.length - 1];
      open.pop();

      if (node.closed) continue;
      node.closed = true;
      if (goal(node.p) < goal(closest.p)) closest = node;

      if (goal(node.p) <= cell * 1.5) {
        const last = walk(node.p, b, SLACK);

        if (last) {
          const path = [b];

          for (let n = node; n; n = n.parent) path.unshift(n.p);

          return tighten(path);
        }
      }

      for (let di = -1; di <= 1; di++) {
        for (let dj = -1; dj <= 1; dj++) {
          if (!di && !dj) continue;

          const i = node.i + di;
          const j = node.j + dj;
          const x = a[0] + i * cell;
          const z = a[2] + j * cell;

          if (x < minX || x > maxX || z < minZ || z > maxZ) continue;

          const key = `${i},${j}`;
          const seen = nodes.get(key);

          if (seen?.closed) continue;

          const g = node.g + Math.hypot(di, dj) * cell;

          if (seen && seen.g <= g) continue;

          const p = stride(node.p, x, z);

          if (!p) continue;

          const next = { i, j, p, g, f: g + goal(p), parent: node };

          nodes.set(key, next);
          open.push(next);
        }
      }
    }

    // No way there: as near as he can come, if that is near.
    if (closest === start || goal(closest.p) > NEAR) return null;

    const path = [];

    for (let n = closest; n; n = n.parent) path.unshift(n.p);

    return tighten(path);
  }

  // From each point, straight on to the farthest that can be walked to.
  function tighten(path) {
    const result = [path[0]];
    let i = 0;

    while (i < path.length - 1) {
      let j = path.length - 1;

      while (j > i + 1 && !walk(path[i], path[j], j === path.length - 1 ? SLACK : 0)) j--;

      result.push(path[j]);
      i = j;
    }

    return result;
  }

  // The nearest place within a few amot of `p` that one can stand on and
  // come to; `p` itself if it is one, or null.
  function standable(p) {
    if (reachable(p)) return p;

    for (let r = 1; r <= 4; r++) {
      for (let k = 0; k < 8 * r; k++) {
        const angle = (k * Math.PI) / (4 * r);
        const x = p[0] + Math.sin(angle) * r;
        const z = p[2] + Math.cos(angle) * r;
        const y = floor(x, z, p[1]);

        if (Math.abs(y - p[1]) <= STEP && reachable([x, y, z])) return [x, y, z];
      }
    }

    return null;
  }

  return { floor, walk, around, standable };
}


// Replaces each of the actor's walks by one that keeps out of the walls and
// on the floor, at the same times.
export function keepToGround(actor, ground) {
  const { keys } = actor;
  const seen = (from, to) =>
    !actor.shown.length || actor.shown.some(([a, b]) => a < to && b > from);
  const result = [keys[0]];

  // Standing places onto the floor under them, and out of anything solid
  // to the nearest place one can stand.
  for (const key of keys) {
    if (key.free) continue;

    const { x, y, z } = key.p;
    const f = ground.floor(x, z, y);

    if (Math.abs(f - y) <= STEP + 0.15) key.p.y = f;

    // Near where he was set, else on the floor some way below (the script
    // may set him at the court's height outside it).
    let at = ground.standable(key.p.toArray());

    if (!at && f < y && f >= y - SNAP) at = ground.standable([x, f, z]);
    if (at) key.p.set(...at);
  }

  for (let k = 1; k < keys.length; k++) {
    const a = keys[k - 1];
    const b = keys[k];
    const pa = a.p.toArray();
    const pb = b.p.toArray();
    const span = b.t - a.t;

    if (b.free || span < 0.01 || flat(pa, pb) < 0.3 || !seen(a.t, b.t)) {
      result.push(b);
      continue;
    }

    let points = ground.walk(pa, pb, SLACK);

    if (!points) {
      const way = ground.around(pa, pb);

      if (way) {
        points = [];

        for (let i = 1; i < way.length; i++) {
          points.push(...(ground.walk(way[i - 1], way[i], SLACK) ?? [way[i]]));
        }

        // Brought only near his place: he stays there until he walks on.
        const end = way.at(-1);

        if (flat(end, pb) > 0.01) {
          for (let j = k; j < keys.length && keys[j].p.distanceTo(b.p) < 1e-6; j++) {
            if (j > k) keys[j].p.set(...end);
          }
          b.p.set(...end);
        }
      }
    }

    if (!points) {
      result.push(b);
      continue;
    }

    // Keep only the points where the line bends or the floor steps.
    const kept = [];
    let prev = pa;

    points.forEach((p, i) => {
      const next = points[i + 1];

      if (!next) return;

      const u = flat(prev, p) / (flat(prev, p) + flat(p, next) || 1);
      const lineY = prev[1] + (next[1] - prev[1]) * u;
      const cross =
        (p[0] - prev[0]) * (next[2] - p[2]) - (p[2] - prev[2]) * (next[0] - p[0]);

      if (Math.abs(p[1] - lineY) > 0.12 || Math.abs(cross) > 0.05) {
        kept.push(p);
        prev = p;
      }
    });

    const route = [pa, ...kept, b.p.toArray()];
    const lengths = route.slice(1).map((p, i) => flat(route[i], p));
    const total = lengths.reduce((sum, l) => sum + l, 0) || 1;
    let walked = 0;

    for (let i = 1; i < route.length - 1; i++) {
      walked += lengths[i - 1];
      result.push({ t: a.t + (span * walked) / total, p: new THREE.Vector3(...route[i]) });
    }

    result.push(b);
  }

  actor.keys = result;
}

// Plans the actors' walks a little at a time (see step), those seen first
// first, so that an event starts at once: until his turn one walks as the
// script has it.
export function createPlanner(actors, world) {
  const ground = createGround(world);
  const firstSeen = (actor) => (actor.shown.length ? Math.min(...actor.shown.map(([from]) => from)) : 0);
  const queue = actors.filter((actor) => !actor.free).sort((a, b) => firstSeen(a) - firstSeen(b));

  return {
    // Plans for about `ms` milliseconds; false once all are planned.
    step(ms) {
      const until = performance.now() + ms;

      while (queue.length && performance.now() < until) keepToGround(queue.shift(), ground);

      return queue.length > 0;
    },
  };
}
