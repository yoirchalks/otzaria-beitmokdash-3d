import * as THREE from "three";
import { createBlock } from "../../../buildingBlocks.js";
import { HOURS } from "../../../dailySchedule.js";
import { createDoubleDoors } from "../../doors.js";
import { GATE, MOUNT_GATES } from "./dimensions.js";

// Outward normal and along-wall direction of each wall, as [x, z].
const SIDES = {
  north: { normal: [0, 1], along: [1, 0] },
  south: { normal: [0, -1], along: [1, 0] },
  east: { normal: [1, 0], along: [0, 1] },
  west: { normal: [-1, 0], along: [0, 1] },
};

// Tadi's top: two stones leaning on each other over the opening, with
// the gatehouse built over them.
function createLeaningTop(group, materials, gate, towerHeight, depth, z) {
  const half = gate.width / 2;
  const spring = GATE.leaningSpring;
  const apex = gate.height;

  const shape = new THREE.Shape([
    new THREE.Vector2(-half, spring),
    new THREE.Vector2(0, apex),
    new THREE.Vector2(half, spring),
    new THREE.Vector2(half, towerHeight),
    new THREE.Vector2(-half, towerHeight),
  ]);
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: false,
  });

  geometry.translate(0, 0, z - depth / 2);

  const { tileWidth, tileHeight } = materials.stone.userData;
  const uv = geometry.attributes.uv;

  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, uv.getX(i) / tileWidth, uv.getY(i) / tileHeight);
  }

  const fill = new THREE.Mesh(geometry, materials.stone);

  fill.castShadow = true;
  fill.receiveShadow = true;
  group.add(fill);

  // The two stones, standing proud of both faces.
  const rise = apex - spring;
  const length = Math.hypot(half, rise) + GATE.leaningStone;
  const angle = Math.atan2(rise, half);
  const s = GATE.leaningStone;

  for (const side of [-1, 1]) {
    const stone = createBlock(
      group,
      length,
      s,
      depth + 0.4,
      side * (half / 2) - side * Math.sin(angle) * (s / 2) * -1,
      spring + rise / 2 + Math.cos(angle) * (s / 2),
      z,
      materials.carvedStone,
    );

    stone.rotation.z = -side * angle;
  }
}

// Build one gate in a local frame (x along the wall, z outward from the
// wall's inner face), then turn it into place.
function createGate(scene, materials, gate) {
  const group = new THREE.Group();

  group.userData.structureId = gate.id;
  const t = GATE.wallThickness;
  const w = gate.width;
  const h = gate.height;

  if (gate.tower) {
    const towerHeight = gate.towerHeight;
    const depth = t + GATE.towerProjection * 2;
    const z = t / 2;
    const pier = (GATE.towerWidth - w) / 2;

    for (const side of [-1, 1]) {
      createBlock(
        group,
        pier,
        towerHeight,
        depth,
        side * (w / 2 + pier / 2),
        towerHeight / 2,
        z,
        materials.stone,
      );
    }

    if (gate.leaning) {
      createLeaningTop(group, materials, gate, towerHeight, depth, z);
    } else {
      createBlock(
        group,
        w,
        towerHeight - h,
        depth,
        0,
        h + (towerHeight - h) / 2,
        z,
        materials.stone,
      );
    }

    if (gate.shushan) {
      // Middot 1:3: a depiction of Shushan the capital over the gate.
      // Reconstruction: a carved panel on the outer face.
      const panelWidth = w + 4;
      const panelHeight = towerHeight - h - 2;

      createBlock(
        group,
        panelWidth,
        panelHeight,
        0.4,
        0,
        h + 1 + panelHeight / 2,
        t + GATE.towerProjection + 0.2,
        materials.carvedStone,
      );

      createBlock(
        group,
        panelWidth - 1.5,
        panelHeight - 1.5,
        0.3,
        0,
        h + 1 + panelHeight / 2,
        t + GATE.towerProjection + 0.5,
        materials.gold,
      );
    }
  } else {
    // Lintel filling the wall above a lower opening.
    createBlock(
      group,
      w,
      GATE.wallHeight - h,
      t,
      0,
      h + (GATE.wallHeight - h) / 2,
      t / 2,
      materials.stone,
    );
  }

  // Doors, opening into the Temple Mount.
  createDoubleDoors(group, materials.copper, {
    x: 0,
    y: 0,
    z: GATE.doorThickness / 2,
    width: w,
    height: h,
    thickness: GATE.doorThickness,
    inward: [0, -1],
    hours: HOURS.mountGates,
  });

  // Place: local z = 0 is the wall's inner face.
  const { normal, along } = SIDES[gate.side];
  const inner = GATE.half;

  group.position.set(
    normal[0] * inner + along[0] * gate.at,
    0,
    normal[1] * inner + along[1] * gate.at,
  );
  group.rotation.y = Math.atan2(normal[0], normal[1]);

  scene.add(group);
}

export function createTempleMountGates(scene, materials) {
  for (const gate of MOUNT_GATES) {
    if (gate.underground) continue;

    createGate(scene, materials, gate);
  }
}
