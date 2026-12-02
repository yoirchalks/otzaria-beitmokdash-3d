import * as THREE from "three";
import { POSITIONS } from "../layout/index.js";
import { ELEVATIONS } from "../layout/elevations.js";
import { HEICHAL } from "../buildings/heichal/dimensions.js";

const { heichal, azarah, mizbeach, ezratNashim, nikanor } = POSITIONS;
const axis = heichal.z;

// Preset overview cameras. Each has a camera position and an orbit target,
// derived from the layout so they follow any change in positions.
const VIEWPOINTS = [
  {
    id: "overview",
    label: "מבט כללי",
    position: [420, 260, 420],
    target: [0, 20, 0],
  },
  {
    // Looking west along the Temple's axis, as from the Mount of Olives
    // (Middot 2:4: the kohen burning the red heifer saw the Heichal doorway
    // over the low east wall). Distance and height are not to scale.
    id: "olives",
    label: "מהר הזיתים",
    position: [640, 150, axis],
    target: [heichal.x, 60, axis],
  },
  {
    id: "azarah",
    label: "העזרה",
    position: [azarah.x + 95, 110, azarah.z - 95],
    target: [azarah.x - 10, ELEVATIONS.azarah + 15, azarah.z],
  },
  {
    // Inside the Heichal, just within the doorway, looking west toward
    // the keilim and the parochot.
    id: "heichalInside",
    label: "בתוך ההיכל",
    position: [
      heichal.x + HEICHAL.heichalEast - 3,
      ELEVATIONS.heichal + 5,
      axis,
    ],
    target: [
      heichal.x + HEICHAL.heichalCentre - 8,
      ELEVATIONS.heichal + 2,
      axis,
    ],
  },
  {
    // Standing on the Mizbeach's south-east side, by the Ulam.
    id: "mizbeach",
    label: "המזבח",
    position: [mizbeach.x + 40, ELEVATIONS.ezratKohanim + 30, mizbeach.z - 45],
    target: [mizbeach.x - 10, ELEVATIONS.ezratKohanim + 8, mizbeach.z],
  },
  {
    // From the east end of the Ezrat Nashim, at about eye level, toward the
    // Nikanor gate and the Heichal behind it.
    id: "ezratNashim",
    label: "עזרת נשים",
    position: [ezratNashim.x + 55, ELEVATIONS.ezratNashim + 6, axis],
    target: [nikanor.x, ELEVATIONS.ezratYisrael + 25, axis],
  },
  {
    id: "south",
    label: "מהדרום",
    position: [0, 70, -330],
    target: [-60, 30, axis - 20],
  },
];

const DURATION = 1200;

function ease(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

// A drop-down of preset viewpoints; the camera glides to the chosen one.
// Choosing a viewpoint while walking returns to the overview first.
export function createViewpoints(panel, { camera, controls }, viewModes) {
  const select = document.createElement("select");
  select.className = "view-modes__viewpoints";
  select.setAttribute("aria-label", "נקודת מבט");

  const placeholder = new Option("נקודת מבט…", "");
  placeholder.disabled = true;
  select.append(placeholder);

  for (const viewpoint of VIEWPOINTS) {
    select.append(new Option(viewpoint.label, viewpoint.id));
  }

  select.value = "";
  panel.append(select);

  let animation = null;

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

    if (animation) cancelAnimationFrame(animation);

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
    const viewpoint = VIEWPOINTS.find(({ id }) => id === select.value);

    if (viewpoint) flyTo(viewpoint);

    // Reset so the same viewpoint can be chosen again.
    select.value = "";
    select.blur();
  });

  // Dragging the view interrupts a glide.
  controls.addEventListener("start", () => {
    if (animation) cancelAnimationFrame(animation);
    animation = null;
  });

  return { flyTo, VIEWPOINTS };
}
