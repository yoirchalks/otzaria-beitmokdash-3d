import * as THREE from "three";
import { fitNear } from "./camera.js";

export function startRenderLoop({
  scene,
  camera,
  renderer,
  controls,
  keyboard,
  dayNight,
  timeControls,
  gateSound,
  tickers = [],
}) {
  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);

    // Cap the step so a long pause (e.g. a hidden tab) does not jump.
    const delta = Math.min(clock.getDelta(), 0.1);

    keyboard?.update(delta);
    controls.update();
    fitNear(camera, controls);
    dayNight?.update(delta);
    for (const tick of tickers) tick(delta);
    timeControls?.update();
    gateSound?.update();
    renderer.render(scene, camera);
  }

  animate();
}
