// Checks that no one in the models stands or walks inside the buildings:
// builds each era in Node (no rendering), at noon with the gates open and
// each dispute at its chosen opinion, and tests every person put in place
// and every point along every walking route against the solid geometry.
//
//   npm run check:people            all eras
//   npm run check:people -- first   one era (mishkan, first, second, third)
//
// Reported: feet below the surface they stand on (inside steps or a
// floor), floating with nothing under the feet, a head inside something
// above, and a body touching a wall. Exits 1 if anything is found.

import * as path from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const only = process.argv[2];

// A figure's reach: its radius and height, in amot.
const RADIUS = 0.3;
const HEIGHT = 2.6;
// Leeway at the feet: a standing figure, and one walking, which goes up
// stairs on a straight slope and so may be a riser off.
const STANDING = 0.25;
const WALKING = 0.55;
const SAMPLE = 0.5;

// Just enough of a browser for the canvas textures.
const context = new Proxy(
  {},
  {
    get(target, key) {
      if (key in target) return target[key];
      if (key === "getImageData" || key === "createImageData") {
        return (x, y, w = 1, h = 1) => ({
          data: new Uint8ClampedArray(Math.max(1, (w | 0) * (h | 0) * 4)),
          width: w,
          height: h,
        });
      }
      if (key === "measureText") return () => ({ width: 10 });
      if (key.startsWith?.("create")) return () => ({ addColorStop() {} });

      return () => {};
    },
    set: (target, key, value) => ((target[key] = value), true),
  },
);
const element = () => ({
  width: 1,
  height: 1,
  style: {},
  getContext: () => context,
  addEventListener() {},
  toDataURL: () => "",
});

Object.assign(globalThis, {
  document: { createElement: element, createElementNS: element, addEventListener() {}, body: {} },
  window: globalThis,
  self: globalThis,
  localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
  requestAnimationFrame: () => 0,
  Path2D: class {},
  Image: class {
    addEventListener() {}
  },
});

// Records each person as put in place and each route as set walking.
let people = [];
globalThis.__checkPeople = (entry) => people.push({ ...entry, stack: new Error().stack });

const record = {
  name: "record-people",
  transform(code, id) {
    if (id.endsWith("/people/dress.js")) {
      return code.replace(
        "export function put(parent, figure, [x, y, z], turn = 0) {",
        "$&\n  globalThis.__checkPeople({ kind: 'put', id: figure.root?.userData?.structureId, parent, at: [x, typeof y === 'function' ? y() : y, z] });",
      );
    }
    if (id.endsWith("/people/walking.js")) {
      return code.replace(
        "export function walk(figure, { route, plan, face = {}, hidden = false }) {",
        "$&\n  globalThis.__checkPeople({ kind: 'walk', id: figure.root.userData.structureId, root: figure.root, route: route.map(([x, y, z]) => [x, typeof y === 'function' ? y() : y, z]), hidden });",
      );
    }
  },
};

const server = await createServer({
  root,
  configFile: false,
  logLevel: "error",
  plugins: [record],
  server: { middlewareMode: true, hmr: false, ws: false },
  appType: "custom",
});
const load = (id) => server.ssrLoadModule(id);
const THREE = await load("three");
const { MeshBVH } = await load("three-mesh-bvh");
const { createMaterials } = await load("/src/materials.js");
const { collectOpinions, chosenOpinion } = await load("/src/opinions.js");
const { collectFollowers } = await load("/src/dailySchedule.js");
const materials = createMaterials();

const ERAS = { mishkan: "mishkan", first: "firstTemple", second: "secondTemple", third: "thirdTemple" };
const DOWN = new THREE.Vector3(0, -1, 0);
const UP = new THREE.Vector3(0, 1, 0);
const AROUND = [...Array(8).keys()].map(
  (i) => new THREE.Vector3(Math.cos((i * Math.PI) / 4), 0, Math.sin((i * Math.PI) / 4)),
);
const FOOTPRINT = [[0, 0], [RADIUS, 0], [-RADIUS, 0], [0, RADIUS], [0, -RADIUS]];

const label = (object) => {
  const names = [];

  for (let a = object; a && names.length < 3; a = a.parent) {
    const name = a.name || a.userData.structureId;

    if (name) names.push(name);
  }

  return names.join(" < ") || "?";
};

