import * as THREE from "three";
import { createMishkan } from "../buildings/mishkan/index.js";
import { MISHKAN as M } from "../buildings/mishkan/dimensions.js";
import { placeStructure } from "../layout/index.js";
import { createMishkanPeople } from "../buildings/people/mishkan.js";

const halfCourt = M.court.length / 2;
const gateX = halfCourt + M.court.gateDistance;

const viewpoints = [
  {
    id: "overview",
    label: "מבט כללי",
    position: [95, 55, -70],
    target: [0, 3, 0],
  },
  {
    // At eye level before the gate, looking west.
    id: "gate",
    label: "שער החצר",
    position: [gateX + 28, 5, 0],
    target: [gateX, 4, 0],
  },
  {
    id: "court",
    label: "החצר",
    position: [halfCourt - 4, 9, -16],
    target: [8, 3, 0],
  },
  {
    // Just within the entrance, looking west toward the parochet.
    id: "kodesh",
    label: "בתוך הקודש",
    position: [M.entranceX - 1.5, 4, 0],
    target: [M.entranceX - 14, 3, 0],
  },
  {
    id: "kodeshKodashim",
    label: "קודש הקדשים",
    position: [M.entranceX - M.parochetFromEntrance - 1.2, 3.5, 0],
    target: [M.entranceX - M.length + 3.5, 1.8, 0],
  },
  {
    id: "west",
    label: "מהמערב",
    position: [-85, 30, 40],
    target: [-15, 4, 0],
  },
];

function build(group, materials) {
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(1500, 1500),
    materials.terrain,
  );

  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  group.add(ground);

  let coverings;

  placeStructure(
    group,
    "mishkan",
    (mishkanGroup) => {
      coverings = createMishkan(mishkanGroup, materials);
    },
    materials,
    { x: 0, y: 0, z: 0 },
  );

  createMishkanPeople(group);

  return coverings;
}

export const mishkan = {
  build,
  viewpoints,

  // Walking starts outside the gate, facing west.
  spawn: new THREE.Vector3(gateX + 15, 0, 0),
  heading: -Math.PI / 2,

  // Tight around the court, for sharper shadows.
  shadowExtent: 80,
};
