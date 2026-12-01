import * as THREE from "three";

// The hemisphere light and the sun are driven over the day by
// dayNight.js; the values here are the midday look.
export function createLighting(scene) {
  const ambient = new THREE.HemisphereLight(0xd7eaff, 0xb5a080, 1.3);
  scene.add(ambient);

  const sun = new THREE.DirectionalLight(0xffe4bd, 3.2);
  sun.position.set(130, 100, 70);
  sun.castShadow = true;
  // The shadow box must cover the whole 500-amah mount (half-diagonal
  // ~354) from any sun angle, or shadows get clipped as the sun moves.
  sun.shadow.mapSize.set(4096, 4096);
  sun.shadow.camera.left = -360;
  sun.shadow.camera.right = 360;
  sun.shadow.camera.top = 360;
  sun.shadow.camera.bottom = -360;
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 1000;
  sun.shadow.normalBias = 0.05;
  sun.shadow.bias = -0.0002;
  scene.add(sun);

  return { ambient, sun };
}
