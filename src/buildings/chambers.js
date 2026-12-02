import { createChamber } from "./chambers/chamber.js";
import { TEMPLE_DIMENSIONS } from "../constants.js";
import { part } from "../layout/placement.js";

export function createChambers(scene, materials) {
  const { courtyardSize, chamberSize } = TEMPLE_DIMENSIONS;

  const offset = (courtyardSize - chamberSize) / 2;

  // Middot 2:5: one chamber in each corner, each its own part.
  for (const [id, x, z] of [
    // Northeast — לשכת העצים
    ["lishkatHaetzim", offset, offset],
    // Southeast — לשכת הנזירים
    ["lishkatHanezirim", offset, -offset],
    // Northwest — לשכת המצורעים
    ["lishkatHametzoraim", -offset, offset],
    // Southwest — לשכת בית שמניה (the oils)
    ["lishkatHashmanim", -offset, -offset],
  ]) {
    createChamber(part(scene, id), materials, x, z);
  }
}
