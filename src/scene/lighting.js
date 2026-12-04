import * as THREE from "three";

// The hemisphere light and the sun are driven over the day by
// dayNight.js; the values here are the midday look.
export function createLighting(scene) {
  const ambient = new THREE.HemisphereLight(0xd7eaff, 0xb5a080, 1.3);
  scene.add(ambient);

  const sun = new THREE.DirectionalLight(0xffe4bd, 3.2);
  sun.position.set(130, 100, 70);
  sun.castShadow = true;
  // The sides of the shadow box are set for each model (see src/eras/).
  sun.shadow.mapSize.set(4096, 4096);
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 1000;
  sun.shadow.normalBias = 0.05;
  sun.shadow.bias = -0.0002;
  // Drawn again only when something that casts or moves them changes: the
  // hour (dayNight.js) or the coverings (ui/coverings.js).
  sun.shadow.autoUpdate = false;
  sun.shadow.needsUpdate = true;
  scene.add(sun);

  return { ambient, sun };
}
