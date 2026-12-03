import { createHeichalBase } from "./base.js";
import { createUlam } from "./ulam.js";
import { createHeichalBody } from "./body.js";
import { createAliyah } from "./aliyah.js";
import { createCells } from "./cells.js";
import { createMesibah } from "./mesibah.js";
import { createParapet } from "./parapet.js";
import { createParochot } from "./parochot.js";
import { createHeichalKeilim } from "./keilim/index.js";
import { createUlamKeilim } from "./keilim/ulam.js";
import { part } from "../../layout/placement.js";

export function createHeichal(scene, materials) {
  createHeichalBase(scene, materials);
  createUlam(part(scene, "ulam"), materials);
  createHeichalBody(scene, materials);
  createCells(part(scene, "taim"), materials);
  createMesibah(scene, materials);
  createAliyah(part(scene, "aliyah"), materials);
  createParapet(scene, materials);
  createParochot(part(scene, "parochot"));
  createHeichalKeilim(scene, materials);
  createUlamKeilim(scene, materials);
}
