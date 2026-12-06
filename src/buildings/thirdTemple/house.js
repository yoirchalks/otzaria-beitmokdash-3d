import * as THREE from "three";
import { opinions } from "../../opinions.js";
import { createColumn } from "../../architecture/column.js";
import { createMasonry } from "../../architecture/masonry.js";
import { createSlope } from "../../architecture/slope.js";
import { STOREYS, nameRoom, ordinalF, part } from "../../layout/placement.js";
import { blockOf, onSide } from "./boxes.js";
import { createCarvedGold } from "./carvings.js";
import { HOUSE as H, LEVELS, THIRD as T } from "./dimensions.js";
import { createPalmRelief } from "./palmRelief.js";

const floor = LEVELS.house;
const ground = LEVELS.outer;
const roof = floor + H.cellsRoof;
const ceiling = floor + H.interiorHeight;
const SIDES = [1, -1];

// Walls from the axis outward: the Heichal's wall 6, the cell 4, its wall 6,
// the mesibah 3 and its wall 6, of which one amah is the base (41:8).
const heichalWall = H.half + 6;
const cellOuter = heichalWall + H.cellWidths[0];
const mesibahInner = cellOuter + 6;
const mesibahOuter = mesibahInner + 3;
const bodyOuter = H.bodyHalf - 1;
// Above the cells the Heichal's wall is four amot thick (Rashi 41:6-7).
const towerHalf = H.half + 4;
const towerWest = H.kodeshWest - 4;

// R. Shemaya (TYT 64): five cells a side, each eleven long with a wall of five.
const cellStarts = [0, 1, 2, 3, 4].map((i) => H.west + 5 + i * 16);

// Each cell's box and name.
const CELL_ROOMS = H.cellWidths.flatMap((width, storey) => {
  const y = floor + storey * H.storeyHeight;
  const high = [y, y + H.cellCeiling];
  const where = `בקומה ${STOREYS[storey]}`;

  return [
    [
      [H.cellWest, H.cellWest + width, ...high, -H.half, H.half],
      `הצלע שבמערב, ${where}`,
    ],
    ...SIDES.flatMap((side) =>
      cellStarts.map((x, i) => [
        onSide(side, [x, x + 11, ...high, cellOuter - width, cellOuter]),
        `הצלע ה${ordinalF(i)} ${side > 0 ? "בצפון" : "בדרום"}, ${where}`,
      ]),
    ),
  ];
});

function cellVoids() {
  const voids = CELL_ROOMS.map(([box]) => box);

  H.cellWidths.forEach((width, storey) => {
    const y = floor + storey * H.storeyHeight;
    const door = [y, y + 6];

    for (const side of SIDES) {
      cellStarts.forEach((x, i) => {
        // From cell to cell, and on the lowest storey out to the munach.
        if (i < 4 || storey === 0) {
          voids.push(onSide(side, [x + 11, x + 16, ...door, 16.5, 19]));
        }
      });

      // To the cell behind the Kodesh HaKodashim.
      voids.push(onSide(side, [-143.5, -141.5, ...door, H.half, 17]));
    }
  });

  return voids;
}

// The TYT (64), after the Rambam on Middot 4:3 and the Bartenura: on the
// north and the south five spaces side by side in each storey, running the
// length of the House: within the Heichal's wall, the cell, within the
// cell's wall, the mesibah, and within the outer wall. Reconstruction: the
// spaces within the walls two amot wide, and a doorway through them all in
// the middle of each storey.
const SPACE_START = cellStarts[0];
const SPACE_END = cellStarts[4] + 11;
const SPACE_MIDDLE = (SPACE_START + SPACE_END) / 2;
const IN_WALLS = [
  [H.half + 2, H.half + 4],
  [cellOuter + 2, cellOuter + 4],
  [mesibahOuter + 1.5, mesibahOuter + 3.5],
];

