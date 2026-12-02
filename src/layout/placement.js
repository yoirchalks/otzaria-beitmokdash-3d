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
