import { createScene, startRenderLoop } from "./scene.js";
import { createMaterials } from "./materials.js";
import { createEras } from "./eras/index.js";
import { createViewModes } from "./ui/viewModes.js";
import { createViewpoints } from "./ui/viewpoints.js";
import { createCoverings } from "./ui/coverings.js";
import { createInfoPanel } from "./ui/infoPanel.js";
import { createEraTabs } from "./ui/eraTabs.js";
import { createWelcome } from "./ui/welcome.js";
import { createEvents } from "./ui/events.js";
import { createFeedback } from "./ui/feedback.js";

const viewport = document.getElementById("viewport");
const materials = createMaterials();
const sceneSetup = createScene(viewport);

const viewModes = createViewModes(viewport, sceneSetup);
const viewpoints = createViewpoints(viewModes.panel, sceneSetup, viewModes);
const coverings = createCoverings(viewModes.panel, sceneSetup);
const infoPanel = createInfoPanel(viewport, sceneSetup, viewModes);
const events = createEvents(viewport, viewModes.panel, sceneSetup, {
  viewModes,
  viewpoints,
});
const eras = createEras(sceneSetup, materials, {
  viewModes,
  viewpoints,
  infoPanel,
  coverings,
  events,
});

createEraTabs(viewport, sceneSetup, viewModes, eras);
createWelcome(document.body, viewModes.panel);
createFeedback(document.body, viewModes.panel);

startRenderLoop(sceneSetup);
// Only remove the static status after the first frame and startup UI succeed.
document.getElementById("startup-status")?.remove();
