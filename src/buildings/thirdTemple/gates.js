import * as THREE from "three";
import { createMasonry } from "../../architecture/masonry.js";
import { nameRoom, ordinal, part } from "../../layout/placement.js";
import { opinions } from "../../opinions.js";
import { blockOf, facing } from "./boxes.js";
import { LEVELS, THIRD as T } from "./dimensions.js";

const G = T.gate;
const CELL_PITCH = G.cell + G.cellWall;
const CELLS_START = G.halfWidth + G.cellGap;
// The cells stand against the wall's outer face, a wall `thick` amot thick.
const cellsOut = (thick) => thick + G.cell + G.cellWall;

export const CELLS_END = CELLS_START + 3 * CELL_PITCH + G.cellWall;

// Along the wall, from the opening outward: wall, cell, wall, cell, ...
const cells = [0, 1, 2].map((i) => {
  const from = CELLS_START + G.cellWall + i * CELL_PITCH;

  return [from, from + G.cell];
});

const bothSides = (a0, a1) => [
  [a0, a1],
  [-a1, -a0],
];

const GATE_NAMES = { east: "המזרחי", north: "הצפוני", south: "הדרומי" };

// Each cell is named by its side of the gate, counted from the opening.
function nameCells(parent, { side, floor, ulamOutside, thick }, box) {
  const court = ulamOutside ? "הפנימית" : "החיצונה";
  const [after, before] =
    side === "east" ? ["מצפון", "מדרום"] : ["ממזרח", "ממערב"];
  const half = G.cellWall / 2;

  cells.forEach(([a0, a1], i) => {
    bothSides(a0 - half, a1 + half).forEach((span, s) => {
      nameRoom(
        parent,
        box(thick, cellsOut(thick), floor, floor + G.cellsHeight, ...span),
        parent.userData.structureId,
        `התא ה${ordinal(i)} ${s ? before : after} לשער ${GATE_NAMES[side]} של החצר ${court}`,
      );
    });
  });
}

// The openings a gate makes in the court's wall. 40:16; Rashi: the cells have
// windows into the court too.
export function gateWallVoids({
  side,
  wall,
  floor,
  height = G.height,
  thick = T.wall,
}) {
  const { box } = facing(side, wall);

  return [
    box(0, thick, floor, floor + height, -G.halfWidth, G.halfWidth),
    ...cells
      .flatMap(([a0, a1]) =>
        bothSides((a0 + a1) / 2 - 0.3, (a0 + a1) / 2 + 0.3),
      )
      .map(([a0, a1]) => box(0, thick, floor + 5, floor + 8, a0, a1)),
  ];
}

// A round pillar with a capital like a palm's crown.
function createPillar(parent, material, [x, z], floor) {
  const crown = 4;
  const shaft = G.pillarHeight - crown;
  const r = G.pillarRadius;
  const add = (geometry, y) => {
    const mesh = new THREE.Mesh(geometry, material);

    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
  };

  add(new THREE.CylinderGeometry(r * 0.85, r, shaft, 20), floor + shaft / 2);

  for (let i = 0; i < 10; i++) {
    const angle = (i / 10) * Math.PI * 2;
    const at = (out, y) =>
      new THREE.Vector3(Math.cos(angle) * out, y, Math.sin(angle) * out);
    const frond = new THREE.QuadraticBezierCurve3(
      at(r * 0.5, -0.6),
      at(r * 1.1, crown * 1.1),
      at(r * 2.4, crown * 0.45),
    );

    add(new THREE.TubeGeometry(frond, 8, 0.24, 6), floor + shaft);
  }

  add(
    new THREE.CylinderGeometry(r * 0.9, r * 0.7, crown, 12),
    floor + shaft + crown / 2,
  );
}

