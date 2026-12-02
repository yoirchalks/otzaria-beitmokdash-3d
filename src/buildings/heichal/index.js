import { createHeichalBase } from "./base.js";
import { createUlam } from "./ulam.js";
import { part } from "../../layout/placement.js";
import { createHeichalBody } from "./body.js";

export function createHeichal(scene, materials) {
  createHeichalBase(scene, materials);
  createUlam(part(scene, "ulam"), materials);
  createHeichalBody(scene, materials);
}
