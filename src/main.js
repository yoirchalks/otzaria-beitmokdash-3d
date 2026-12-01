import { createScene, startRenderLoop } from "./scene.js";
import { createMaterials } from "./materials.js";

import { createEzratNashim } from "./buildings/ezratNashim.js";
import { createChambers } from "./buildings/chambers.js";
import { createTempleMount } from "./buildings/templeMount.js";

const viewport = document.getElementById("viewport");
const materials = createMaterials();
const sceneSetup = createScene(viewport, materials);

// Construct the Temple
createTempleMount(sceneSetup.scene, materials);
createEzratNashim(sceneSetup.scene, materials);
createChambers(sceneSetup.scene, materials);

// Start rendering
startRenderLoop(sceneSetup);
