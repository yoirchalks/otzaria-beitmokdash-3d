import * as THREE from "three";

// The hemisphere light and the sun are driven over the day by
// dayNight.js; the values here are the midday look.
export function createLighting(scene) {
  const ambient = new THREE.HemisphereLight(0xd7eaff, 0xb5a080, 1.3);
  scene.add(ambient);

  const sun = new THREE.DirectionalLight(0xffe4bd, 3.2);
  sun.position.set(130, 100, 70);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -120;
  sun.shadow.camera.right = 120;
  sun.shadow.camera.top = 120;
  sun.shadow.camera.bottom = -120;
  sun.shadow.camera.near = 0.5;
  sun.shadow.camera.far = 600;
  sun.shadow.normalBias = 0.035;
  sun.shadow.bias = -0.0002;
  scene.add(sun);

  return { ambient, sun };
}
