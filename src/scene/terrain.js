import * as THREE from "three";

export function createTerrain(scene, material) {
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(1500, 1500), material);

  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -1.01;
  ground.receiveShadow = true;
  scene.add(ground);
}
