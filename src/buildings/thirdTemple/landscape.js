import * as THREE from "three";
import { part } from "../../layout/placement.js";
import { randomGenerator } from "../../materials.js";
import { THIRD as T } from "./dimensions.js";

const M = T.mount;
const { smoothstep } = THREE.MathUtils;
const wallOuter = M.size / 2 + M.wall;

// 45:2: fifty amot of open space around the wall; from its edge the mountain
// falls away.
export const EDGE = wallOuter + M.migrash;

// The lowest the top of the mount goes, while a variant of it is built (see
// withGround).
let least = 0;

// Build with the top of the mount no lower than `level`.
export function withGround(level, build) {
  least = level;

  try {
    build();
  } finally {
    least = 0;
  }
}

// Height of the top of the mount, which rises to the west.
export function groundAt(x) {
  const t = (M.slopeEast - x) / (M.slopeEast - M.slopeWest);

  return Math.max(Math.min(Math.max(t, 0), 1) * M.rise, least);
}

// Height outside the open space. Distances are measured along the line from
// the middle of the mount. The hills stay well below its top.
export function hillsAt(x, z) {
  const scale = EDGE / Math.max(Math.abs(x), Math.abs(z));
  const out = Math.hypot(x, z) * (1 - scale);
  const hills =
    0.5 +
    0.3 * Math.sin(x / 310 + 1) * Math.cos(z / 370) +
    0.2 * Math.sin(x / 190 + z / 230);
  // The river's valley.
  const valley = x > 0 ? smoothstep(Math.abs(z - T.riverZ), 150, 700) : 1;

  return (
    groundAt(x * scale) -
    M.height * smoothstep(out, 0, M.slope) +
    M.hills * hills * valley * smoothstep(out, M.slope * 0.7, M.slope * 1.8)
  );
}

const unique = (values) => [...new Set(values)].sort((a, b) => a - b);

// Rashi 42:20: thirty-six squares of five hundred amot, warp and woof. Bands
// of paving mark them; each is the size of the Second Temple's mount.
function createTop(parent, materials) {
  const lines = [-1000, -500, 0, 500, 1000];
  const half = M.band / 2;
  const cuts = [
    -EDGE,
    -wallOuter,
    ...lines.flatMap((l) => [l - half, l + half]),
    wallOuter,
    EDGE,
  ];
  const xs = unique([...cuts, M.slopeWest, M.slopeEast]);
  const zs = unique(cuts);
  const surfaces = new Map();
  const migrash = part(parent, "thirdMigrash");
  const onLine = (v) => lines.some((l) => Math.abs(v - l) < half);

  for (let i = 0; i < xs.length - 1; i++) {
    for (let j = 0; j < zs.length - 1; j++) {
      const [x0, x1, z0, z1] = [xs[i], xs[i + 1], zs[j], zs[j + 1]];
      const x = (x0 + x1) / 2;
      const z = (z0 + z1) / 2;
      let material = materials.paving;

      if (Math.max(Math.abs(x), Math.abs(z)) > wallOuter) {
        material = materials.meadow;
      } else if (onLine(x) || onLine(z)) {
        material = materials.rose;
      }

      if (!surfaces.has(material)) surfaces.set(material, []);
      surfaces.get(material).push([x0, z0], [x0, z1], [x1, z1], [x1, z0]);
    }
  }

  for (const [material, corners] of surfaces) {
    const { tileWidth = 16, tileHeight = 16 } = material.userData;
    const geometry = new THREE.BufferGeometry();
    const set = (name, values, size) =>
      geometry.setAttribute(
        name,
        new THREE.Float32BufferAttribute(values.flat(), size),
      );

    set(
      "position",
      corners.map(([x, z]) => [x, groundAt(x), z]),
      3,
    );
    set(
      "uv",
      corners.map(([x, z]) => [x / tileWidth, z / tileHeight]),
      2,
    );
    geometry.setIndex(
      Array.from({ length: corners.length / 4 }, (_, i) =>
        [0, 1, 2, 0, 2, 3].map((k) => i * 4 + k),
      ).flat(),
    );
    geometry.computeVertexNormals();

    const mesh = new THREE.Mesh(geometry, material);

    mesh.receiveShadow = true;
    (material === materials.meadow ? migrash : parent).add(mesh);
  }
}

