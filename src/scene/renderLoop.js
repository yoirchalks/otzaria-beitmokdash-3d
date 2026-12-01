import * as THREE from "three";

export function startRenderLoop({
  scene,
  camera,
  renderer,
  controls,
  keyboard,
}) {
  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);

    // Cap the step so a long pause (e.g. a hidden tab) does not jump.
    const delta = Math.min(clock.getDelta(), 0.1);

    keyboard?.update(delta);
    controls.update();
    renderer.render(scene, camera);
  }

  animate();
}
