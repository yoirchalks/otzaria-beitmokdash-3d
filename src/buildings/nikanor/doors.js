import { HOURS } from "../../dailySchedule.js";
import { createDoubleDoors } from "../doors.js";
import { NIKANOR as N } from "./dimensions.js";

// The copper doors of Nikanor and its two wickets (Middot 2:3, 2:6), opening
// into the Azarah. The swing direction is an architectural inference; no
// source states it, nor what the wickets' doors were made of.
export function createNikanorDoors(scene, materials) {
  const thickness = 0.4;

  for (const [z, width, height] of [
    [0, N.gateWidth, N.gateHeight],
    [-N.wicketOffset, N.wicketWidth, N.wicketHeight],
    [N.wicketOffset, N.wicketWidth, N.wicketHeight],
  ]) {
    createDoubleDoors(scene, materials.copper, {
      x: -N.wallThickness + thickness / 2,
      y: 0,
      z,
      width,
      height,
      thickness,
      inward: [-1, 0],
      hours: HOURS.azarahGates,
    });
  }
}
