import { createScene, startRenderLoop } from "./scene.js";
import { createMaterials } from "./materials.js";

import { createEzratNashim } from "./buildings/ezratNashim.js";
import { createTempleMount } from "./buildings/templeMount.js";
import { mergeStaticMeshes } from "./scene/mergeStaticMeshes.js";

import { POSITIONS, placeStructure } from "./layout/index.js";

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

// Start rendering
startRenderLoop(sceneSetup);
