import * as THREE from "three";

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