// A court's gate. The outer court's ulam is inside the wall, and the inner
// court's outside it and beyond the cells, so that they face one another
// (Rashi 40:9, 40:31; TYT 20). `base` is where the masonry starts.
export function createGate(
  parent,
  materials,
  {
    side,
    wall,
    floor,
    base,
    steps,
    ulamOutside,
    stone = "marble",
    leaves = "gold",
    frame = "ekdach",
    height = G.height,
    shuttable = false,
    thick = T.wall,
  },
) {
  const CELLS_OUT = cellsOut(thick);
  const { box, point } = facing(side, wall);
  const ulamOuter = G.ulamHalf + G.ulamWall;
  const [u0, u1] = ulamOutside
    ? [CELLS_OUT, CELLS_OUT + G.ulamDepth]
    : [-G.ulamDepth, 0];
  const pillarsAt = ulamOutside ? u1 + G.pillarRadius : u0 - G.pillarRadius;
  const front = ulamOutside ? u1 + 2 * G.pillarRadius : CELLS_OUT;
  const ceiling = floor + height;

  // Each part of the gate has its own entry in the info panel.
  const id = ulamOutside ? "thirdInnerGate" : "thirdOuterGate";
  const cellsPart = part(parent, `${id}Cells`);
  const ulamPart = part(parent, `${id}Ulam`);
  const stepsPart = part(parent, `${id}Steps`);
  const pillarsPart = part(parent, "thirdGatePillars");

  const footings = [box(thick, CELLS_OUT, base, floor, -CELLS_END, CELLS_END)];
  const cellBlocks = bothSides(CELLS_START, CELLS_END).map(([a0, a1]) =>
    box(thick, CELLS_OUT, floor, floor + G.cellsHeight, a0, a1),
  );
  const ulamBlock = box(u0, u1, floor, ceiling + G.roof, -ulamOuter, ulamOuter);

  if (ulamOutside) {
    footings.push(box(u0, front, base, floor, -ulamOuter, ulamOuter));
  }

  const voids = [box(u0, u1, floor, ceiling, -G.ulamHalf, G.ulamHalf)];
  const doorway = [thick + 1.5, thick + 4.5, floor, floor + 7];

  cells.forEach(([a0, a1]) => {
    const middle = (a0 + a1) / 2;

    for (const [c0, c1] of bothSides(a0, a1)) {
      voids.push(
        box(thick, thick + G.cell, floor, floor + G.cellsHeight - 2, c0, c1),
      );
    }

    // Rashi 40:13, 40:16: the first cell opens to the gate, and each to the
    // next.
    for (const [d0, d1] of bothSides(a0 - G.cellWall, a0)) {
      voids.push(box(...doorway, d0, d1));
    }

    // Narrow inside and wide outside.
    for (const [half, o0, o1] of [
      [0.3, thick + G.cell, CELLS_OUT - 2.5],
      [1, CELLS_OUT - 2.5, CELLS_OUT],
    ]) {
      for (const [w0, w1] of bothSides(middle - half, middle + half)) {
        voids.push(box(o0, o1, floor + 5, floor + 8, w0, w1));
      }
    }
  });

  // The ulam's windows (40:16).
  const u = (u0 + u1) / 2;

  for (const [half, a0, a1] of [
    [0.4, G.ulamHalf, G.ulamHalf + 2.5],
    [1.2, G.ulamHalf + 2.5, ulamOuter],
  ]) {
    for (const [w0, w1] of bothSides(a0, a1)) {
      voids.push(
        box(
          u - half,
          u + half,
          floor + height * 0.6,
          floor + height * 0.72,
          w0,
          w1,
        ),
      );
    }
  }

  nameCells(cellsPart, { side, floor, ulamOutside, thick }, box);
  createMasonry(
    part(parent, "thirdFoundations"),
    footings,
    [],
    materials.sapphire,
  );
  createMasonry(cellsPart, cellBlocks, voids, materials[stone]);
  createMasonry(ulamPart, [ulamBlock], voids, materials[stone]);

  // The way through, paved like the court.
  for (const [o0, o1, half] of [
    [0, thick, G.halfWidth],
    [thick, CELLS_OUT, CELLS_START],
    ...(ulamOutside ? [[u0, front, G.ulamHalf]] : []),
  ]) {
    blockOf(
      parent,
      box(o0, o1, floor, floor + 0.05, -half, half),
      materials.courtPaving,
    );
  }

  // A frame around the opening, on the side away from the ulam.
  const face = ulamOutside ? [-0.4, 0] : [thick, thick + 0.4];
  const jamb = G.halfWidth + 5 / 3;

  for (const [a0, a1] of bothSides(G.halfWidth, jamb)) {
    blockOf(parent, box(...face, floor, ceiling, a0, a1), materials[frame]);
  }

  blockOf(
    parent,
    box(...face, ceiling, ceiling + 2, -jamb, jamb),
    materials[frame],
  );

  const tall = (group) => {
    for (const sign of [-1, 1]) {
      createPillar(
        group,
        materials.carvedStone,
        point(pillarsAt, sign * (G.ulamHalf + G.pillarRadius)),
        floor,
      );
    }
  };

  // 40:14, "pillars sixty amot": Rashi, two pillars sixty high; Malbim, of
  // the outer court's gates, sixty pillars of an amah, an amah apart, along
  // the wall from where the cells end, in line with them. Reconstruction:
  // thirty to either side, round, as high as the cells.
  if (ulamOutside) {
    tall(pillarsPart);
  } else {
    opinions(pillarsPart, "gatePillars", (group, option) => {
      if (option === "rashi") {
        tall(group);

        return;
      }

      const out = (thick + CELLS_OUT) / 2;
      const shaft = new THREE.CylinderGeometry(0.45, 0.5, G.cellsHeight, 12);

      for (const sign of [-1, 1]) {
        for (let i = 0; i < 30; i++) {
          const [x, z] = point(out, sign * (CELLS_END + 1.5 + 2 * i));
          const mesh = new THREE.Mesh(shaft, materials.carvedStone);

          mesh.position.set(x, floor + G.cellsHeight / 2, z);
          mesh.castShadow = true;
          mesh.receiveShadow = true;
          group.add(mesh);
        }
      }
    });
  }

  // The leaves, open against the sides of the opening, or shut.
  const hang = (group, shut) => {
    for (const sign of [-1, 1]) {
      const leaf = shut
        ? [0, sign * G.halfWidth]
        : [sign * G.halfWidth, sign * (G.halfWidth - 0.4)];
      const [o0, o1] = shut ? [0.5, 0.9] : [0.5, 0.5 + G.halfWidth];

      blockOf(
        group,
        box(o0, o1, floor, ceiling, ...leaf.sort((a, b) => a - b)),
        materials[leaves],
      );
    }
  };

  // 44:1-2, "this gate shall be shut": Rashi, from Middot 4:2, the southern
  // wicket of the Heichal's gate; Malbim, the outer court's eastern gate,
  // never to be opened.
  if (shuttable) {
    opinions(parent, "thirdEastGateShut", (group, option) =>
      hang(group, option === "malbim"),
    );
  } else {
    hang(parent, false);
  }

  const stepsHalf = ulamOutside ? ulamOuter : CELLS_START;
  const lay = (group, count) => {
    for (let i = 1; i < count; i++) {
      const out = front + (i - 1) * T.step;

      blockOf(
        group,
        box(out, out + T.step, base, floor - i * T.step, -stepsHalf, stepsHalf),
        materials.carvedStone,
      );
    }
  };

  if (side === "east" && !ulamOutside) {
    opinions(stepsPart, "thirdEastSteps", (group, option) =>
      lay(group, EAST_STEPS[option]),
    );
  } else {
    lay(stepsPart, steps);
  }
}

