import { createMasonry } from "../../architecture/masonry.js";
import {
  STOREYS,
  nameRoom,
  ordinalF,
  part,
} from "../../layout/placement.js";
import * as F from "../props/furniture.js";
import { P } from "../props/materials.js";
import { place } from "../props/shapes.js";
import * as S from "../props/stores.js";
import { onSide } from "./boxes.js";
import { LEVELS, THIRD as T } from "./dimensions.js";

const C = T.chambers;
const ROOMS = 5;
const floor = LEVELS.outer;

// A hundred amot of chambers along the outer court, three storeys high, the
// upper ones drawn in from the side of the court.
function createRow(parent, material, x0, side, name) {
  const solids = [];
  const voids = [];
  const pitch = C.length / ROOMS;

  for (let storey = 0; storey < 3; storey++) {
    const y = floor + storey * C.storeyHeight;
    const z1 = C.z1 - storey * C.setBack;

    solids.push([x0, x0 + C.length, y, y + C.storeyHeight, C.z0, z1]);

    for (let i = 0; i < ROOMS; i++) {
      const r0 = x0 + i * pitch;
      const middle = r0 + pitch / 2;
      const inside = [y, y + C.storeyHeight - 1];
      // The eastern rows begin against the inner court's wall.
      const south = x0 > 0 && i === 0 ? C.z0 + 3 : C.z0;

      nameRoom(
        parent,
        onSide(side, [r0, r0 + pitch, y, y + C.storeyHeight, C.z0, z1]),
        parent.userData.structureId,
        `${name} ה${ordinalF(i)} ${side > 0 ? "בצפון" : "בדרום"}, בקומה ${STOREYS[storey]}`,
      );

      voids.push([r0 + 2, r0 + pitch - 2, ...inside, C.z0 + 3, z1 - 3]);

      // Rashi 46:19: doors to the outer court and to the open space. Windows
      // above them are reconstruction.
      if (storey === 0) {
        voids.push([middle - 2, middle + 2, y, y + 7, south, z1]);
      } else {
        voids.push([middle - 1, middle + 1, y + 3, y + 6, south, z1]);
      }
    }
  }

  createMasonry(
    parent,
    solids.map((box) => onSide(side, box)),
    voids.map((box) => onSide(side, box)),
    material,
  );
}

// 42:13-14: the kohanim eat the holy offerings here, and leave here the garments
// they serve in. The forms are reconstruction.
function kohanimRoom(g) {
  for (const x of [-4.5, 4.5]) {
    for (const z of [-12, 12]) {
      place(g, F.table, [x, 0, z], Math.PI / 2, { width: 9, depth: 1.8 });
      place(g, S.loaves, [x, 1.5, z - 2.5], 0, { columns: 2, rows: 3 });
      place(g, S.bowl, [x, 1.5, z + 0.5], 0, { fill: P.flesh, radius: 0.7 });
      place(g, S.bowl, [x, 1.5, z + 2.8], 0, { fill: P.flesh, radius: 0.7 });
      place(g, F.bench, [x * 1.4, 0, z], Math.PI / 2, { width: 8 });
    }

    const turn = x > 0 ? -Math.PI / 2 : Math.PI / 2;

    place(g, F.garments, [x * 1.6, 0, 0], turn, { count: 5 });
  }
}

export function createChambers(scene, materials) {
  const kohanim = part(scene, "thirdKohanimChambers");
  const east = part(scene, "thirdEastChambers");

  for (const side of [1, -1]) {
    createRow(
      kohanim,
      materials.rose,
      -T.innerHalf - C.length,
      side,
      "לשכת הקודש",
    );

    for (let i = 0; i < ROOMS; i++) {
      place(kohanim, kohanimRoom, [
        -T.innerHalf - C.length + ((i + 0.5) * C.length) / ROOMS,
        floor,
        (side * (C.z0 + C.z1)) / 2,
      ]);
    }
    createRow(
      east,
      materials.stone,
      T.eastChambersX,
      side,
      "הלשכה המזרחית",
    );
  }
}
