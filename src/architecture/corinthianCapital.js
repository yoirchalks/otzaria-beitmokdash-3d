import * as THREE from "three";

export function createCorinthianCapital(
  scene,
  material,
  { x, y, z, radius = 1.5 },
) {
  const group = new THREE.Group();

  // Bell-shaped central capital
  const profile = [
    [0.8, 0],
    [0.85, 0.2],
    [1.0, 0.5],
    [1.15, 0.8],
    [1.4, 1.2],
    [1.5, 1.4],
  ].map(([r, h]) => new THREE.Vector2(r * radius, h * radius));

  const bell = new THREE.Mesh(new THREE.LatheGeometry(profile, 32), material);

  group.add(bell);

  // Two layers of ornamental leaves
  const leafGeometry = new THREE.SphereGeometry(1, 8, 6);

  for (let row = 0; row < 2; row++) {
    for (let i = 0; i < 8; i++) {
      const angle = (i * Math.PI) / 4 + (row * Math.PI) / 8;

      const leaf = new THREE.Mesh(leafGeometry, material);

      const distance = radius * (0.85 + row * 0.18);

      leaf.scale.set(radius * 0.24, radius * 0.48, radius * 0.16);

      leaf.position.set(
        Math.sin(angle) * distance,
        radius * (0.45 + row * 0.5),
        Math.cos(angle) * distance,
      );

      leaf.rotation.y = angle;
      leaf.rotateX(0.35);

      group.add(leaf);
    }
  }

  // Square abacus at the top
  const abacus = new THREE.Mesh(
    new THREE.BoxGeometry(radius * 3.2, radius * 0.24, radius * 3.2),
    material,
  );

  abacus.position.y = radius * 1.52;

  group.add(abacus);

  group.position.set(x, y, z);

  group.traverse((object) => {
    if (object.isMesh) {
      object.castShadow = true;
      object.receiveShadow = true;
    }
  });

  scene.add(group);

  return group;
}