const RAMBAM_ROOMS = H.cellWidths.flatMap((width, storey) => {
  const y = floor + storey * H.storeyHeight;
  const high = [y, y + H.cellCeiling];
  const where = `בקומה ${STOREYS[storey]}`;
  const spaces = [
    IN_WALLS[0],
    [cellOuter - Math.min(width, 4), cellOuter],
    IN_WALLS[1],
    IN_WALLS[2],
  ];
  const names = [
    "שבתוך כותל ההיכל",
    "התא",
    "שבתוך כותל התא",
    "שבתוך הכותל החיצון",
  ];

  return [
    CELL_ROOMS.find(([, name]) => name === `הצלע שבמערב, ${where}`),
    ...SIDES.flatMap((side) =>
      spaces.map(([z0, z1], i) => [
        onSide(side, [SPACE_START, SPACE_END, ...high, z0, z1]),
        `החלל ${names[i]} ${side > 0 ? "בצפון" : "בדרום"}, ${where}`,
      ]),
    ),
  ];
});

function rambamVoids() {
  const voids = RAMBAM_ROOMS.map(([box]) => box);

  H.cellWidths.forEach((width, storey) => {
    const y = floor + storey * H.storeyHeight;
    const door = [y, y + 6];

    for (const side of SIDES) {
      voids.push(
        onSide(side, [
          SPACE_MIDDLE - 1,
          SPACE_MIDDLE + 1,
          ...door,
          IN_WALLS[0][0],
          IN_WALLS[2][1],
        ]),
        onSide(side, [-143.5, -141.5, ...door, H.half, 17]),
      );

      // Out to the munach.
      if (storey === 0) {
        voids.push(onSide(side, [SPACE_END, SPACE_END + 5, ...door, 16.5, 19]));
      }
    }
  });

  return voids;
}

const CELLS_BY_FORM = {
  rashi: { rooms: CELL_ROOMS, voids: cellVoids },
  rambam: { rooms: RAMBAM_ROOMS, voids: rambamVoids },
  malbim: { rooms: CELL_ROOMS, voids: cellVoids },
};

// Narrow inside and wide outside, above the roofs of the cells (41:16, 41:26).
const WINDOWS = [-76, -84, -92, -100, -108, -119, -129];

function windowVoids() {
  return WINDOWS.flatMap((x) =>
    SIDES.flatMap((side) => [
      onSide(side, [x - 0.5, x + 0.5, roof + 2.3, roof + 4.7, 9.9, 11.5]),
      onSide(side, [x - 1.5, x + 1.5, roof + 1.5, roof + 5.5, 11.5, towerHalf]),
    ]),
  );
}

// Rashi 41:12: the projecting wings are the Beit HaChalifot. TYT 50: in their
// front wall twenty-four windows for the twenty-four watches (Sukkah 56a).
function chalifotVoids() {
  return SIDES.flatMap((side) => {
    const voids = [
      onSide(side, [H.frontWest + 2, H.ulamEast, floor, floor + 14, 20, 47]),
      onSide(side, [H.frontWest + 2, H.ulamEast, floor, floor + 7, H.half, 20]),
    ];

    for (let i = 0; i < 12; i++) {
      const z = 21.5 + (i % 6) * 4.4;
      const y = floor + (i < 6 ? 3 : 8);

      voids.push(onSide(side, [H.ulamEast, H.east, y, y + 2.5, z, z + 1.6]));
    }

    return voids;
  });
}

// 41:26: closed windows on the shoulders of the Ulam.
const shoulderWindow = [H.east - 1, H.east, floor + 33, floor + 41, 14, 17];

// 41:3, "and the doorway six amot": Rashi, its height; Radak, its depth,
// with posts of two amot either side. Reconstruction: under Radak the depth
// stands out into the Heichal, and the opening is as high as the Heichal's.
const RADAK_DOOR = { depth: 6, post: 2, height: H.heichalDoor.height };

const door = ({ half, height }, x0, x1) => [
  x0,
  x1,
  floor,
  floor + height,
  -half,
  half,
];

