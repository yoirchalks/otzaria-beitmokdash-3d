export function startRenderLoop({ scene, camera, renderer, controls }) {
  function animate() {
    requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, camera);
  }

  animate();
}
