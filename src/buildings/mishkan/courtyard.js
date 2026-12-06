import * as THREE from "three";
import { opinions } from "../../opinions.js";
import { createBlock } from "../../buildingBlocks.js";
import { part } from "../../layout/placement.js";
import { createFace } from "../heichal/weaving.js";
import { MISHKAN as M } from "./dimensions.js";
import { add, passable, peg } from "./shapes.js";

function createPillar(group, materials, x, z, C) {
  const r = C.pillarRadius;

  add(
    group,
    new THREE.BoxGeometry(C.socketSide, C.socketHeight, C.socketSide),
    materials.copper,
    x,
    C.socketHeight / 2,
    z,
  );
  add(
    group,
    new THREE.CylinderGeometry(r, r, C.height, 12),
    materials.acacia,
    x,
    C.height / 2,
    z,
  );

  // Shemot 38:17: heads overlaid with silver, and silver bands.
  add(
    group,
    new THREE.CylinderGeometry(r * 1.25, r * 1.25, 0.3, 12),
    materials.silver,
    x,
    C.height + 0.15,
    z,
  );

  for (const y of [0.32, 0.56, 0.8].map((k) => k * C.height)) {
    add(
      group,
      new THREE.CylinderGeometry(r * 1.1, r * 1.1, 0.08, 12),
      materials.silver,
      x,
      y,
      z,
    );
  }
}

// Pillars five amot apart along a side, the hangings reaching two and a half
// amot past each one (Baraita deMelechet haMishkan 5).
function pillarRow(length, C) {
  const s = C.pillarSpacing;

  return Array.from(
    { length: length / s },
    (_, i) => (i + 0.5) * s - length / 2,
  );
}

// Fifty-six pillars: twenty on the north and south, ten on the west and three
// on either side of the gate (Shemot 27:10-15). The gate's four make sixty.
// Rashi, Shemot 27:14: a pillar stands in the south-eastern corner, and the
// three of the shoulder five, ten and fifteen amot from it. Reconstruction:
// so all along, each side's row reaching its corner going round the court.
function pillarPositions(C, corners) {
  const halfLength = C.length / 2;
  const halfWidth = C.width / 2;
  const shift = corners ? C.pillarSpacing / 2 : 0;
  const long = pillarRow(C.length, C).map((x) => x + shift);
  const short = pillarRow(C.width, C).map((z) => z - shift);
  const shoulder = corners
    ? [1, 2, 3].flatMap((i) => [
        halfWidth - i * C.pillarSpacing,
        i * C.pillarSpacing - halfWidth,
      ])
    : short.filter((z) => Math.abs(z) > C.gateWidth / 2);

  return [
    ...long.flatMap((x) => [
      [x, -halfWidth],
      [x, halfWidth],
    ]),
    ...short.map((z) => [-halfLength, z]),
    ...shoulder.map((z) => [halfLength, z]),
  ];
}

// `C` is the court's measures, by the opinion shown (see altar.js).
export function createCourtyard(scene, materials, C = M.court) {
  const group = part(scene, "mishkanCourt");
  const halfLength = C.length / 2;
  const halfWidth = C.width / 2;
  // The hangings run along the outer face of the pillars.
  const out = C.pillarRadius + C.clothThickness / 2;
  const linen = materials.plaitedLinen;
  const t = C.clothThickness;
  const y = C.height / 2;
  const shoulder = (C.width - C.gateWidth) / 2;

  opinions(group, "courtPillars", (pillars, option) => {
    for (const [x, z] of pillarPositions(C, option === "rashi")) {
      createPillar(pillars, materials, x, z, C);
    }
  });

  for (const side of [-1, 1]) {
    createBlock(
      group,
      C.length + 2 * out,
      C.height,
      t,
      0,
      y,
      side * (halfWidth + out),
      linen,
    );

    // The shoulders on either side of the gate.
    createBlock(
      group,
      t,
      C.height,
      shoulder + out,
      halfLength + out,
      y,
      side * (C.gateWidth / 2 + (shoulder + out) / 2),
      linen,
    );

    for (let x = -halfLength + 2.5; x < halfLength; x += C.pillarSpacing) {
      peg(
        group,
        materials,
        [x, 0.3, side * (halfWidth + out)],
        [0, side],
        C.pegDistance,
      );
    }
  }

  createBlock(
    group,
    t,
    C.height,
    C.width + 2 * out,
    -halfLength - out,
    y,
    0,
    linen,
  );

  for (let z = -halfWidth + 2.5; z < halfWidth; z += C.pillarSpacing) {
    peg(group, materials, [-halfLength - out, 0.3, z], [-1, 0], C.pegDistance);

    if (Math.abs(z) > C.gateWidth / 2) {
      peg(group, materials, [halfLength + out, 0.3, z], [1, 0], C.pegDistance);
    }
  }

  // Embroidered, so the same figures show on both faces (Yoma 72b).
  const gate = part(scene, "mishkanGate");
  const gateX = halfLength + C.gateDistance;

  for (const z of pillarRow(C.gateWidth, C)) {
    createPillar(gate, materials, gateX, z, C);
  }

  for (const facing of [-1, 1]) {
    const face = createFace(
      materials.gateCloth,
      materials.border,
      C.gateWidth,
      C.height,
    );

    face.position.set(gateX + out + (facing * t) / 2, y, 0);
    face.rotation.y = (facing * Math.PI) / 2;
    passable(face);
    gate.add(face);
  }
}
