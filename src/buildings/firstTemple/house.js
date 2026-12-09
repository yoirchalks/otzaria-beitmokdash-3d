import * as THREE from "three";
import { opinions } from "../../opinions.js";
import { createMasonry } from "../../architecture/masonry.js";
import {
  STOREYS,
  nameRoom,
  ordinal,
  part,
} from "../../layout/placement.js";
import { add } from "../mishkan/shapes.js";
import { blockOf, onSide } from "../thirdTemple/boxes.js";
import { createCarvings } from "./carvings.js";
import { HOUSE as H, LEVELS, STEP } from "./dimensions.js";

// Built from the House's floor, which stands on a base above the court.
const ground = LEVELS.inner - LEVELS.house;
const SIDES = [1, -1];

const lowerHalf = H.half + H.wall;
const cellOuter = lowerHalf + H.cellWidths[0];
const bodyHalf = cellOuter + H.wall - 1;
const cellsEast = H.heichalEast + 3;
const cellsRoof = H.storeyHeight * H.cellWidths.length;
// Above the cells the wall has drawn in twice.
const towerHalf = lowerHalf - 2;
const towerWest = H.devirWest - H.wall + 2;

// Rashi 6:6, from Middot 4:3: five to a storey in the north and in the south,
// and in the west three, three and two. Reconstruction: their length.
const CELL = 11.6;
const GAP = 3;
const cellStarts = [0, 1, 2, 3, 4].map((i) => H.cellWest + i * (CELL + GAP));
const westCells = (storey) => {
  const count = storey === 2 ? 2 : 3;
  const length = (26 - (count - 1) * 2) / count;

  return Array.from({ length: count }, (_, i) => {
    const z = -13 + i * (length + 2);

    return [z, z + length];
  });
};

// 6:8; Rashi: the middle one of the lowest cells in the south opens outward,
// and a winding stair goes up from it.
const LULIM = { x: cellStarts[2] + 1.8, z: 1.7 - cellOuter, radius: 1.65 };
const southDoor = [cellStarts[2] + 7, cellStarts[2] + 10];

// Each cell's box and name.
const CELL_ROOMS = H.cellWidths.flatMap((width, storey) => {
  const y = storey * H.storeyHeight;
  const high = [y, y + H.cellHeight];
  const name = (i, side) =>
    `התא ה${ordinal(i)} ${side}, בדיוטה ${STOREYS[storey]}`;

  return [
    ...westCells(storey).map((z, i) => [
      [H.cellWest, H.cellWest + width, ...high, ...z],
      name(i, "במערב"),
    ]),
    ...SIDES.flatMap((side) =>
      cellStarts.map((x, i) => [
        onSide(side, [x, x + CELL, ...high, cellOuter - width, cellOuter]),
        name(i, side > 0 ? "בצפון" : "בדרום"),
      ]),
    ),
  ];
});

function cellVoids() {
  const voids = CELL_ROOMS.map(([box]) => box);

  H.cellWidths.forEach((width, storey) => {
    const y = storey * H.storeyHeight;
    const door = [y, y + 4];

    for (const [, z] of westCells(storey).slice(0, -1)) {
      voids.push([H.cellWest + 1.3, H.cellWest + 3.3, ...door, z, z + 2]);
    }

    for (const side of SIDES) {
      cellStarts.forEach((x, i) => {
        // From cell to cell.
        if (i < 4) {
          voids.push(
            onSide(side, [x + CELL, x + CELL + GAP, ...door, 16.2, 17.7]),
          );
        }
      });
      voids.push(
        onSide(side, [
          H.cellWest + 1.3,
          H.cellWest + 3.3,
          ...door,
          13,
          cellOuter - width,
        ]),
      );
    }
  });

  // The stair's opening in the ceilings, and the way in from the south.
  const { x, z, radius } = LULIM;

  voids.push(
    [
      x - radius - 0.1,
      x + radius + 0.1,
      0,
      cellsRoof - 1,
      -cellOuter,
      z + radius + 0.05,
    ],
    [...southDoor, 0, 4, -bodyHalf, -cellOuter],
  );

  return voids;
}

// 6:4; Rashi: narrow inside and wide outside.
// I Kings 6:4: Rashi, narrow inside and wide outside; Targum Yonatan (Radak),
// open inside and shut outside. Reconstruction: for Targum Yonatan, an amah
// of wall left outside.
function windowVoids(option) {
  return [8, 14, 20, 26, 32].flatMap((d) =>
    SIDES.flatMap((side) => {
      const x = H.heichalEast - d;

      if (option === "targumYonatan") {
        const inner = [x - 1.5, x + 1.5, 21, 27, H.half - 0.1, towerHalf - 1];

        return [onSide(side, inner)];
      }

      return [
        onSide(side, [x - 0.5, x + 0.5, 22, 26, H.half - 0.1, 11.5]),
        onSide(side, [x - 1.5, x + 1.5, 21, 27, 11.5, towerHalf]),
      ];
    }),
  );
}

