import * as THREE from "three";

// WASD moves across the ground relative to where the camera faces;
// Q and E move down and up. Shift moves faster. Camera and orbit target
// move together, so mouse orbiting still works around the new spot; the
// target stops at the ground, and the camera then comes down towards it.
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

const OPPOSITE = {
  KeyW: "KeyS",
  KeyS: "KeyW",
  KeyA: "KeyD",
  KeyD: "KeyA",
  KeyQ: "KeyE",
  KeyE: "KeyQ",
};

const MIN_CAMERA_HEIGHT = 1;
const MIN_TARGET_HEIGHT = 0;

// Limit a vertical step so it does not go below `min`. Something already
// below it (the lower plaza) is left where it is, not pulled up.
function limitDrop(step, height, min) {
  return Math.max(step, Math.min(0, min - height));
}

export function createKeyboardControls(camera, controls) {
  const pressed = new Set();
  let fast = false;

  let enabled = true;

  function onKeyDown(event) {
    if (!enabled) return;

    // macOS sends no keyup for keys released while Cmd is held.
    if (event.ctrlKey || event.metaKey || event.altKey) {
      clear();
      return;
    }

    fast = event.shiftKey;

    if (!(event.code in MOVES)) return;

    // A key left unhandled goes back to the host app, which may send it
    // again after it was released, leaving it stuck.
    event.preventDefault();
    pressed.delete(OPPOSITE[event.code]);
    pressed.add(event.code);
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

    const { position } = camera;
    const { target } = controls;
    const targetStep = limitDrop(offset.y, target.y, MIN_TARGET_HEIGHT);

    // The lowest the orbit controls let the camera be, seen from the target.
    const lowest =
      target.y +
      targetStep +
      Math.hypot(position.x - target.x, position.z - target.z) /
        Math.tan(controls.maxPolarAngle);
    const cameraStep = limitDrop(
      offset.y,
      position.y,
      Math.max(MIN_CAMERA_HEIGHT, lowest),
    );

    position.add(offset.setY(cameraStep));
    target.add(offset.setY(targetStep));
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
