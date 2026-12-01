import { createHeichalBase } from "./base.js";
import { createUlam } from "./ulam.js";
import { createHeichalBody } from "./body.js";

export function createHeichal(scene, materials) {
  createHeichalBase(scene, materials);
  createUlam(scene, materials);
  createHeichalBody(scene, materials);
}
