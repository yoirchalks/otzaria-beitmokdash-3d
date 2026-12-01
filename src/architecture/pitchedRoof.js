import * as THREE from "three";

export function createPitchedRoof(
  scene,
  material,
  {
    x = 0,
    y = 0,
    z = 0,
    length = 100,
    width = 20,
    rise = 5,
    thickness = 0.8,
  } = {},
) {
  const group = new THREE.Group();

  const half = width / 2;

  const slopeLength = Math.hypot(half, rise);
  const angle = Math.atan2(rise, half);

  const geometry = new THREE.BoxGeometry(length, thickness, slopeLength);

  for (const direction of [-1, 1]) {
    const roof = new THREE.Mesh(geometry, material);

    roof.position.set(0, rise / 2, (direction * half) / 2);

    roof.rotation.x = direction * angle;

    roof.castShadow = true;
    roof.receiveShadow = true;

    group.add(roof);
  }

  group.position.set(x, y, z);

  scene.add(group);

  return group;
}