const DOORS = {
  ulam: door(H.ulamDoor, H.ulamEast, H.east),
  heichal: door(H.heichalDoor, H.heichalEast, H.ulamWest),
  // As high as Radak's, closed down to Rashi's where his is shown.
  kodesh: door(
    { ...H.kodeshDoor, height: RADAK_DOOR.height },
    H.kodeshEast,
    H.heichalWest,
  ),
};

const voidsFor = (form) => [
  ...Object.values(DOORS),
  [H.ulamWest, H.ulamEast, floor, floor + 70, -H.half, H.half],
  [H.heichalWest, H.heichalEast, floor, ceiling, -H.half, H.half],
  [H.kodeshWest, H.kodeshEast, floor, ceiling, -H.half, H.half],
  ...CELLS_BY_FORM[form].voids(),
  ...windowVoids(),
  ...chalifotVoids(),
  ...SIDES.map((side) => onSide(side, shoulderWindow)),
  // The parapets.
  [H.frontWest + 1, H.east - 1, H.top - H.parapet, H.top, -49, 49],
  [
    towerWest + 1,
    H.frontWest + 1,
    H.top - H.parapet,
    H.top,
    1 - towerHalf,
    towerHalf - 1,
  ],
];

// Yeshayahu 54:12, as the Metzudot and the Radak explain it: what the sun
// shines through is of kadkod.
function createPane(parent, materials, box) {
  blockOf(parent, box, materials.kadkod).castShadow = false;
}

function createUlam(scene, materials) {
  const ulam = part(scene, "thirdUlam");
  const landing = H.east + 4;

  createMasonry(
    ulam,
    [[H.frontWest, H.east, floor, H.top, -H.frontHalf, H.frontHalf]],
    voidsFor("rashi"),
    materials.marble,
  );

  // Yeshayahu 54:11: foundations of sapphire.
  blockOf(
    part(scene, "thirdFoundations"),
    [H.frontWest, H.east, ground, floor, -H.frontHalf, H.frontHalf],
    materials.sapphire,
  );

  for (const [x0, x1, half] of [
    [H.ulamEast, H.east, H.ulamDoor.half],
    [H.ulamWest, H.ulamEast, H.half],
    [H.heichalEast, H.ulamWest, H.heichalDoor.half],
  ]) {
    blockOf(
      ulam,
      [x0, x1, floor, floor + 0.05, -half, half],
      materials.azarahPaving,
    );
  }

  // The wings to either side, in one piece with the Ulam.
  for (const side of SIDES) {
    nameRoom(
      ulam,
      onSide(side, [H.frontWest, H.east, floor, floor + 15, 20, H.frontHalf]),
      "thirdChalifot",
    );
  }

  // 41:26: palms on the shoulders, under the windows.
  const shoulders = part(scene, "thirdUlamShoulders");

  // Rashi: on either side of the doorway; Malbim: on either side of each
  // window; Metzudat David: capitals like palms on the doorposts.
  // Reconstruction: their size, and how far from the windows.
  opinions(shoulders, "ulamPalms", (group, option) => {
    for (const side of SIDES) {
      const palm = (z, y, height) =>
        createPalmRelief(group, materials.carvedStone, {
          x: H.east,
          y,
          z,
          height,
        });

      if (option === "malbim") {
        palm(side * 12.5, floor, 44);
        palm(side * 18.5, floor, 44);
      } else if (option === "metzudat") {
        const top = floor + H.ulamDoor.height;

        palm(side * (H.ulamDoor.half + 1), top - 8, 8);
      } else {
        palm(side * 15.5, floor, 30);
      }
    }
  });

  for (const side of SIDES) {
    const [x0, , ...rest] = shoulderWindow;

    createPane(
      shoulders,
      materials,
      onSide(side, [x0 + 0.3, x0 + 0.4, ...rest]),
    );
  }

  // 40:49. Reconstruction: the landing and the steps' width.
  const steps = part(scene, "thirdUlamSteps");

  blockOf(
    steps,
    [H.east, landing, LEVELS.inner, floor, -15, 15],
    materials.carvedStone,
  );

  for (let i = 1; i < 12; i++) {
    const x = landing + (i - 1) * T.step;

    blockOf(
      steps,
      [x, x + T.step, LEVELS.inner, floor - i * T.step, -15, 15],
      materials.carvedStone,
    );
  }

  // 40:49; Rashi: in place of Yachin and Boaz. Their height is as theirs
  // (I Kings 7:15-16): eighteen and a capital of five.
  const pillars = part(scene, "thirdUlamPillars");

  for (const side of SIDES) {
    createColumn(pillars, materials.copper, {
      x: H.east + 2,
      y: floor,
      z: side * 9.2,
      height: 23,
      radius: 1.2,
    });
  }

  // 41:25; Rashi: cedar beams from the Heichal's wall to the Ulam's.
  const beams = part(scene, "thirdUlamBeams");

  for (const z of [-8, -4, 0, 4, 8]) {
    blockOf(
      beams,
      [H.ulamWest, H.ulamEast, floor + 50, floor + 51, z - 0.5, z + 0.5],
      materials.wood,
    );
  }
}

