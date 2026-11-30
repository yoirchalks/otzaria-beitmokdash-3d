import { createChamber } from "./chambers/chamber.js";
import { TEMPLE_DIMENSIONS } from "../constants.js";

export function createChambers(scene, materials) {
  const { courtyardSize, chamberSize } = TEMPLE_DIMENSIONS;

  const offset = (courtyardSize - chamberSize) / 2;

  // Northeast — לשכת העצים
  createChamber(scene, materials, offset, offset);

  // Southeast — לשכת הנזירים
  createChamber(scene, materials, offset, -offset);

  // Northwest — לשכת המצורעים
  createChamber(scene, materials, -offset, offset);

  // Southwest — לשכת השמנים
  createChamber(scene, materials, -offset, -offset);
}
