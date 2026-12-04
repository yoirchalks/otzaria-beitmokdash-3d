import { nameRoom, ordinalF, part } from "../../../layout/placement.js";
import * as F from "../../props/furniture.js";
import { place } from "../../props/shapes.js";
import * as S from "../../props/stores.js";
import { building } from "./building.js";

// Tiferet Yisrael on Middot 2:1: chambers on the Temple Mount for the
// Temple's officials. Middot 2:1: most of the open space was in the
// south, then the east, then the north, and least in the west; the
// buildings are placed accordingly. Number, places and sizes are
// reconstruction.
const OFFICES = [
  // East, south of the way in from the Shushan gate.
  { x: 196, z: 30, width: 26, depth: 18, height: 12, facing: "west" },
  { x: 196, z: -10, width: 26, depth: 22, height: 12, facing: "west" },
  { x: 196, z: -60, width: 26, depth: 26, height: 12, facing: "west" },
  // East, north of it.
  { x: 196, z: 135, width: 26, depth: 22, height: 12, facing: "west" },
  // North.
  { x: -70, z: 196, width: 40, depth: 22, height: 12, facing: "south" },
];

// The buildings are solid, so their work is shown before the door: an
// official's desk, records and stores. Reconstruction.
function officeWork(g) {
  place(g, F.desk, [-4, 0, 1.8]);
  place(g, F.bench, [-4, 0, 0.7], 0, { width: 1.5 });
  place(g, F.scrollShelves, [-6.5, 0, 0.5]);
  place(g, F.chest, [3.5, 0, 0.6]);
  place(g, S.jars, [6, 0, 1], 0, { columns: 2, rows: 1 });
}

export function createOffices(scene, materials) {
  const group = part(scene, "mountChambers");

  // Counted from the south.
  const east = OFFICES.filter(({ facing }) => facing === "west").sort(
    (a, b) => a.z - b.z,
  );

  for (const office of OFFICES) {
    const { x, z, width, depth, height, facing } = office;
    const n = east.indexOf(office);
    // With what stands before the door.
    const front = 3;

    nameRoom(
      group,
      [
        x - width / 2 - (n < 0 ? 0 : front),
        x + width / 2,
        0,
        height + 1,
        z - depth / 2 - (n < 0 ? front : 0),
        z + depth / 2,
      ],
      "mountChambers",
      n < 0 ? "הלשכה שבצפון הר הבית" : `הלשכה ה${ordinalF(n)} במזרח הר הבית`,
    );

    building(group, materials, office);

    if (facing === "west") {
      place(group, officeWork, [x - width / 2, 0, z], -Math.PI / 2);
    } else {
      place(group, officeWork, [x, 0, z - depth / 2], Math.PI);
    }
  }
}
