import * as THREE from "three";
import { createCamera } from "./camera.js";
import { createRenderer } from "./renderer.js";
import { createControls } from "./controls.js";
import { createKeyboardControls } from "./keyboard.js";
import { createEnvironment } from "./environment.js";
import { createLighting } from "./lighting.js";
import { createDayNight } from "./dayNight.js";
import { createTimeControls } from "./timeControls.js";
import { createGateSound } from "./gateSound.js";
import { createAudio } from "./audio.js";
import { createResizeHandler } from "./resize.js";
import { startRenderLoop } from "./renderLoop.js";

export { startRenderLoop };

export function createScene(viewport) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xc4daeb);
  scene.fog = new THREE.Fog(0xc4daeb, 450, 1300);

  const camera = createCamera(viewport);
  const renderer = createRenderer(viewport);

  viewport.appendChild(renderer.domElement);

  createEnvironment(scene, renderer);

  const controls = createControls(camera, renderer);
  const keyboard = createKeyboardControls(camera, controls);
  const lights = createLighting(scene);

  // A restored context comes back with an empty shadow map.
  renderer.domElement.addEventListener("webglcontextrestored", () => {
    lights.sun.shadow.needsUpdate = true;
  });

  const dayNight = createDayNight({ scene, lights, camera });
  const timeControls = createTimeControls(viewport, dayNight);
  const audio = createAudio();
  const gateSound = createGateSound(timeControls.panel, dayNight, audio);

  const observer = createResizeHandler(viewport, camera, renderer);

  return {
    scene,
    camera,
    renderer,
    controls,
    keyboard,
    lights,
    dayNight,
    timeControls,
    audio,
    gateSound,
    observer,
    // Called on every frame with the seconds since the last.
    tickers: [],
  };
}
