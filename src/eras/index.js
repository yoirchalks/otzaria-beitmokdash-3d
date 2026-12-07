import * as THREE from "three";
import { collectAnimators, collectFollowers } from "../dailySchedule.js";
import { mergeStaticMeshes } from "../scene/mergeStaticMeshes.js";
import {
  chosenOpinion,
  collectOpinions,
  onOpinionChange,
  setShownDisputes,
} from "../opinions.js";
import { firstTemple } from "./firstTemple.js";
import { mishkan } from "./mishkan.js";
import { secondTemple } from "./secondTemple.js";
import { thirdTemple } from "./thirdTemple.js";

const MODELS = {
  mishkan,
  first: firstTemple,
  second: secondTemple,
  third: thirdTemple,
};

// How far one sees and can draw back; a model may set its own.
const RANGE = { fogNear: 450, fogFar: 1300, far: 2000, maxDistance: 1200 };

// The models are laid out with +X east, +Y up and +Z north, which is a
// left-handed frame; three.js is right-handed, so shown as they are they
// would come out as mirror images. In the scene north is therefore -Z: the
// model's group is flipped, and its viewpoints and walking start with it.
const toScene = ([x, y, z]) => [x, y, -z];

// Shows one model at a time. Each is built the first time it is shown, and
// taken out of the scene when another replaces it, so that clicks and
// walking only ever meet the model on view.
export function createEras(
  { scene, camera, controls, lights, dayNight, gateSound },
  materials,
  { viewModes, viewpoints, infoPanel, coverings, events },
) {
  const views = new Map();
  let current = null;

  // Only the chosen opinion's group stays in the scene, so that clicks and
  // walking meet only what is shown.
  function showOpinion(opinions, dispute) {
    const option = chosenOpinion(dispute);

    for (const { group, parent, ...opinion } of opinions) {
      if (opinion.dispute !== dispute) continue;
      if (opinion.option === option) parent.add(group);
      else group.removeFromParent();
    }
  }

  onOpinionChange((dispute) => {
    for (const view of views.values()) showOpinion(view.opinions, dispute);

    lights.sun.shadow.needsUpdate = true;
  });

  function open(id) {
    const model = MODELS[id];
    const group = new THREE.Group();

    // A model may return coverings that can be taken off.
    const layers = model.build(group, materials) ?? [];

    // Each opinion's group is merged on its own, innermost first, and kept
    // out of the merging around it, so that it can be swapped whole. First,
    // as a covering may hold some.
    const opinions = collectOpinions(group);

    for (const opinion of opinions) {
      mergeStaticMeshes(opinion.group);
      opinion.group.userData.skipBatching = true;
    }

    // Merged each on its own, so that they stay separate.
    for (const layer of layers) {
      layer.parent = layer.group.parent;
      mergeStaticMeshes(layer.group);
      layer.group.userData.skipBatching = true;
    }

    // Combine static meshes that share a material, per structure, to cut
    // draw calls.
    mergeStaticMeshes(group);

    // Gathered while every opinion is still in place, so that each keeps
    // following the day when it is chosen.
    const followers = collectFollowers(group);
    const animators = collectAnimators(group);

    for (const { dispute } of opinions) showOpinion(opinions, dispute);
    group.scale.z = -1;

    const viewpoints = model.viewpoints.map((viewpoint) => ({
      ...viewpoint,
      position: toScene(viewpoint.position),
      target: toScene(viewpoint.target),
    }));

    return {
      group,
      layers,
      opinions,
      disputes: new Set(opinions.map(({ dispute }) => dispute)),
      followers,
      animators,
      viewpoints,
      spawn: new THREE.Vector3(...toScene(model.spawn.toArray())),
      // Walking headings turn from +Z towards +X.
      heading: Math.PI - model.heading,
      shadowExtent: model.shadowExtent,
      range: { ...RANGE, ...model.range },
      position: new THREE.Vector3(...viewpoints[0].position),
      target: new THREE.Vector3(...viewpoints[0].target),
    };
  }

  function show(id) {
    if (current && views.get(id) === current) return;

    viewModes.setMode("orbit");
    infoPanel.hide();
    events.setEra({});

    if (current) {
      current.position.copy(camera.position);
      current.target.copy(controls.target);
      scene.remove(current.group);
    }

    if (!views.has(id)) views.set(id, open(id));

    current = views.get(id);

    const { group, position, target } = current;

    scene.add(group);
    camera.position.copy(position);
    controls.target.copy(target);
    viewModes.setStart(current.spawn, current.heading);
    viewpoints.setViewpoints(current.viewpoints);
    coverings.setLayers(current.layers);
    events.setEra({
      events: MODELS[id].events,
      group,
      people: group.getObjectByName("people"),
    });
    setShownDisputes(current.disputes);
    dayNight.setFollowers(current.followers);
    dayNight.setAnimators(current.animators);
    gateSound.setGate(MODELS[id].greatGate);

    const { range } = current;

    scene.fog.near = range.fogNear;
    scene.fog.far = range.fogFar;
    controls.maxDistance = range.maxDistance;
    camera.far = range.far;
    camera.updateProjectionMatrix();

    const shadow = lights.sun.shadow.camera;
    const extent = current.shadowExtent;

    shadow.left = shadow.bottom = -extent;
    shadow.right = shadow.top = extent;
    shadow.updateProjectionMatrix();
  }

  return { has: (id) => id in MODELS, show };
}