function createHeichal(scene, materials, carved) {
  const heichal = part(scene, "thirdHeichal");
  const { gold } = materials;

  // The walls, cut by the cells of each opinion (see createCells).
  opinions(heichal, "thirdCellsForm", (group, form) => {
    createMasonry(
      group,
      [
        [H.cellEast, H.frontWest, floor, roof, -heichalWall, heichalWall],
        [towerWest, H.frontWest, roof, H.top, -towerHalf, towerHalf],
      ],
      voidsFor(form),
      materials.marble,
    );
  });
  blockOf(
    part(scene, "thirdFoundations"),
    [H.west, H.frontWest, ground, floor, -H.bodyHalf, H.bodyHalf],
    materials.sapphire,
  );

  for (const x of WINDOWS) {
    for (const side of SIDES) {
      nameRoom(
        heichal,
        onSide(side, [
          x - 1.5,
          x + 1.5,
          roof + 1.5,
          roof + 5.5,
          9.9,
          towerHalf,
        ]),
        "thirdHeichalWindows",
      );
      createPane(
        heichal,
        materials,
        onSide(side, [x - 0.5, x + 0.5, roof + 2.3, roof + 4.7, 11.3, 11.4]),
      );
    }
  }

  // 41:16-20; Rashi: cedar boards overlaid with gold, carved on every wall.
  const t = 0.05;
  const room = (parent, walls, x0, x1) => {
    createMasonry(
      walls,
      [
        [x0, x1, floor, ceiling, -H.half, t - H.half],
        [x0, x1, floor, ceiling, H.half - t, H.half],
        [x0, x0 + t, floor, ceiling, -H.half, H.half],
        [x1 - t, x1, floor, ceiling, -H.half, H.half],
      ],
      [
        // The room itself, and the openings in its walls.
        [x0 + t, x1 - t, floor, ceiling, t - H.half, H.half - t],
        [H.kodeshEast - 1, H.heichalWest + 1, ...DOORS.kodesh.slice(2)],
        [H.heichalEast - 1, H.ulamWest, ...DOORS.heichal.slice(2)],
        ...windowVoids(),
      ],
      carved,
    );
    blockOf(parent, [x0, x1, ceiling - t, ceiling, -H.half, H.half], gold);
    blockOf(
      parent,
      [x0, x1, floor, floor + t, -H.half, H.half],
      materials.azarahPaving,
    );
  };

  room(heichal, part(scene, "thirdCarvings"), H.heichalWest, H.heichalEast);

  const kodesh = part(scene, "thirdKodesh");

  room(kodesh, kodesh, H.kodeshWest, H.kodeshEast);

  // 41:23-25; Rashi: four leaves to the Heichal, the outer ones opening into
  // the doorway and the inner ones into the house; two to the Kodesh
  // HaKodashim, shown open on the Heichal's side.
  const leaf = 0.3;
  const heichalDoors = part(scene, "thirdHeichalDoors");
  const kodeshDoors = part(scene, "thirdKodeshDoors");

  // Middot 4:1, R. Yehuda: all four within the doorway, hinged half an amah
  // in from either face, each folded into two panels of two and a half
  // amot against its jambs.
  opinions(heichalDoors, "heichalDoors", (group, option) => {
    for (const side of SIDES) {
      const top = floor + H.heichalDoor.height;
      const width = H.heichalDoor.half;

      if (option === "rabbiYehuda") {
        for (const [x0, x1] of [
          [H.ulamWest - 3, H.ulamWest - 0.5],
          [H.heichalEast + 0.5, H.heichalEast + 3],
        ]) {
          blockOf(
            group,
            onSide(side, [x0, x1, floor, top, width - 2 * leaf, width]),
            carved,
          );
        }

        continue;
      }

      blockOf(
        group,
        onSide(side, [
          H.ulamWest - width,
          H.ulamWest,
          floor,
          top,
          width - leaf,
          width,
        ]),
        carved,
      );
      blockOf(
        group,
        onSide(side, [
          H.heichalEast - t - leaf,
          H.heichalEast - t,
          floor,
          top,
          width,
          2 * width - t,
        ]),
        carved,
      );
    }
  });

  opinions(kodeshDoors, "kodeshDoorway", (group, option) => {
    const half = H.kodeshDoor.half;
    const radak = option === "radak";
    const height = radak ? RADAK_DOOR.height : H.kodeshDoor.height;
    // The doorway's eastern face.
    const face = H.heichalWest + (radak ? RADAK_DOOR.depth - 2 : 0);

    if (radak) {
      const outer = half + RADAK_DOOR.post;
      const top = floor + height;

      for (const sign of SIDES) {
        blockOf(
          group,
          onSide(sign, [H.heichalWest, face, floor, top + 2, half, outer]),
          carved,
        );
      }

      blockOf(group, [H.heichalWest, face, top, top + 2, -half, half], carved);
    } else {
      blockOf(
        group,
        [
          H.kodeshEast - t,
          H.heichalWest + t,
          floor + height,
          floor + RADAK_DOOR.height,
          -half,
          half,
        ],
        carved,
      );
    }

    for (const side of SIDES) {
      blockOf(
        group,
        onSide(side, [
          face + t,
          face + t + leaf / 2,
          floor,
          floor + height,
          half,
          2 * half,
        ]),
        carved,
      );
    }
  });
}