// Rashi 40:6: twelve steps to the outer court's eastern gate, from Middot
// 2:3; Malbim 40:6: seven, as in the north and the south (40:22, 40:26).
export const EAST_STEPS = { rashi: 12, malbim: 7 };

// 40:15, "fifty amot": Rashi, the gate's height; Radak, its length, for
// the verses give no gate a height, and in the Second Temple the gates were
// ten wide and twenty high (Middot 2:3). Reconstruction: under Radak the
// gates are twenty high, and the balcony and walls follow them.
export const GATE_HEIGHTS = { rashi: G.height, radak: 20 };

// The courts' walls: a reed, six amot, as Rashi (40:5) and the TYT (8);
// Malbim 40:6, 40:11, 40:28: thirteen, two sills of six and an amah between,
// so the gates are thirteen long. Reconstruction: the inner faces stay, and
// the walls grow outward.
export const WALLS = { reed: T.wall, malbim: 13 };

export const OUTER_GATES = [
  // Pesikta deRav Kahana 18:5: the eastern gate is of one pearl.
  {
    id: "thirdOuterGateEast",
    side: "east",
    wall: T.outerCourt.east,
    steps: 12,
    stone: "pearl",
    leaves: "pearl",
    frame: "pearl",
    shuttable: true,
  },
  { side: "north", wall: T.outerCourt.half, steps: 7 },
  { side: "south", wall: T.outerCourt.half, steps: 7 },
].map((gate) => ({
  id: "thirdOuterGate",
  ...gate,
  floor: LEVELS.outer,
  base: -1,
  ulamOutside: false,
}));

export const INNER_GATES = ["east", "north", "south"].map((side) => ({
  id: side === "east" ? "thirdInnerGateEast" : "thirdInnerGate",
  side,
  wall: T.innerHalf,
  steps: 8,
  floor: LEVELS.inner,
  base: LEVELS.outer,
  ulamOutside: true,
  // Middot 2:3: all the gates were of gold but Nikanor, the eastern one.
  leaves: side === "east" ? "copper" : "gold",
}));
