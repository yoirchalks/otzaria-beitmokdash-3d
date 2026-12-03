import * as THREE from "three";
import { createScene, startRenderLoop } from "./scene.js";
import { createMaterials } from "./materials.js";

import { createEzratNashim } from "./buildings/ezratNashim.js";
import { createTempleMount } from "./buildings/templeMount.js";
import { createSoreg } from "./buildings/soreg/index.js";
import { createHel } from "./buildings/hel/index.js";
import { createAzarah } from "./buildings/azarah/index.js";
import { createNikanor } from "./buildings/nikanor/index.js";
import { createHeichal } from "./buildings/heichal/index.js";
import { createMizbeach } from "./buildings/mizbeach/index.js";
import { createKiyor } from "./buildings/kiyor/index.js";
import { mergeStaticMeshes } from "./scene/mergeStaticMeshes.js";

import { POSITIONS, placeStructure } from "./layout/index.js";
import { createViewModes } from "./ui/viewModes.js";
import { createViewpoints } from "./ui/viewpoints.js";
import { createInfoPanel } from "./ui/infoPanel.js";
import { createEraTabs } from "./ui/eraTabs.js";
import { CHULDAH } from "./buildings/templeMount/chuldah/dimensions.js";

const viewport = document.getElementById("viewport");
const materials = createMaterials();
const sceneSetup = createScene(viewport, materials);

const { scene } = sceneSetup;

placeStructure(
  scene,
  "templeMount",
  createTempleMount,
  materials,
  POSITIONS.templeMount,
);

placeStructure(
  scene,
  "ezratNashim",
  createEzratNashim,
  materials,
  POSITIONS.ezratNashim,
);

placeStructure(scene, "azarah", createAzarah, materials, POSITIONS.azarah);

placeStructure(scene, "nikanor", createNikanor, materials, POSITIONS.nikanor);

placeStructure(scene, "heichal", createHeichal, materials, POSITIONS.heichal);
placeStructure(
  scene,
  "mizbeach",
  createMizbeach,
  materials,
  POSITIONS.mizbeach,
);

placeStructure(scene, "kiyor", createKiyor, materials, POSITIONS.kiyor);

// The soreg and hel are built in world X/Z coordinates (from
// precinctBounds) and rise from the Temple Mount surface.
placeStructure(scene, "soreg", createSoreg, materials, POSITIONS.templeMount);

placeStructure(scene, "hel", createHel, materials, POSITIONS.templeMount);

// Combine static meshes that share a material, per structure, to cut
// draw calls.
mergeStaticMeshes(scene);

// Start rendering
// Walking starts at the top of the western Chuldah passage, facing north
// towards the Temple.
const viewModes = createViewModes(viewport, sceneSetup, {
  spawn: new THREE.Vector3(CHULDAH.gates[0].at, 0, CHULDAH.exitZ + 6),
  heading: 0,
});

createViewpoints(viewModes.panel, sceneSetup, viewModes);
createInfoPanel(viewport, sceneSetup, viewModes);
createEraTabs(viewport, sceneSetup, viewModes);

startRenderLoop(sceneSetup);
