import * as THREE from "three";
import { createBlock } from "../../buildingBlocks.js";
import { part } from "../../layout/placement.js";
import { createFace } from "../heichal/weaving.js";
import { MISHKAN as M } from "./dimensions.js";
import { add, passable, peg, rod } from "./shapes.js";

const B = M.boards;
const C = M.curtains;
const EAST = M.entranceX;
const WEST = EAST - M.length;
const halfWidth = M.width / 2;
// Outer faces of the boards.
const outerWest = WEST - B.thickness;
const outerSide = halfWidth + B.thickness;
const PAROCHET = EAST - M.parochetFromEntrance;

// Shemot 26:15-25: twenty boards on the north and south and eight on the
// west, each standing in two silver sockets. Their tenons are hidden in
// the sockets.
function createBoards(scene, materials) {
  const group = part(scene, "mishkanBoards");
  const bodyHeight = M.height - B.socketHeight;

  // `along` is the board's centre on its wall; `place` turns it into x, z.
  const board = (along, place, turned) => {
    const block = (width, height, offset, y, material) => {
      const [x, z] = place(along + offset);

      add(
        group,
        turned
          ? new THREE.BoxGeometry(B.thickness, height, width - B.joint)
          : new THREE.BoxGeometry(width - B.joint, height, B.thickness),
        material,
        x,
        y,
        z,
      );
    };

    block(
      B.width,
      bodyHeight,
      0,
      B.socketHeight + bodyHeight / 2,
      materials.gold,
    );

    for (const side of [-1, 1]) {
      block(
        B.width / 2,
        B.socketHeight,
        (side * B.width) / 4,
        B.socketHeight / 2,
        materials.silver,
      );
    }
  };

  for (let i = 0; i < M.length / B.width; i++) {
    for (const side of [-1, 1]) {
      board(
        EAST - (i + 0.5) * B.width,
        (x) => [x, side * (halfWidth + B.thickness / 2)],
        false,
      );
    }
  }

  // The two corner boards close the thickness of the side walls (Rashi,
  // Shemot 26:23).
  for (let i = 0; i < (2 * outerSide) / B.width; i++) {
    board(
      -outerSide + (i + 0.5) * B.width,
      (z) => [WEST - B.thickness / 2, z],
      true,
    );
  }
}

// The lower curtains, seen from within as the ceiling. Where they hang down
// outside the boards the goat hair covers them.
function createCeiling(scene, materials) {
  const group = part(scene, "mishkanCurtains");

  createBlock(
    group,
    EAST - outerWest,
    C.thickness,
    2 * outerSide,
    (EAST + outerWest) / 2,
    M.height + C.thickness / 2,
    0,
    materials.lionCloth,
  );

  // The gold clasps that join the two halves, above the parochet. Shabbat
  // 99a: they looked like stars in the sky.
  const spacing = C.curtainLength / C.clasps;

  for (let z = spacing / 2; z < halfWidth; z += spacing) {
    for (const side of [-1, 1]) {
      rod(
        group,
        [PAROCHET - 0.3, M.height - 0.03, side * z],
        [PAROCHET + 0.3, M.height - 0.03, side * z],
        0.05,
        materials.gold,
      );
    }
  }
}

function createTentCover(scene, materials) {
  const group = part(scene, "mishkanTent");
  const t = C.thickness;
  const bottom = M.height + t;
  const top = bottom + t;
  // Past the pillars and the screen.
  const front = EAST + M.pillars.socketSide + 0.2;
  const back = outerWest - t;
  const length = front - back;
  const middle = (front + back) / 2;
  const width = 2 * (outerSide + t);
  const goat = materials.goatHair;

  createBlock(group, length, t, width, middle, (top + bottom) / 2, 0, goat);

  for (const side of [-1, 1]) {
    const height = bottom - C.goatBottom;

    createBlock(
      group,
      length,
      height,
      t,
      middle,
      C.goatBottom + height / 2,
      side * (outerSide + t / 2),
      goat,
    );

    for (let x = back + 2; x < front; x += 4) {
      peg(
        group,
        materials,
        [x, C.goatBottom, side * (outerSide + t)],
        [0, side],
        1.2,
      );
    }
  }

  // Behind, down to the ground.
  createBlock(
    group,
    t,
    bottom,
    2 * outerSide,
    outerWest - t / 2,
    bottom / 2,
    0,
    goat,
  );

  for (let z = -outerSide + 2; z < outerSide; z += 4) {
    peg(group, materials, [back, 0.3, z], [-1, 0], 0.8);
  }

  // The fold over the front (Shemot 26:9).
  createBlock(
    group,
    t,
    C.frontFold + 2 * t,
    width,
    front + t / 2,
    top - C.frontFold / 2 - t,
    0,
    goat,
  );

  // Over the roof alone, thirty by ten (Rashi, Shemot 26:14).
  const covers = part(scene, "mishkanCovers");

  [materials.ramSkin, materials.tachash].forEach((skin, i) => {
    createBlock(
      covers,
      M.length - 2 * i * C.coverInset,
      t,
      M.width - 2 * i * C.coverInset,
      (EAST + WEST) / 2,
      top + (i + 0.5) * t,
      0,
      skin,
    );
  });
}

// Pillars across the width, and a hanging of ten by ten on their east side.
function createHanging(
  group,
  materials,
  { x, count, socket, eastCloth, westCloth },
) {
  const P = M.pillars;
  const t = C.clothThickness;
  const pillarX = x - t - P.socketSide / 2;
  const spacing = M.width / count;

  for (let i = 0; i < count; i++) {
    const z = -halfWidth + (i + 0.5) * spacing;

    add(
      group,
      new THREE.BoxGeometry(P.socketSide, P.socketHeight, P.socketSide),
      socket,
      pillarX,
      P.socketHeight / 2,
      z,
    );
    add(
      group,
      new THREE.CylinderGeometry(P.radius, P.radius, M.height - 0.05, 20),
      materials.gold,
      pillarX,
      (M.height - 0.05) / 2,
      z,
    );
    // The hook that carries the pole.
    rod(
      group,
      [pillarX, M.height - 0.3, z],
      [x, M.height - 0.2, z],
      0.05,
      materials.gold,
    );
  }

  // Rashi, Shemot 26:32: the top of the cloth is rolled on a pole.
  rod(
    group,
    [x, M.height - 0.2, -halfWidth + 0.02],
    [x, M.height - 0.2, halfWidth - 0.02],
    0.1,
    materials.gold,
  );

  const hanging = new THREE.Group();

  for (const [facing, field] of [
    [1, eastCloth],
    [-1, westCloth],
  ]) {
    const face = createFace(field, materials.border, M.width, M.height);

    face.position.set(x + (facing * t) / 2, M.height / 2, 0);
    face.rotation.y = (facing * Math.PI) / 2;
    hanging.add(face);
  }

  passable(hanging);
  group.add(hanging);
}

export function createTent(scene, materials) {
  createBoards(scene, materials);
  createCeiling(scene, materials);
  createTentCover(scene, materials);

  // Woven, so a different figure on each face (Yoma 72b).
  createHanging(part(scene, "mishkanParochet"), materials, {
    x: PAROCHET,
    count: M.pillars.parochet,
    socket: materials.silver,
    eastCloth: materials.lionCloth,
    westCloth: materials.eagleCloth,
  });

  // Embroidered, so the same figure on both.
  createHanging(part(scene, "mishkanScreen"), materials, {
    x: EAST + M.pillars.socketSide + C.clothThickness,
    count: M.pillars.screen,
    socket: materials.copper,
    eastCloth: materials.lionCloth,
    westCloth: materials.lionCloth,
  });
}
