import * as THREE from "three";

export function createTerrain(scene) {
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(1500, 1500),
    new THREE.MeshStandardMaterial({
      color: 0xb6a58b,
      roughness: 1,
    }),
  );

  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -1.01;
  ground.receiveShadow = true;
  scene.add(ground);
}
