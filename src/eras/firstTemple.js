import * as THREE from "three";
import {
  ARON,
  COURTS,
  HOUSE as H,
  LEVELS,
  MECHONOT,
  PAROCHET,
  YAM,
} from "../buildings/firstTemple/dimensions.js";
import { createFirstTemple } from "../buildings/firstTemple/index.js";
import { placeStructure } from "../layout/index.js";
import { createFirstTemplePeople } from "../buildings/people/firstTemple.js";

const floor = LEVELS.house;
const { inner, outer } = COURTS;

const viewpoints = [
  {
    id: "overview",
    label: "מבט כללי",
    position: [250, 150, -210],
    target: [5, 40, 0],
  },
  {
    // From the outer court's eastern gate, along the axis.
    id: "eastGate",
    label: "שער המזרח",
    position: [outer.east + 45, 24, 0],
    target: [H.east, 40, 0],
  },
  {
    id: "innerCourt",
    label: "העזרה והמזבח",
    position: [inner.east - 4, LEVELS.inner + 35, 50],
    target: [30, LEVELS.inner + 5, -8],
  },
  {
    id: "yam",
    label: "ים שלמה",
    position: [YAM.x + 8, LEVELS.inner + 13, YAM.z + 18],
    target: [YAM.x, LEVELS.inner + 5, YAM.z],
  },
  {
    id: "mechonot",
    label: "המכונות והכיורות",
    position: [MECHONOT.x + 14, LEVELS.inner + 8, 15],
    target: [MECHONOT.x, LEVELS.inner + 2, 27],
  },
  {
    id: "pillars",
    label: "יכין ובועז",
    position: [H.east + 25, floor + 10, 0],
    target: [H.ulamWest, floor + 15, 0],
  },
  {
    id: "heichal",
    label: "השולחנות והמנורות",
    position: [H.heichalEast - 12, floor + 6, 0],
    target: [H.heichalWest, floor + 2.5, 0],
  },
  {
    id: "parochet",
    label: "ראשי הבדים בפרוכת",
    position: [PAROCHET.x + 4, floor + 2.6, 2.4],
    target: [PAROCHET.x, floor + ARON.poleY, 0],
  },
  {
    id: "devir",
    label: "הארון והכרובים",
    position: [H.devirEast - 0.8, floor + 6, 0],
    target: [ARON.x, floor + 4.5, 0],
  },
];

function build(group, materials) {
  placeStructure(group, "firstTemple", createFirstTemple, materials, {
    x: 0,
    y: 0,
    z: 0,
  });

  createFirstTemplePeople(group);
}

export const firstTemple = {
  build,
  viewpoints,

  // Walking starts before the outer court's eastern gate, facing west.
  spawn: new THREE.Vector3(outer.east + 25, 0, 0),
  heading: -Math.PI / 2,

  shadowExtent: 230,
};
