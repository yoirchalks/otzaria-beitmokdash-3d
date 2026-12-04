import * as THREE from "three";

const local = new THREE.Vector3();

// The hit is on a wall's face, at the very edge of the room.
const MARGIN = 0.1;

// The smallest named room (see nameRoom in layout/placement.js) around a point
// of the scene, if any.
export function roomAt(scene, point) {
  let found = null;
  let smallest = Infinity;

  scene.traverseVisible((object) => {
    const { room } = object.userData;

    if (!room) return;

    object.worldToLocal(local.copy(point));

    if (room.box.distanceToPoint(local) > MARGIN) return;

    const size = room.box.getSize(new THREE.Vector3());
    const volume = size.x * size.y * size.z;

    if (volume < smallest) {
      smallest = volume;
      found = room;
    }
  });

  return found;
}
