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

// Start rendering
startRenderLoop(sceneSetup);