// Reconstruction: windows of the upper storeys, whose rooms are not shown.
function upperWindowVoids() {
  return [42, 72, 102].flatMap((y) =>
    [10, 22, 34, 46, 58].flatMap((d) => {
      const x = H.heichalEast - d;

      return SIDES.map((side) =>
        onSide(side, [x - 1, x + 1, y, y + 5, towerHalf - 1.5, towerHalf]),
      );
    }),
  );
}

// 6:20: the Devir twenty high. Rashi: its upper storey lower than the
// Heichal's. Bava Batra 98b, R. Chanina: the twenty are counted from the
// edge of the keruvim upward, so the Devir is thirty, as the House.
const DEVIR_HEIGHTS = { rashi: H.devirHeight, rabbiChanina: H.heichalHeight };

const door = ({ half, height }, x0, x1) => [x0, x1, 0, height, -half, half];

const DOORS = {
  ulam: door(H.ulamDoor, H.ulamEast, H.east),
  heichal: door(H.heichalDoor, H.heichalEast, H.ulamWest),
  devir: door(H.devirDoor, H.devirEast, H.heichalWest),
};

const VOIDS = [
  ...Object.values(DOORS),
  [H.ulamWest, H.ulamEast, 0, H.ulamHeight, -H.half, H.half],
  [H.heichalWest, H.heichalEast, 0, H.heichalHeight, -H.half, H.half],
  [H.devirWest, H.devirEast, 0, H.devirHeight, -H.half, H.half],
  ...cellVoids(),
  ...upperWindowVoids(),
  // The parapet.
  [
    H.heichalEast,
    H.east - 1,
    H.top - H.parapet,
    H.top,
    1 - lowerHalf,
    lowerHalf - 1,
  ],
  [
    towerWest + 1,
    H.heichalEast,
    H.top - H.parapet,
    H.top,
    1 - towerHalf,
    towerHalf - 1,
  ],
];

function createUlam(house, materials) {
  const ulam = part(house, "firstUlam");

  createMasonry(
    ulam,
    [[H.heichalEast, H.east, ground, H.top, -lowerHalf, lowerHalf]],
    VOIDS,
    materials.stone,
  );

  // Reconstruction, from Middot 3:6: a landing and twelve steps.
  const landing = H.east + H.ulamLanding;

  for (let i = 0; i < H.ulamSteps; i++) {
    const x = i ? landing + (i - 1) * STEP : H.east;

    blockOf(
      ulam,
      [x, i ? x + STEP : landing, ground, -i * STEP, -13, 13],
      materials.carvedStone,
    );
  }
}

// II Chronicles 3:6; Rashi: precious stones set in the gold of the walls.
// Reconstruction: in the bands between the rows of figures.
function createGems(parent, x0, x1) {
  const gem = new THREE.OctahedronGeometry(0.14);
  const colours = [0x9b1230, 0x1d4fa3, 0x11794f, 0x6b3fa0].map(
    (color) =>
      new THREE.MeshStandardMaterial({ color, roughness: 0.1, metalness: 0.2 }),
  );
  let i = 0;

  for (const y of [8, 16]) {
    for (let x = x0 + 1; x < x1; x++) {
      for (const side of SIDES) {
        add(
          parent,
          gem,
          colours[i++ % colours.length],
          x,
          y,
          side * (H.half - 0.07),
        ).castShadow = false;
      }
    }
  }
}

// 6:15-22, 6:29-30: cedar over the stone, carved and overlaid with gold, the
// floor too.
function createRoom(
  parent,
  x0,
  x1,
  height,
  carved,
  floorGold,
  gold,
  windows = [],
) {
  const t = 0.05;

  createMasonry(
    parent,
    [
      [x0, x1, 0, height, -H.half, t - H.half],
      [x0, x1, 0, height, H.half - t, H.half],
      [x0, x0 + t, 0, height, -H.half, H.half],
      [x1 - t, x1, 0, height, -H.half, H.half],
    ],
    [
      [x0 + t, x1 - t, 0, height, t - H.half, H.half - t],
      [H.devirEast - 1, H.heichalWest + 1, ...DOORS.devir.slice(2)],
      [H.heichalEast - 1, H.ulamWest, ...DOORS.heichal.slice(2)],
      ...windows,
    ],
    carved,
  );
  blockOf(parent, [x0, x1, height - t, height, -H.half, H.half], gold);
  blockOf(parent, [x0, x1, 0, t, -H.half, H.half], floorGold);
  createGems(parent, x0, x1);
}

