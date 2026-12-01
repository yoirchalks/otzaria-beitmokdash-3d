import * as THREE from "three";

export function createColumn(
  scene,
  material,
  { x = 0, y = 0, z = 0, height = 12, radius = 0.8, segments = 48 } = {},
) {
  const profile = [
    // Base
    [0, 0],
    [1.55, 0],
    [1.55, 0.025],
    [1.35, 0.025],
    [1.35, 0.045],
    [1.18, 0.045],
    [1.18, 0.065],
    [1.05, 0.075],

    // Tapered shaft
    [1.0, 0.1],
    [1.02, 0.3],
    [0.98, 0.55],
    [0.88, 0.8],
    [0.85, 0.87],

    // Capital
    [1.02, 0.87],
    [1.02, 0.89],
    [1.18, 0.91],
    [1.3, 0.94],
    [1.45, 0.96],
    [1.45, 1.0],
    [0, 1.0],
  ];

  const points = profile.map(
    ([r, h]) => new THREE.Vector2(r * radius, h * height),
  );

  const geometry = new THREE.LatheGeometry(points, segments);

  const mesh = new THREE.Mesh(geometry, material);

  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;

  scene.add(mesh);

  return mesh;
}