const source = (stack) =>
  stack
    .split("\n")
    .slice(3)
    .filter((line) => line.includes("/src/") && !line.includes("node_modules"))
    .slice(0, 2)
    .map((line) => line.trim().replace(/^at /, "").replace(/\(.*?\/src\//, "(src/"))
    .join(" ← ");

// Every solid triangle of the model in world space, under one BVH.
function solidsOf(group, isPerson) {
  const positions = [];
  const owners = [];
  const matrix = new THREE.Matrix4();
  const point = new THREE.Vector3();

  group.traverse((object) => {
    if (!object.isMesh || isPerson(object)) return;

    const material = [object.material].flat()[0];

    if (object.userData.passable || material?.side === THREE.BackSide || material?.transparent) return;
    for (let a = object; a; a = a.parent) if (!a.visible) return;

    const { index } = object.geometry;
    const position = object.geometry.attributes.position;
    const count = index ? index.count : position.count;

    for (let k = 0; k < (object.isInstancedMesh ? object.count : 1); k++) {
      matrix.copy(object.matrixWorld);
      if (object.isInstancedMesh) {
        object.getMatrixAt(k, matrix);
        matrix.premultiply(object.matrixWorld);
      }

      for (let i = 0; i < count; i++) {
        point.fromBufferAttribute(position, index ? index.getX(i) : i).applyMatrix4(matrix);
        positions.push(point.x, point.y, point.z);
      }
      for (let t = 0; t < count / 3; t++) owners.push(object);
    }
  });

  const geometry = new THREE.BufferGeometry();

  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));

  const bvh = new MeshBVH(geometry, { indirect: true });
  const ray = new THREE.Ray();

  // Both sides, so that a ray from inside a wall meets it at once.
  return (from, direction, far) => {
    ray.set(from, direction);

    const hit = bvh.raycastFirst(ray, THREE.DoubleSide, 0, far);

    return hit && { y: hit.point.y, distance: hit.distance, object: owners[hit.faceIndex] };
  };
}

function check(key, file, model) {
  const group = new THREE.Group();

  people = [];
  model.build(group, materials);

  for (const opinion of collectOpinions(group)) {
    if (opinion.option !== chosenOpinion(opinion.dispute)) opinion.group.removeFromParent();
  }
  for (const follow of collectFollowers(group)) follow(12);
  group.updateMatrixWorld(true);

  const mine = new Set(people.flatMap(({ parent, root }) => [parent, root].filter(Boolean)));
  const ancestors = function* (object) {
    for (let a = object; a; a = a.parent) yield a;
  };
  const isPerson = (object) => [...ancestors(object)].some((a) => mine.has(a) || a.name === "people");
  const shown = (object) => [...ancestors(object)].includes(group);
  const hit = solidsOf(group, isPerson);

  function problems(feet, leeway) {
    const found = [];
    const from = (dx, dy, dz) => feet.clone().add(new THREE.Vector3(dx, dy, dz));
    const under = hit(from(0, 1.6, 0), DOWN, 40);

    if (under && under.y > feet.y + leeway) {
      found.push(`feet ${(under.y - feet.y).toFixed(2)} below the top of ${label(under.object)}`);
    } else {
      const held = FOOTPRINT.some(([dx, dz]) => {
        const below = hit(from(dx, 1.6, dz), DOWN, 40);

        return below && below.y >= feet.y - leeway - 0.1;
      });

      if (!held) found.push(`floating ${under ? (feet.y - under.y).toFixed(2) : "∞"} over ${under ? label(under.object) : "nothing"}`);
    }

    const above = hit(from(0, leeway + 0.05, 0), UP, HEIGHT);

    if (above) found.push(`head in ${label(above.object)}`);

    for (const height of [leeway + 0.35, 1.6]) {
      for (const direction of AROUND) {
        const wall = hit(from(0, height, 0), direction, RADIUS);

        if (wall) return [...found, `touching ${label(wall.object)}`];
      }
    }

    return found;
  }

  const reported = new Set();
  const report = (what, at, list, stack) => {
    const where = source(stack);
    const tag = `${what}:${where}`;

    if (reported.has(tag)) return;
    reported.add(tag);
    console.log(`[${key}] ${what} at ${at.map((n) => n.toFixed(1)).join(", ")}: ${list.join("; ")}\n    ${where}`);
  };

  for (const person of people) {
    if (person.kind === "put") {
      if (!shown(person.parent)) continue;

      const feet = new THREE.Vector3(...person.at).applyMatrix4(person.parent.matrixWorld);
      const list = problems(feet, STANDING);

      if (list.length) report(`${person.id} standing`, person.at, list, person.stack);
      continue;
    }

    const parent = person.root.parent;

    if (!parent || !shown(parent)) continue;

    const { route } = person;

    for (let i = 1; i < route.length; i++) {
      const a = new THREE.Vector3(...route[i - 1]);
      const b = new THREE.Vector3(...route[i]);
      const steps = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / SAMPLE));

      for (let k = 0; k <= steps; k++) {
        // A hidden walker's first point is inside a building, unseen.
        if (person.hidden && i === 1 && k === 0) continue;

        const local = a.clone().lerp(b, k / steps);
        const list = problems(local.clone().applyMatrix4(parent.matrixWorld), WALKING);

        if (list.length) report(`${person.id} walking, leg ${i}`, local.toArray(), list, person.stack);
      }
    }
  }

  console.log(`[${key}] ${people.length} people checked, ${reported.size} problems`);

  return reported.size;
}

let total = 0;

for (const [key, file] of Object.entries(ERAS)) {
  if (only && only !== key) continue;

  const era = await load(`/src/eras/${file}.js`);

  total += check(key, file, Object.values(era).find((value) => value?.build));
}

await server.close();
process.exit(total ? 1 : 0);
