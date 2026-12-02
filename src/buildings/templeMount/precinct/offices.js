import { part } from "../../../layout/placement.js";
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

export function createOffices(scene, materials) {
  const group = part(scene, "mountChambers");

  for (const office of OFFICES) building(group, materials, office);
}
