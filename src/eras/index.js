import * as THREE from "three";
import { mergeStaticMeshes } from "../scene/mergeStaticMeshes.js";
import { mishkan } from "./mishkan.js";
import { secondTemple } from "./secondTemple.js";

const MODELS = { mishkan, second: secondTemple };

// Shows one model at a time. Each is built the first time it is shown, and
// taken out of the scene when another replaces it, so that clicks and
// walking only ever meet the model on view.
export function createEras(
  { scene, camera, controls, lights },
  materials,
  { viewModes, viewpoints, infoPanel },
) {
  const views = new Map();
  let current = null;

  function open(id) {
    const model = MODELS[id];
    const group = new THREE.Group();

    model.build(group, materials);

    // Combine static meshes that share a material, per structure, to cut
    // draw calls.
    mergeStaticMeshes(group);

    const { position, target } = model.viewpoints[0];

    return {
      model,
      group,
      position: new THREE.Vector3(...position),
      target: new THREE.Vector3(...target),
    };
  }

  function show(id) {
    if (current && views.get(id) === current) return;

    viewModes.setMode("orbit");
    infoPanel.hide();

    if (current) {
      current.position.copy(camera.position);
      current.target.copy(controls.target);
      scene.remove(current.group);
    }

    if (!views.has(id)) views.set(id, open(id));

    current = views.get(id);

    const { model, group, position, target } = current;

    scene.add(group);
    camera.position.copy(position);
    controls.target.copy(target);
    viewModes.setStart(model.spawn, model.heading);
    viewpoints.setViewpoints(model.viewpoints);

    const shadow = lights.sun.shadow.camera;
    const extent = model.shadowExtent;

    shadow.left = shadow.bottom = -extent;
    shadow.right = shadow.top = extent;
    shadow.updateProjectionMatrix();
  }

  return { has: (id) => id in MODELS, show };
}