function createCells(scene, materials) {
  const cells = part(scene, "thirdCells");
  const west = H.west + 1;
  const top = roof + 2;

  // 41:5-6. Rashi: cells along the walls, five to the north and the south
  // and one in the west, in three storeys. The TYT, after the Rambam: five
  // spaces side by side (see RAMBAM_ROOMS). Malbim: every cell double, "a
  // cell beside a cell", as if divided along its length, one by the House
  // and one toward the outside. Reconstruction: Malbim's halves parted by a
  // thin wall with a doorway.
  opinions(cells, "thirdCellsForm", (group, form) => {
    const { rooms, voids } = CELLS_BY_FORM[form];

    createMasonry(
      group,
      [
        [west, H.cellEast, floor, top, -heichalWall, heichalWall],
        ...SIDES.map((side) =>
          onSide(side, [
            west,
            H.munachWest,
            floor,
            top,
            heichalWall,
            bodyOuter,
          ]),
        ),
      ],
      [
        ...voids(),
        // The roofs, within their parapet.
        [west + 1, H.munachWest, roof, top, 1 - bodyOuter, bodyOuter - 1],
        // The mesibah in the north, open above; in the south, the water's
        // descent.
        [west + 4, H.munachWest, floor, roof, mesibahInner, mesibahOuter],
        [west + 4, H.munachWest, floor, roof - 2, -mesibahOuter, -mesibahInner],
      ],
      materials.marble,
    );

    for (const [box, name] of rooms) {
      nameRoom(group, box, "thirdCells", name);
    }

    if (form !== "malbim") return;

    const wall = 0.4;

    H.cellWidths.forEach((width, storey) => {
      const y = floor + storey * H.storeyHeight;
      const high = [y, y + H.cellCeiling];
      const zm = cellOuter - width / 2;
      const xm = H.cellWest + width / 2;

      for (const side of SIDES) {
        for (const x of cellStarts) {
          for (const [a, b] of [
            [x, x + 4.5],
            [x + 6.5, x + 11],
          ]) {
            blockOf(
              group,
              onSide(side, [a, b, ...high, zm - wall / 2, zm + wall / 2]),
              materials.marble,
            );
          }
        }

        blockOf(
          group,
          onSide(side, [xm - wall / 2, xm + wall / 2, ...high, 1, H.half]),
          materials.marble,
        );
      }
    });
  });

  // 41:7. Middot 4:5 and Radak: a way that winds up to the roofs of the
  // cells, shown as a smooth ramp; Rashi: a column of stone with steps going
  // up around it, from storey to storey. Reconstruction: either at the
  // eastern end of the corridor, and the steps' size.
  opinions(scene, "thirdMesibah", (group, option) => {
    const mesibah = part(group, "thirdMesibah");

    if (option === "rashi") {
      createWindingStair(mesibah, materials.carvedStone);

      return;
    }

    const landing = west + 8;

    createSlope(
      mesibah,
      {
        x0: landing,
        y0: roof,
        x1: H.munachWest,
        y1: floor,
        z0: mesibahInner,
        z1: mesibahOuter,
        thickness: 1,
      },
      materials.carvedStone,
    );
    blockOf(
      mesibah,
      [west + 4, landing, roof - 1, roof, mesibahInner, mesibahOuter],
      materials.carvedStone,
    );
  });

  const munach = part(scene, "thirdMunach");

  // Reconstruction: steps from the open space up to the munach.
  for (const side of SIDES) {
    // Its floor is the top of the House's foundation.
    nameRoom(
      munach,
      onSide(side, [
        H.munachWest,
        H.frontWest,
        floor - 0.1,
        floor + 0.1,
        heichalWall,
        H.bodyHalf,
      ]),
      "thirdMunach",
    );

    for (let i = 1; i < (floor - ground) / T.step; i++) {
      const z = H.bodyHalf + (i - 1) * T.step;

      blockOf(
        munach,
        onSide(side, [
          H.munachWest,
          H.frontWest,
          ground,
          floor - i * T.step,
          z,
          z + T.step,
        ]),
        materials.carvedStone,
      );
    }
  }
}

// Rashi 41:7: steps wound about a stone column, in the corridor's width.
function createWindingStair(parent, material) {
  const half = (mesibahOuter - mesibahInner) / 2;
  const x = H.munachWest - half;
  const z = mesibahInner + half;
  const rise = T.step;
  const count = Math.round((roof - floor) / rise);
  const tread = new THREE.BoxGeometry(half, rise, 0.9);

  createColumn(parent, material, {
    x,
    y: floor,
    z,
    height: roof - floor,
    radius: 0.35,
    segments: 12,
  });

  for (let i = 0; i < count; i++) {
    const step = new THREE.Mesh(tread, material);
    const angle = (i * Math.PI) / 6;

    step.position.set(
      x + (Math.cos(angle) * half) / 2,
      floor + (i + 0.5) * rise,
      z - (Math.sin(angle) * half) / 2,
    );
    step.rotation.y = angle;
    step.castShadow = true;
    step.receiveShadow = true;
    parent.add(step);
  }
}

export function createHouse(scene, materials) {
  const carved = createCarvedGold();

  createUlam(scene, materials);
  createHeichal(scene, materials, carved);
  createCells(scene, materials);
}
