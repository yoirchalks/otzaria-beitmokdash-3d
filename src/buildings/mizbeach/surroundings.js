import * as THREE from "three";
import { part } from "../../layout/placement.js";
import { MIZBEACH as M } from "./dimensions.js";

// Around and on the Mizbeach, in its local frame (floor at the Ezrat
// Kohanim level, +Z north).

const iron = new THREE.MeshStandardMaterial({
  color: 0x3b3a38,
  metalness: 0.7,
  roughness: 0.55,
});

const marble = new THREE.MeshStandardMaterial({
  color: 0xece8e0,
  roughness: 0.35,
});

const silver = new THREE.MeshStandardMaterial({
  color: 0xdadcde,
  metalness: 1,
  roughness: 0.25,
  envMapIntensity: 1.3,
});

const cedar = new THREE.MeshStandardMaterial({
  color: 0x8a5a3b,
  roughness: 0.85,
});

const ash = new THREE.MeshStandardMaterial({
  color: 0x77726c,
  roughness: 1,
});

const fire = new THREE.MeshStandardMaterial({
  color: 0xffb35c,
  emissive: 0xff7a1f,
  emissiveIntensity: 2.2,
  roughness: 1,
});

function add(parent, geometry, material, x, y, z) {
  const mesh = new THREE.Mesh(geometry, material);

  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);

  return mesh;
}

function box(parent, w, h, d, x, y, z, material) {
  return add(parent, new THREE.BoxGeometry(w, h, d), material, x, y, z);
}

function table(parent, x, z, material) {
  const length = 2;
  const width = 1;
  const height = 1.5;
  const leg = 1 / 8;

  box(parent, length, 1 / 8, width, x, height - 1 / 16, z, material);

  for (const dx of [-1, 1]) {
    for (const dz of [-1, 1]) {
      box(
        parent,
        leg,
        height,
        leg,
        x + dx * (length / 2 - leg),
        height / 2,
        z + dz * (width / 2 - leg),
        material,
      );
    }
  }
}

// Middot 5:2 (north to south): from the Mizbeach to the rings 8 amot, the
// place of the rings 24, from the rings to the nanasim 4, and from the
// nanasim to the Azarah wall 8; the rest of the 135 is between the ramp
// and the south wall and in the place of the nanasim.
const RINGS_FROM = M.half + 8;
const RINGS_DEPTH = 24;
const NANASIM_FROM = RINGS_FROM + RINGS_DEPTH + 4;

// Middot 3:5: north of the Mizbeach were the rings, six rows of four
// (some say four of six), where the animals were slaughtered. Spacing and
// spread are reconstruction.
function createTabaot(scene) {
  const group = part(scene, "tabaot");
  const ring = new THREE.TorusGeometry(0.35, 0.06, 6, 16);
  const plate = new THREE.CylinderGeometry(0.2, 0.2, 0.04, 12);
  const rows = 6;
  const perRow = 4;
  const rowStep = RINGS_DEPTH / rows;
  const colStep = (M.size - 8) / (perRow - 1);

  for (let r = 0; r < rows; r++) {
    const z = RINGS_FROM + rowStep * (r + 0.5);

    for (let c = 0; c < perRow; c++) {
      const x = -((perRow - 1) * colStep) / 2 + c * colStep;

      add(group, plate, iron, x, 0.02, z);

      // Raised, as when an animal's neck is held in it.
      const m = add(group, ring, iron, x, 0.3, z);
      m.rotation.y = Math.PI / 2;
    }
  }
}

// Middot 3:5: eight low pillars (nanasim) with blocks of cedar on them,
// set with iron hooks in three rows, on which the animals were hung and
// flayed; and marble tables between the pillars (Shekalim 6:4: eight, on
// which the innards were washed). Layout and sizes are reconstruction.
function createNanasim(scene) {
  const group = part(scene, "nanasim");
  const count = 8;
  const step = 3.5;
  const z = NANASIM_FROM + 6;
  const height = 4;
  const hook = new THREE.TorusGeometry(0.12, 0.025, 4, 8, Math.PI);

  for (let i = 0; i < count; i++) {
    const x = -((count - 1) * step) / 2 + i * step;

    add(
      group,
      new THREE.CylinderGeometry(0.3, 0.35, height, 12),
      marble,
      x,
      height / 2,
      z,
    );
    box(group, 1, 0.6, 1, x, height + 0.3, z, cedar);

    // Hooks in three rows on each face.
    for (let row = 0; row < 3; row++) {
      for (const side of [-1, 1]) {
        const h = add(
          group,
          hook,
          iron,
          x,
          height + 0.5 - row * 0.2,
          z + side * 0.52,
        );
        h.rotation.z = Math.PI;
      }
    }
  }

  const tables = part(scene, "shulchanotShaish");

  // Between and in front of the pillars, on the Mizbeach side.
  for (let i = 0; i < count; i++) {
    const x = -((count - 1) * step) / 2 + i * step;

    table(tables, x, z - 3, marble);
  }
}

// Shekalim 6:4: two tables west of the ramp, one of marble, on which the
// limbs were placed, and one of silver, for the service vessels. Their
// exact place is reconstruction.
function createKeveshTables(scene) {
  const x = -M.rampWidth / 2 - 2;
  const z = -M.half - 10;

  table(part(scene, "shulchanShaishKevesh"), x, z, marble);
  table(part(scene, "shulchanKesef"), x, z - 4, silver);
}

// On the top of the Mizbeach. Tamid 2:2: the ash heap (tapuach) in the
// middle. The large ma'arakhah of wood toward the east. Sizes are
// reconstruction.
function createMaarachah(scene) {
  const top = M.topHeight;
  const tapuach = part(scene, "tapuach");

  add(tapuach, new THREE.ConeGeometry(2.5, 1.6, 20), ash, 0, top + 0.8, 0);

  const group = part(scene, "maarachah");
  const log = new THREE.CylinderGeometry(0.18, 0.18, 4, 8);
  const cx = 6;

  for (let layer = 0; layer < 6; layer++) {
    for (let i = 0; i < 6; i++) {
      const offset = (i - 2.5) * 0.6;
      const y = top + 0.2 + layer * 0.34;
      const m = add(
        group,
        log,
        cedar,
        cx + (layer % 2 ? offset : 0),
        y,
        layer % 2 ? 0 : offset,
      );

      m.rotation.set(
        layer % 2 ? Math.PI / 2 : 0,
        0,
        layer % 2 ? 0 : Math.PI / 2,
      );
    }
  }

  // Flames over the pyre.
  for (let i = 0; i < 9; i++) {
    const angle = i * 2.4;
    const r = (i % 3) * 0.6;
    const flame = add(
      group,
      new THREE.ConeGeometry(0.4, 1.6 + (i % 4) * 0.4, 8),
      fire,
      cx + Math.cos(angle) * r,
      top + 2.6,
      Math.sin(angle) * r,
    );

    flame.castShadow = false;
  }
}

export function createMizbeachSurroundings(scene) {
  createTabaot(scene);
  createNanasim(scene);
  createKeveshTables(scene);
  createMaarachah(scene);
}
