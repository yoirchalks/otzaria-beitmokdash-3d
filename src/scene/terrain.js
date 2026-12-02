import * as THREE from "three";
import { CHULDAH } from "../buildings/templeMount/chuldah/dimensions.js";

export function createTerrain(scene, material) {
  const size = 1500;
  const half = size / 2;
  const shape = new THREE.Shape([
    new THREE.Vector2(-half, -half),
    new THREE.Vector2(half, -half),
    new THREE.Vector2(half, half),
    new THREE.Vector2(-half, half),
  ]);

  // Opening for the lower plaza south of the mount. The shape lies in XY
  // and is turned flat, so world Z is the shape's -Y.
  const [minX, maxX, minZ, maxZ] = CHULDAH.groundHole;

  shape.holes.push(
    new THREE.Path([
      new THREE.Vector2(minX, -maxZ),
      new THREE.Vector2(minX, -minZ),
      new THREE.Vector2(maxX, -minZ),
      new THREE.Vector2(maxX, -maxZ),
    ]),
  );

  const ground = new THREE.Mesh(new THREE.ShapeGeometry(shape), material);

  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -1.01;
  ground.receiveShadow = true;
  scene.add(ground);
}
