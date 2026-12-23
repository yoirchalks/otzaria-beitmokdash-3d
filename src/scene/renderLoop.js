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

  function renderFrame() {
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

  function animate() {
    requestAnimationFrame(animate);
    renderFrame();
  }

  // Render the initial frame synchronously; do not schedule a failing startup
  // frame over and over. Subsequent frames retain the existing loop behaviour.
  renderFrame();
  if (renderer.getContext().isContextLost()) {
    throw new Error("WebGL context lost during initialization");
  }
  requestAnimationFrame(animate);
}