// Distances outward at which the slopes are sampled.
export const RINGS = [
  ...Array.from({ length: 33 }, (_, i) => i * 60),
  2100,
  2350,
  2650,
  3000,
  3500,
  4200,
  5500,
  8000,
];

// Rashi 40:2: "a very high mountain", as it will be.
function createSlopes(parent, materials) {
  const perSide = 40;
  const around = perSide * 4;
  const positions = [];
  const colours = [];
  const index = [];
  const low = new THREE.Color(0x6f8a45);
  const high = new THREE.Color(0xa89b68);
  const colour = new THREE.Color();

  // The first ring is tucked under the edge of the open space.
  [-12, ...RINGS].forEach((out, r) => {
    for (let i = 0; i <= around; i++) {
      const side = Math.floor(i / perSide) % 4;
      const a = ((i % perSide) / perSide) * 2 * EDGE - EDGE;
      const [ex, ez] = [
        [EDGE, a],
        [-a, EDGE],
        [-EDGE, -a],
        [a, -EDGE],
      ][side];
      const scale = 1 + out / Math.hypot(ex, ez);
      const [x, z] = [ex * scale, ez * scale];
      const y = out < 0 ? groundAt(ex) - 0.6 : hillsAt(x, z);

      positions.push(x, y, z);
      colour.lerpColors(
        low,
        high,
        0.5 + 0.5 * Math.sin(x / 97 + Math.sin(z / 61) * 2) * Math.cos(z / 113),
      );
      colours.push(colour.r, colour.g, colour.b);

      if (r === 0 || i === 0) continue;

      const b = r * (around + 1) + i;
      const c = b - around - 1;

      index.push(c - 1, c, b, c - 1, b, b - 1);
    }
  });

  const geometry = new THREE.BufferGeometry();

  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3),
  );
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colours, 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();

  const mesh = new THREE.Mesh(geometry, materials.hills);

  parent.add(mesh);
}

// Trees, all of them outside the mount: Rashi (Devarim 16:21) has a warning
// against planting one on it. 47:7, 47:12: very many on the river's banks.
function createTrees(parent) {
  const random = randomGenerator(404);
  const trees = [];

  for (let out = 40; out < 3600; out += 24) {
    for (const bank of [-1, 1]) {
      for (const row of [0, 1]) {
        const x = EDGE + out + random() * 14;
        const away = riverWidth(x) / 2 + 14 + row * 24 + random() * 10;

        trees.push([x, T.riverZ + bank * away, 1.1 + random() * 0.6]);
      }
    }
  }

  for (let i = 0; i < 1500; i++) {
    const angle = random() * Math.PI * 2;
    const [c, s] = [Math.cos(angle), Math.sin(angle)];
    const edge = EDGE / Math.max(Math.abs(c), Math.abs(s));
    const out = edge + 60 + random() * 2200;
    const [x, z] = [c * out, s * out];

    if (x > 0 && Math.abs(z - T.riverZ) < 160) continue;

    trees.push([x, z, 0.6 + random() * 0.6]);
  }

  const crown = new THREE.IcosahedronGeometry(7, 1);
  const trunk = new THREE.CylinderGeometry(0.8, 1.2, 9, 6);

  crown.translate(0, 13, 0);
  trunk.translate(0, 3.5, 0);

  const add = (geometry, colour) => {
    const mesh = new THREE.InstancedMesh(
      geometry,
      new THREE.MeshStandardMaterial({ color: colour, roughness: 1 }),
      trees.length,
    );

    // Too many to test at every step of a walk.
    mesh.raycast = () => {};
    parent.add(mesh);

    return mesh;
  };
  const crowns = add(crown, 0xffffff);
  const trunks = add(trunk, 0x6b4a30);
  const matrix = new THREE.Matrix4();
  const colour = new THREE.Color();

  trees.forEach(([x, z, size], i) => {
    matrix.makeScale(size, size, size).setPosition(x, hillsAt(x, z) - 1, z);
    crowns.setMatrixAt(i, matrix);
    trunks.setMatrixAt(i, matrix);
    crowns.setColorAt(
      i,
      colour.setHSL(0.22 + random() * 0.1, 0.4, 0.2 + random() * 0.12),
    );
  });
}

// The river's width outside the mount.
export const riverWidth = (x) => 40 + Math.max(x - EDGE, 0) * 0.03;

export function createLandscape(parent, materials) {
  const hills = part(parent, "thirdHills");

  createTop(parent, materials);
  createSlopes(hills, materials);
  createTrees(hills);
}
