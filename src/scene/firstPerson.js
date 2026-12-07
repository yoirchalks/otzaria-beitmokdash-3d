import * as THREE from "three";
import { PointerLockControls } from "three/addons/controls/PointerLockControls.js";
import { createRaycaster } from "./raycasting.js";
import { roomAt } from "../ui/rooms.js";

// Walking on foot: mouse to look (pointer lock), WASD or arrows to walk,
// Shift to run. No flying: the walker stays on whatever floor is under
// them, climbs steps up to `maxStep`, falls off edges and is stopped by
// walls. Units are amot.
const EYE_HEIGHT = 3.2;
// Middot 2:6: the first step up to the Ezrat Kohanim is a full amah.
const MAX_STEP = 1.05;
const RADIUS = 0.6;
// Look-ahead at shin height. Kept short so the riser of the step after
// next on a stair (half-amah treads) does not count as a wall.
const SHIN_REACH = 0.2;
const WALK_SPEED = 3;
const RUN_SPEED = 8;
const GRAVITY = 40;

const KEYS = {
  KeyW: [0, 1],
  ArrowUp: [0, 1],
  KeyS: [0, -1],
  ArrowDown: [0, -1],
  KeyA: [-1, 0],
  ArrowLeft: [-1, 0],
  KeyD: [1, 0],
  ArrowRight: [1, 0],
};

const DOWN = new THREE.Vector3(0, -1, 0);
const UP = new THREE.Vector3(0, 1, 0);

// Drag-to-look sensitivity (radians per pixel), used where pointer lock is
// unavailable, e.g. inside the Otzaria app's web view.
const DRAG_SENSITIVITY = 0.004;
// How long to wait for pointer lock before falling back to dragging.
const LOCK_TIMEOUT = 600;

