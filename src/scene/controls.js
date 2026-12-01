import { OrbitControls } from "three/addons/controls/OrbitControls.js";

export function createControls(camera, renderer) {
  const controls = new OrbitControls(camera, renderer.domElement);

  controls.enableDamping = true;
  controls.target.set(0, 20, 0);
  controls.minDistance = 5;
  controls.maxDistance = 1200;
  controls.maxPolarAngle = Math.PI / 2 - 0.02;

  return controls;
}
