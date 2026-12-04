import * as THREE from "three";

// A named sub-group of a structure, identifiable on its own (for the info
// panel). Built in the parent's local coordinates.
export function part(parent, id) {
  const group = new THREE.Group();

  group.name = id;
  group.userData.structureId = id;
  parent.add(group);

  return group;
}

// Names the space inside `box` ([x0, x1, y0, y1, z0, z1], in the parent's
// coordinates), so that a room can be told apart from others built in one piece
// with it (see ui/rooms.js). `id` is its catalog entry, and `name` is shown
// instead of the entry's own.
export function nameRoom(parent, box, id, name) {
  const marker = new THREE.Object3D();
  const [x0, x1, y0, y1, z0, z1] = box;

  marker.userData.room = {
    id,
    name,
    box: new THREE.Box3(
      new THREE.Vector3(x0, y0, z0),
      new THREE.Vector3(x1, y1, z1),
    ),
  };
  parent.add(marker);
}

const ORDINALS = ["ראשון", "שני", "שלישי", "רביעי", "חמישי"];
const ORDINALS_F = [
  "ראשונה",
  "שנייה",
  "שלישית",
  "רביעית",
  "חמישית",
  "שישית",
  "שביעית",
  "שמינית",
];

// For numbering rooms, from 0: masculine and feminine.
export const ordinal = (i) => ORDINALS[i];
export const ordinalF = (i) => ORDINALS_F[i];

// The three storeys of the cells, from the lowest.
export const STOREYS = ["התחתונה", "האמצעית", "העליונה"];

export function placeStructure(scene, name, builder, materials, position) {
  const group = new THREE.Group();

  group.name = name;

  group.userData.structureId = name;

  // Construct using local coordinates.
  builder(group, materials);

  // Position the entire building.
  group.position.set(position.x, position.y, position.z);

  scene.add(group);

  return group;
}
