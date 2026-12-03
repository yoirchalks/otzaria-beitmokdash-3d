import * as THREE from "three";

const DURATION = 1200;

function ease(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

// A drop-down of preset viewpoints; the camera glides to the chosen one.
// Each has a camera position and an orbit target (see src/eras/).
// Choosing a viewpoint while walking returns to the overview first.
export function createViewpoints(panel, { camera, controls }, viewModes) {
  const select = document.createElement("select");
  select.className = "view-modes__viewpoints";
  select.setAttribute("aria-label", "נקודת מבט");

  const placeholder = new Option("נקודת מבט…", "");
  placeholder.disabled = true;
  panel.append(select);

  let viewpoints = [];
  let animation = null;

  function stop() {
    if (animation) cancelAnimationFrame(animation);
    animation = null;
  }

  function setViewpoints(list) {
    stop();
    viewpoints = list;
    select.replaceChildren(
      placeholder,
      ...list.map(({ id, label }) => new Option(label, id)),
    );
    select.value = "";
  }

  function flyTo(viewpoint) {
    if (viewModes.getMode() !== "orbit") viewModes.setMode("orbit");

    const from = {
      position: camera.position.clone(),
      target: controls.target.clone(),
    };
    const to = {
      position: new THREE.Vector3(...viewpoint.position),
      target: new THREE.Vector3(...viewpoint.target),
    };
    const start = performance.now();

    stop();

    const step = (now) => {
      const t = Math.min((now - start) / DURATION, 1);
      const k = ease(t);

      camera.position.lerpVectors(from.position, to.position, k);
      controls.target.lerpVectors(from.target, to.target, k);

      animation = t < 1 ? requestAnimationFrame(step) : null;
    };

    animation = requestAnimationFrame(step);
  }

  select.addEventListener("change", () => {
    const viewpoint = viewpoints.find(({ id }) => id === select.value);

    if (viewpoint) flyTo(viewpoint);

    // Reset so the same viewpoint can be chosen again.
    select.value = "";
    select.blur();
  });

  // Dragging the view interrupts a glide.
  controls.addEventListener("start", stop);

  return { flyTo, setViewpoints };
}
