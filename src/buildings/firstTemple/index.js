import * as THREE from "three";
import { createCourts } from "./courts.js";
import { LEVELS } from "./dimensions.js";
import { createHouse } from "./house.js";
import { createKeilim } from "./keilim.js";
import { createKeruvim } from "./keruvim.js";
import { createMechonot } from "./mechonot.js";
import { createParochet } from "./parochet.js";
import { createPillars } from "./pillars.js";
import { createYam } from "./yam.js";

export function createFirstTemple(scene, materials) {
  createCourts(scene, materials);
  createMechonot(scene, materials);
  createYam(scene, materials);

  const house = new THREE.Group();

  house.position.y = LEVELS.house;
  scene.add(house);

  createHouse(house, materials);
  createPillars(house, materials);
  createKeruvim(house, materials);
  createParochet(house, materials);
  createKeilim(house, materials);
}