export function createFirstPerson({ scene, camera, renderer }) {
  const look = new PointerLockControls(camera, renderer.domElement);
  const raycaster = createRaycaster();
  const pressed = new Set();
  const feet = new THREE.Vector3();
  const forward = new THREE.Vector3();
  const right = new THREE.Vector3();
  const move = new THREE.Vector3();
  const origin = new THREE.Vector3();

  let active = false;
  let running = false;
  let fallSpeed = 0;
  let last = 0;
  let frame = 0;
  // True once pointer lock has failed: look by dragging instead.
  let dragLook = false;
  let lockTimer = 0;

  raycaster.params.Points.threshold = 0.01;
  raycaster.params.Line.threshold = 0.01;

  // Solid surfaces only: skip hangings one walks through, the sky dome and
  // other back-faced or see-through helpers.
  const solid = (hit) =>
    hit.object.isMesh &&
    hit.object.visible &&
    !hit.object.userData.passable &&
    hit.object.material.side !== THREE.BackSide &&
    !hit.object.material.transparent;

  function firstHit(from, direction, far) {
    raycaster.set(from, direction);
    raycaster.far = far;

    return raycaster.intersectObjects(scene.children, true).find(solid);
  }

  // Height of the floor under (x, z), looking down from just above the
  // highest step the walker could take.
  function floorAt(x, z, fromY) {
    origin.set(x, fromY + MAX_STEP + 0.05, z);

    const hit = firstHit(origin, DOWN, 500);

    // Surfaces marked not walkable (water) act as an edge.
    if (hit?.object.userData.noWalk) return Infinity;

    return hit?.point.y ?? -Infinity;
  }

  // Is the way from the feet along `direction` for `distance` blocked at
  // shin (above a step) or head height?
  function blocked(direction, distance) {
    const rays = [
      [MAX_STEP + 0.1, SHIN_REACH],
      [EYE_HEIGHT - 0.2, RADIUS],
    ];

    for (const [height, reach] of rays) {
      origin.set(feet.x, feet.y + height, feet.z);

      if (firstHit(origin, direction, distance + reach)) return true;
    }

    return false;
  }

  function tryMove(dx, dz) {
    const distance = Math.hypot(dx, dz);

    if (distance === 0) return;

    const direction = new THREE.Vector3(dx / distance, 0, dz / distance);

    if (blocked(direction, distance)) return false;

    const floor = floorAt(feet.x + dx, feet.z + dz, feet.y);

    if (floor > feet.y + MAX_STEP) return false;

    feet.x += dx;
    feet.z += dz;

    return true;
  }

  function update(delta) {
    let x = 0;
    let z = 0;

    for (const code of pressed) {
      x += KEYS[code][0];
      z += KEYS[code][1];
    }

    if (x !== 0 || z !== 0) {
      camera.getWorldDirection(forward);
      forward.y = 0;
      forward.normalize();
      right.crossVectors(forward, camera.up).normalize();

      move
        .copy(forward)
        .multiplyScalar(z)
        .addScaledVector(right, x)
        .normalize()
        .multiplyScalar((running ? RUN_SPEED : WALK_SPEED) * delta);

      // Slide along walls: try the full step, then each axis alone.
      if (!tryMove(move.x, move.z)) {
        tryMove(move.x, 0);
        tryMove(0, move.z);
      }
    }

    // Stand on the floor, stepping up or falling as needed.
    const floor = floorAt(feet.x, feet.z, feet.y);

    if (floor >= feet.y - 0.01) {
      feet.y = floor;
      fallSpeed = 0;
    } else {
      fallSpeed += GRAVITY * delta;
      feet.y = Math.max(floor, feet.y - fallSpeed * delta);
    }

    camera.position.set(feet.x, feet.y + EYE_HEIGHT, feet.z);
  }

  function loop(now) {
    const delta = Math.min((now - last) / 1000, 0.05);

    last = now;
    update(delta);
    frame = requestAnimationFrame(loop);
  }

  function onKeyDown(event) {
    if (event.ctrlKey || event.metaKey || event.altKey) return;

    running = event.shiftKey;

    if (event.code in KEYS) {
      pressed.add(event.code);
      event.preventDefault();
    }
  }

  function onKeyUp(event) {
    running = event.shiftKey;
    pressed.delete(event.code);
  }

  function clear() {
    pressed.clear();
  }

  function fallBack() {
    clearTimeout(lockTimer);

    if (dragLook) return;

    dragLook = true;
    look.dispatchEvent({ type: "fallback" });
  }

  function lock() {
    if (!active || dragLook) return;

    const element = renderer.domElement;

    if (!element.requestPointerLock) {
      fallBack();
      return;
    }

    try {
      const request = element.requestPointerLock();

      // Newer browsers return a promise that rejects when refused.
      request?.catch?.(fallBack);
    } catch {
      fallBack();
      return;
    }

    // Some web views neither lock nor report an error.
    clearTimeout(lockTimer);
    lockTimer = setTimeout(() => {
      if (document.pointerLockElement !== element) fallBack();
    }, LOCK_TIMEOUT);
  }

  document.addEventListener("pointerlockerror", fallBack);
  look.addEventListener("lock", () => clearTimeout(lockTimer));

  // Drag to look, when pointer lock is unavailable.
  const euler = new THREE.Euler(0, 0, 0, "YXZ");
  let dragging = null;

  function onPointerDown(event) {
    if (!active || !dragLook || event.button !== 0) return;

    dragging = { x: event.clientX, y: event.clientY, id: event.pointerId };
    renderer.domElement.setPointerCapture(event.pointerId);
  }

  function onPointerMove(event) {
    if (!dragging || event.pointerId !== dragging.id) return;

    const dx = event.clientX - dragging.x;
    const dy = event.clientY - dragging.y;

    dragging.x = event.clientX;
    dragging.y = event.clientY;

    euler.setFromQuaternion(camera.quaternion);
    euler.y += dx * DRAG_SENSITIVITY;
    euler.x += dy * DRAG_SENSITIVITY;
    euler.x = Math.max(
      -Math.PI / 2 + 0.01,
      Math.min(Math.PI / 2 - 0.01, euler.x),
    );
    camera.quaternion.setFromEuler(euler);
  }

  function onPointerUp(event) {
    if (dragging?.id === event.pointerId) dragging = null;
  }

  renderer.domElement.addEventListener("pointerdown", onPointerDown);
  renderer.domElement.addEventListener("pointermove", onPointerMove);
  renderer.domElement.addEventListener("pointerup", onPointerUp);
  renderer.domElement.addEventListener("pointercancel", onPointerUp);

  // First solid surface under (x, z), looking down from `fromY`.
  function surfaceUnder(x, z, fromY) {
    return firstHit(new THREE.Vector3(x, fromY, z), DOWN, 500);
  }

  // Room to stand upright on a surface?
  function headroom(point) {
    const hit = firstHit(
      new THREE.Vector3(point.x, point.y + 0.05, point.z),
      UP,
      EYE_HEIGHT,
    );

    return !hit;
  }

  // Nearest structure id on the object or its ancestors.
  function structureOf(object) {
    for (let o = object; o; o = o.parent) {
      if (o.userData.structureId) return o.userData.structureId;
    }

    return null;
  }

  // From a surface seen from above, go down through its roof to the floor
  // under it: the first surface below with room to stand that is inside a
  // named room or part of the same building. The ground of another
  // structure (the mount under a raised court, a passage under the
  // paving) is not a floor of this one, so the walker stays on top.
  function belowRoof(top) {
    const owner = structureOf(top.object);
    let surface = top;

    for (let i = 0; i < 6; i++) {
      const { x, y, z } = surface.point;
      const below = surfaceUnder(x, z, y - 0.05);

      if (!below) break;

      const same = structureOf(below.object) === owner;
      const inRoom = roomAt(
        scene,
        below.point.clone().setY(below.point.y + 1),
      );

      if (!same && !inRoom) break;
      if (headroom(below.point) && !below.object.userData.noWalk) return below;

      // A layer of the same roof or ceiling: keep going down.
      surface = below;
    }

    return top;
  }

  // Where the overview camera is looking: the floor under the centre of the
  // view, stepped back from a wall face toward the viewer and down through
  // any roof, and the camera's compass heading. Null when the centre of
  // the view is sky or water.
  function aimed() {
    const direction = camera.getWorldDirection(new THREE.Vector3());
    const hit = firstHit(camera.position, direction, 5000);

    if (!hit) return null;

    const heading = Math.atan2(direction.x, direction.z);
    const back = Math.hypot(direction.x, direction.z) || 1;
    const x = hit.point.x - (direction.x / back) * RADIUS * 2;
    const z = hit.point.z - (direction.z / back) * RADIUS * 2;
    const top = surfaceUnder(x, z, hit.point.y + MAX_STEP + 0.05);

    if (!top || top.object.userData.noWalk) return null;

    return { position: belowRoof(top).point.clone(), heading };
  }

  // Start walking at `position` (feet), facing `heading` (radians, 0 =
  // +Z).
  function start(position, heading = 0) {
    feet.copy(position);
    fallSpeed = 0;
    feet.y = floorAt(feet.x, feet.z, feet.y);

    camera.position.set(feet.x, feet.y + EYE_HEIGHT, feet.z);
    camera.rotation.set(0, heading + Math.PI, 0, "YXZ");

    active = true;
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", clear);

    last = performance.now();
    frame = requestAnimationFrame(loop);
  }

  function stop() {
    active = false;
    dragging = null;
    clearTimeout(lockTimer);
    clear();
    cancelAnimationFrame(frame);
    window.removeEventListener("keydown", onKeyDown);
    window.removeEventListener("keyup", onKeyUp);
    window.removeEventListener("blur", clear);

    if (document.pointerLockElement === renderer.domElement) look.unlock();
  }

  return {
    aimed,
    start,
    stop,
    lock,
    isDragLook: () => dragLook,
    isActive: () => active,
    // Read the document directly: PointerLockControls fires its lock and
    // unlock events before updating its own isLocked flag.
    isLocked: () => document.pointerLockElement === renderer.domElement,
    on: (event, handler) => look.addEventListener(event, handler),
  };
}
