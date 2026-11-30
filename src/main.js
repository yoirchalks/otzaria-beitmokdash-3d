import { createScene, startRenderLoop } from "./scene.js";
import { createMaterials } from "./materials.js";

import { createEzratNashim } from "./buildings/ezratNashim.js";
import { createChambers } from "./buildings/chambers.js";

const viewport = document.getElementById("viewport");
const sceneSetup = createScene(viewport);
const materials = createMaterials();

// Construct the Temple
createEzratNashim(sceneSetup.scene, materials);
createChambers(sceneSetup.scene, materials);

// Start rendering
startRenderLoop(sceneSetup);
