import * as THREE from "three";

export function add(parent, geometry, material, x, y, z) {
  const mesh = new THREE.Mesh(geometry, material);

  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);

  return mesh;
}

// A thin cylinder from one point to another.
export function rod(parent, from, to, radius, material) {
  const a = new THREE.Vector3(...from);
  const b = new THREE.Vector3(...to);
  const direction = b.clone().sub(a);
  const mesh = add(
    parent,
    new THREE.CylinderGeometry(radius, radius, direction.length(), 8),
    material,
    ...a.add(b).multiplyScalar(0.5),
  );

  mesh.quaternion.setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    direction.normalize(),
  );

  return mesh;
}

// Shemot 27:19; Rashi: copper pegs driven into the ground, tied by cords to
// the hems. `out` is the horizontal direction away from the cloth.
export function peg(parent, materials, [x, y, z], [outX, outZ], distance) {
  const foot = [x + outX * distance, 0.25, z + outZ * distance];

  rod(parent, [x, y, z], foot, 0.025, materials.cord);
  add(
    parent,
    new THREE.CylinderGeometry(0.06, 0.03, 0.4, 8),
    materials.copper,
    foot[0],
    0.15,
    foot[2],
  );
}

// Lets the walker pass through a hanging (see scene/firstPerson.js).
export function passable(object) {
  object.traverse((child) => {
    child.userData.passable = true;
  });
}
