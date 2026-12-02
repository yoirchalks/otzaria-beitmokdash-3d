import * as THREE from "three";

// WASD moves across the ground relative to where the camera faces;
// Q and E move down and up. Shift moves faster. Camera and orbit target
// move together, so mouse orbiting still works around the new spot.
//
// Keys are matched by physical position (event.code), so they work on a
// Hebrew keyboard layout too.
const MOVES = {
  KeyW: [0, 0, 1],
  KeyS: [0, 0, -1],
  KeyA: [-1, 0, 0],
  KeyD: [1, 0, 0],
  KeyQ: [0, -1, 0],
  KeyE: [0, 1, 0],
};

const MIN_CAMERA_HEIGHT = 1;

export function createKeyboardControls(camera, controls) {
  const pressed = new Set();
  let fast = false;

  let enabled = true;

  function onKeyDown(event) {
    if (!enabled) return;
    if (event.ctrlKey || event.metaKey || event.altKey) return;

    fast = event.shiftKey;

    if (event.code in MOVES) pressed.add(event.code);
  }

  function onKeyUp(event) {
    fast = event.shiftKey;
    pressed.delete(event.code);
  }

  function clear() {
    pressed.clear();
  }

  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);
  window.addEventListener("blur", clear);

  const forward = new THREE.Vector3();
  const right = new THREE.Vector3();
  const offset = new THREE.Vector3();

  function update(delta) {
    if (!enabled || pressed.size === 0) return;

    let x = 0;
    let y = 0;
    let z = 0;

    for (const code of pressed) {
      const [dx, dy, dz] = MOVES[code];
      x += dx;
      y += dy;
      z += dz;
    }

    // Horizontal heading of the camera.
    camera.getWorldDirection(forward);
    forward.y = 0;

    if (forward.lengthSq() === 0) return;

    forward.normalize();
    right.crossVectors(forward, camera.up).normalize();

    // Scale speed with how far the camera is from what it looks at, so
    // movement feels the same close up and from far away.
    const distance = camera.position.distanceTo(controls.target);
    const speed = THREE.MathUtils.clamp(distance, 10, 400) * (fast ? 2 : 0.6);

    offset
      .copy(forward)
      .multiplyScalar(z)
      .addScaledVector(right, x)
      .setY(y)
      .normalize()
      .multiplyScalar(speed * delta);

    // Keep the camera above the ground.
    const floor = MIN_CAMERA_HEIGHT - camera.position.y;
    if (offset.y < floor) offset.y = floor;

    camera.position.add(offset);
    controls.target.add(offset);
  }

  function dispose() {
    window.removeEventListener("keydown", onKeyDown);
    window.removeEventListener("keyup", onKeyUp);
    window.removeEventListener("blur", clear);
  }

  function setEnabled(value) {
    enabled = value;
    clear();
  }

  return { update, dispose, setEnabled };
}
