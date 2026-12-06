import * as THREE from "three";
import { part } from "../../layout/placement.js";
import { add, rod } from "../mishkan/shapes.js";
import { blockOf } from "../thirdTemple/boxes.js";
import { opinions } from "../../opinions.js";
import { LEVELS, YAM as Y } from "./dimensions.js";

export const waterMaterial = new THREE.MeshStandardMaterial({
  color: 0x4f7f95,
  roughness: 0.1,
  metalness: 0.1,
});

// An ox facing +X, its hindquarters 3.1 amot from the middle of the Yam.
// Reconstruction: its form.
function createOx(parent, copper, angle, across) {
  const side = new THREE.Group();
  const ox = new THREE.Group();
  const h = Y.oxHeight;
  const ellipsoid = (x, y, [a, b, c], tilt = 0) => {
    const geometry = new THREE.SphereGeometry(1, 20, 14);

    geometry.scale(a, b, c);
    add(ox, geometry, copper, x, y, 0).rotation.z = tilt;
  };

  side.rotation.y = angle;
  ox.position.z = across;
  side.add(ox);
  parent.add(side);

  ellipsoid(4.9, h - 0.9, [1.8, 0.9, 0.6]);
  ellipsoid(6.6, h - 0.5, [0.8, 0.55, 0.42], 0.5);
  ellipsoid(7.4, h - 0.35, [0.62, 0.36, 0.32], -0.45);

  for (const z of [-0.32, 0.32]) {
    for (const x of [3.8, 6]) {
      rod(ox, [x, 0, z], [x, h - 1.1, z], 0.18, copper);
    }

    // Horns.
    rod(ox, [7.1, h - 0.15, z * 0.6], [7.2, h + 0.2, z * 1.7], 0.07, copper);
    rod(ox, [7.2, h + 0.2, z * 1.7], [7.35, h + 0.6, z * 1.4], 0.05, copper);
  }
}

// 7:39, "from the right shoulder of the House, eastward, opposite the
// south": Radak and Metzudat David, in the court's south-east; Rashi, in
// its north-east, "mimul negev" being away from the south. Reconstruction:
// the same distance from the axis either way.
export function createYam(scene, materials) {
  opinions(scene, "firstYam", (group, option) => {
    buildYam(group, materials, option === "rashi" ? -Y.z : Y.z);
  });
}

function buildYam(scene, materials, z) {
  const yam = part(scene, "firstYam");
  const { copper } = materials;
  const bottom = Y.oxHeight;
  const round = bottom + Y.squareHeight;
  const top = round + Y.roundHeight;

  yam.position.set(Y.x, LEVELS.inner, z);

  // 7:25: three to each wind, their hindquarters inward.
  for (let side = 0; side < 4; side++) {
    for (const across of [-2.2, 0, 2.2]) {
      createOx(yam, copper, (side * Math.PI) / 2, across);
    }
  }

  blockOf(yam, [-Y.half, Y.half, bottom, round, -Y.half, Y.half], copper);

  // 7:26: a handbreadth thick, its lip like a cup's, a lily's flower.
  const inner = Y.half - 0.25 - Y.thickness;
  const wall = new THREE.LatheGeometry(
    [
      [Y.half - 0.25, 0],
      [Y.half - 0.25, Y.roundHeight - 0.6],
      [Y.half, Y.roundHeight],
      [Y.half - 0.05, Y.roundHeight],
      [inner, Y.roundHeight - 0.6],
      [inner, 0],
    ].map(([r, y]) => new THREE.Vector2(r, y)),
    96,
  );
  const position = wall.attributes.position;

  for (let i = 0; i < position.count; i++) {
    if (position.getY(i) < Y.roundHeight - 0.01) continue;

    const angle = Math.atan2(position.getZ(i), position.getX(i));

    // Twelve petals.
    position.setY(i, Y.roundHeight - 0.3 * (1 - Math.abs(Math.cos(6 * angle))));
  }

  wall.computeVertexNormals();
  add(yam, wall, copper, 0, round, 0);

  const water = add(
    yam,
    new THREE.CircleGeometry(inner, 64),
    waterMaterial,
    0,
    top - 0.75,
    0,
  );

  water.rotation.x = -Math.PI / 2;
  water.castShadow = false;

  // 7:24; Rashi: two rows of knobs on the square part, ten amot to a side.
  // II Chronicles 4:3, "the likeness of oxen"; Metzudat David: the knobs
  // were made like oxen's heads. Reconstruction: their size and form.
  opinions(yam, "yamKnobs", (group, option) => {
    const make = option === "oxHeads" ? oxHead : sphereKnob;

    for (const y of [round - 0.35, round - 0.8]) {
      for (let d = -4.75; d < 5; d += 0.5) {
        for (const side of [-1, 1]) {
          make(group, copper, d, y, side * Y.half, side > 0 ? 0 : Math.PI);
          make(group, copper, side * Y.half, y, d, (side * Math.PI) / 2);
        }
      }
    }
  });
}

const knob = new THREE.SphereGeometry(0.17, 10, 8);

function sphereKnob(parent, copper, x, y, z) {
  add(parent, knob, copper, x, y, z);
}

const muzzle = new THREE.BoxGeometry(0.22, 0.26, 0.2);
const horn = new THREE.ConeGeometry(0.035, 0.16, 6);

// A small ox's head standing out from the wall, `turn` toward its face.
function oxHead(parent, copper, x, y, z, turn) {
  const head = new THREE.Group();

  head.position.set(x, y, z);
  head.rotation.y = turn;
  parent.add(head);
  add(head, muzzle, copper, 0, 0, 0.1);

  for (const side of [-1, 1]) {
    const mesh = add(head, horn, copper, side * 0.12, 0.17, 0.06);

    mesh.rotation.z = -side * 0.6;
  }
}