function createHeichal(house, materials) {
  const heichal = part(house, "firstHeichal");
  const devir = part(house, "firstDevir");
  const carved = createCarvings();
  const floorGold = materials.gold.clone();

  floorGold.color.set(0xb98a35);
  floorGold.roughness = 0.42;

  createMasonry(
    heichal,
    [[H.west, cellsEast, ground, 0, -bodyHalf, bodyHalf]],
    VOIDS,
    materials.stone,
  );

  // II Chronicles 3:4, "and the height a hundred and twenty": Rashi, the
  // whole House, thirty to the first ceiling and upper storeys above;
  // Metzudat David, perhaps the Ulam alone, the House being thirty.
  // Reconstruction: for Metzudat David, an amah of roof and the parapet
  // above the thirty. Within each, the Devir's height (see DEVIR_HEIGHTS).
  opinions(heichal, "firstHeight", (tall, option) => {
    const top =
      option === "rashi" ? H.top : H.heichalHeight + 1 + H.parapet;

    opinions(tall, "firstDevirHeight", (devirGroup, devirOption) => {
      opinions(devirGroup, "heichalWindows", (group, windowOption) => {
        createMasonry(
          group,
          [
            [H.cellEast, H.heichalEast, 0, cellsRoof, -lowerHalf, lowerHalf],
            [towerWest, H.heichalEast, cellsRoof, top, -towerHalf, towerHalf],
          ],
          [
            ...VOIDS,
            ...windowVoids(windowOption),
            [
              H.devirWest,
              H.devirEast,
              0,
              DEVIR_HEIGHTS[devirOption],
              -H.half,
              H.half,
            ],
            [
              towerWest + 1,
              H.heichalEast,
              top - H.parapet,
              top,
              1 - towerHalf,
              towerHalf - 1,
            ],
          ],
          materials.stone,
        );
      });
    });
  });

  opinions(heichal, "heichalWindows", (group, option) => {
    createRoom(
      group,
      H.heichalWest,
      H.heichalEast,
      H.heichalHeight,
      carved,
      floorGold,
      materials.gold,
      windowVoids(option),
    );
  });
  opinions(devir, "firstDevirHeight", (group, option) => {
    createRoom(
      group,
      H.devirWest,
      H.devirEast,
      DEVIR_HEIGHTS[option],
      carved,
      floorGold,
      materials.gold,
    );
  });

  // 6:31-35: leaves carved and overlaid with gold, shown open: the Heichal's
  // in the thickness of the wall, the Devir's inside (Radak 8:8: they were not
  // shut, for the poles).
  const leaf = 0.2;

  for (const side of SIDES) {
    const { half, height } = H.heichalDoor;

    blockOf(
      heichal,
      onSide(side, [
        H.heichalEast,
        H.heichalEast + half,
        0.05,
        height,
        half - leaf,
        half,
      ]),
      carved,
    );
    blockOf(
      devir,
      onSide(side, [
        H.devirEast - 0.05 - leaf,
        H.devirEast - 0.05,
        0.05,
        H.devirDoor.height,
        H.devirDoor.half,
        2 * H.devirDoor.half,
      ]),
      carved,
    );
  }
}

function createLulim(house, materials) {
  const lulim = part(house, "firstLulim");
  const { x, z, radius } = LULIM;
  const turn = Math.PI / 6;
  const wedge = new THREE.Shape();

  wedge.moveTo(0, 0);
  wedge.lineTo(radius * Math.cos(turn / 2), -radius * Math.sin(turn / 2));
  wedge.absarc(0, 0, radius, -turn / 2, turn / 2, false);
  wedge.closePath();

  const tread = new THREE.ExtrudeGeometry(wedge, {
    depth: STEP,
    bevelEnabled: false,
    curveSegments: 4,
  });

  tread.rotateX(-Math.PI / 2);

  // A turn to each storey, up to the third.
  for (let i = 0; i < 24; i++) {
    const step = add(lulim, tread, materials.carvedStone, x, i * STEP, z);

    step.rotation.y = i * turn;
  }

  const height = 2 * H.storeyHeight + 3;

  add(
    lulim,
    new THREE.CylinderGeometry(0.25, 0.25, height, 12),
    materials.carvedStone,
    x,
    height / 2,
    z,
  );
}

function createCells(house, materials) {
  const cells = part(house, "firstCells");
  const top = cellsRoof + 1;

  createMasonry(
    cells,
    [
      [H.west, H.cellEast, 0, top, -bodyHalf, bodyHalf],
      ...SIDES.map((side) =>
        onSide(side, [H.cellEast, cellsEast, 0, top, lowerHalf, bodyHalf]),
      ),
    ],
    [
      ...cellVoids(),
      // The roofs, within their parapet.
      [H.west + 1, cellsEast - 1, cellsRoof, top, 1 - bodyHalf, bodyHalf - 1],
    ],
    materials.stone,
  );

  for (const [box, name] of CELL_ROOMS) {
    nameRoom(cells, box, "firstCells", name);
  }

  // Reconstruction: steps up to the way in.
  for (let i = 0; i < -ground / STEP; i++) {
    const z = bodyHalf + i * STEP;

    blockOf(
      cells,
      [
        southDoor[0] - 1,
        southDoor[1] + 1,
        ground,
        -i * STEP,
        -z - STEP,
        -z,
      ],
      materials.carvedStone,
    );
  }

  createLulim(house, materials);
}

export function createHouse(house, materials) {
  createUlam(house, materials);
  createHeichal(house, materials);
  createCells(house, materials);
}
