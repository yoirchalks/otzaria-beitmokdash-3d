import { createChamber } from "./chambers/chamber.js";
import { TEMPLE_DIMENSIONS } from "../constants.js";
import { part } from "../layout/placement.js";
import { CHAMBER_PROPS } from "./ezratNashim/chamberProps.js";
import { place } from "./props/shapes.js";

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
    const chamber = part(scene, id);

    createChamber(chamber, materials, x, z);
    // The doors face the middle of the court.
    place(
      chamber,
      CHAMBER_PROPS[id],
      [x, 0.1, z],
      (-Math.sign(x) * Math.PI) / 2,
    );
  }
}
