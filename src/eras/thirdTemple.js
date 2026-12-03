import * as THREE from "three";
import { createThirdTemple } from "../buildings/thirdTemple/index.js";
import {
  HOUSE as H,
  LEVELS,
  THIRD as T,
} from "../buildings/thirdTemple/dimensions.js";
import { placeStructure } from "../layout/index.js";

const { outerCourt, innerHalf, mount } = T;

const viewpoints = [
  {
    id: "overview",
    label: "מבט כללי",
    position: [330, 250, -300],
    target: [-10, 15, 0],
  },
  {
    id: "mount",
    label: "הר הבית כולו",
    position: [mount.size * 0.6, 1300, -mount.size * 0.6],
    target: [0, 0, 0],
  },
  {
    // From before the outer court's eastern gate, along the axis.
    id: "eastGate",
    label: "שער המזרח",
    position: [outerCourt.east + 110, 22, 0],
    target: [outerCourt.east, 26, 0],
  },
  {
    id: "outerCourt",
    label: "החצר החיצונה",
    position: [outerCourt.east - 14, LEVELS.outer + 40, -100],
    target: [innerHalf, LEVELS.outer + 15, 0],
  },
  {
    id: "innerCourt",
    label: "החצר הפנימית והמזבח",
    position: [innerHalf - 3, LEVELS.inner + 45, -innerHalf + 4],
    target: [-15, LEVELS.inner + 8, 0],
  },
  {
    id: "heichal",
    label: "בתוך ההיכל",
    position: [H.heichalEast - 3, LEVELS.house + 5, 0],
    target: [H.heichalWest, LEVELS.house + 4, 0],
  },
  {
    id: "kodesh",
    label: "קודש הקדשים",
    position: [H.kodeshEast - 1.5, LEVELS.house + 4, 0],
    target: [H.kodeshWest + 8, LEVELS.house + 2, 0],
  },
  {
    // From the north-west, over the cells and the kohanim's chambers.
    id: "cells",
    label: "הצלעות ולשכות הקודש",
    position: [-250, 170, 170],
    target: [-100, 25, 20],
  },
];

function build(group, materials) {
  placeStructure(group, "thirdTemple", createThirdTemple, materials, {
    x: 0,
    y: 0,
    z: 0,
  });
}

export const thirdTemple = {
  build,
  viewpoints,

  // Walking starts before the eastern gate, facing west.
  spawn: new THREE.Vector3(outerCourt.east + 50, 0, 2.5),
  heading: -Math.PI / 2,

  shadowExtent: 260,

  // The mount is three thousand amot across.
  range: { fogNear: 1800, fogFar: 5500, far: 7000, maxDistance: 3200 },
};
