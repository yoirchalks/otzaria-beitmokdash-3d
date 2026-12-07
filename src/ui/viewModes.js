import * as THREE from "three";
import { createFirstPerson } from "../scene/firstPerson.js";

// Switch between the overview (orbit) and walking on foot.
export function createViewModes(
  container,
  { scene, camera, renderer, controls, keyboard },
) {
  // Where walking starts when the overview is looking at the sky, set for
  // each model.
  let start = { spawn: new THREE.Vector3(), heading: 0 };
  const walker = createFirstPerson({ scene, camera, renderer });

  const panel = document.createElement("div");
  panel.className = "view-modes";
  panel.setAttribute("role", "group");
  panel.setAttribute("aria-label", "מצב תצוגה");

  const buttons = {
    orbit: button("מבט על"),
    walk: button("הליכה"),
  };

  const helpButton = button("?");
  helpButton.className = "view-modes__help";
  helpButton.setAttribute("aria-label", "הצג או הסתר הוראות");

  panel.append(buttons.orbit, buttons.walk, helpButton);

  // Instructions for the current mode; can be hidden, remembered across
  // visits.
  const help = document.createElement("div");
  help.className = "view-help";

  const HELP = {
    orbit: `
      <span>גרירה – סיבוב · גלגלת – זום · גרירה ימנית – הזזה</span>
      <span>W A S D – תנועה · Q / E – למטה / למעלה · Shift – מהר</span>
    `,
    drag: `
      <span>גרירה – הסתכלות · W A S D או חיצים – הליכה · Shift – ריצה</span>
    `,
    walk: `
      <span>עכבר – הסתכלות · W A S D או חיצים – הליכה · Shift – ריצה</span>
      <span>Esc – שחרור העכבר</span>
    `,
  };

  let showHelp = localStorage.getItem("mikdash.showHelp") !== "false";

  helpButton.addEventListener("click", () => {
    showHelp = !showHelp;
    localStorage.setItem("mikdash.showHelp", String(showHelp));
    refresh();
  });

  // Prompt shown while walking without the mouse captured.
  const prompt = document.createElement("div");
  prompt.className = "walk-prompt";
  prompt.innerHTML = `<strong>לחצו בכל מקום כדי להסתכל וללכת</strong>`;
  prompt.hidden = true;

  const crosshair = document.createElement("div");
  crosshair.className = "walk-crosshair";
  crosshair.hidden = true;

  container.append(panel, help, prompt, crosshair);

  function button(text) {
    const element = document.createElement("button");

    element.type = "button";
    element.textContent = text;

    return element;
  }

  // Saved overview camera, restored on leaving walk mode.
  const saved = {
    position: new THREE.Vector3(),
    quaternion: new THREE.Quaternion(),
    target: new THREE.Vector3(),
  };
  const orbitUpdate = controls.update.bind(controls);

  let mode = "orbit";

  function refresh() {
    for (const [name, element] of Object.entries(buttons)) {
      element.setAttribute("aria-pressed", String(name === mode));
    }

    const locked = walker.isLocked();

    helpButton.setAttribute("aria-pressed", String(showHelp));
    const dragLook = walker.isDragLook();

    help.innerHTML = HELP[mode === "walk" && dragLook ? "drag" : mode];
    help.hidden = !showHelp;

    prompt.hidden = mode !== "walk" || locked || dragLook;
    crosshair.hidden = mode !== "walk" || (!locked && !dragLook);
  }

  function setMode(next) {
    if (next === mode) return;

    if (next === "walk") {
      saved.position.copy(camera.position);
      saved.quaternion.copy(camera.quaternion);
      saved.target.copy(controls.target);

      // The render loop keeps calling controls.update(); make it leave
      // the camera alone while walking.
      controls.enabled = false;
      controls.update = () => false;
      keyboard?.setEnabled(false);

      // A wider view on foot.
      saved.fov = camera.fov;
      camera.fov = 70;
      camera.updateProjectionMatrix();

      // Walk from where the overview was looking, else the model's start.
      const from = walker.aimed() ?? start;
      walker.start(from.position ?? from.spawn, from.heading);
    } else {
      walker.stop();

      camera.fov = saved.fov;
      camera.updateProjectionMatrix();

      camera.position.copy(saved.position);
      camera.quaternion.copy(saved.quaternion);
      controls.target.copy(saved.target);
      controls.update = orbitUpdate;
      controls.enabled = true;
      keyboard?.setEnabled(true);
    }

    mode = next;
    refresh();
  }

  buttons.orbit.addEventListener("click", () => setMode("orbit"));
  buttons.walk.addEventListener("click", () => {
    setMode("walk");
    walker.lock();
  });
  // Click the prompt or anywhere on the scene to look around again.
  prompt.addEventListener("click", () => walker.lock());
  renderer.domElement.addEventListener("click", () => {
    if (mode === "walk" && !walker.isLocked()) walker.lock();
  });

  walker.on("lock", refresh);
  walker.on("unlock", refresh);
  walker.on("fallback", refresh);

  refresh();

  return {
    panel,
    setMode,
    setStart(spawn, heading) {
      start = { spawn, heading };
    },
    getMode: () => mode,
    isLocked: () => walker.isLocked(),
    isDragLook: () => walker.isDragLook(),
  };
}
