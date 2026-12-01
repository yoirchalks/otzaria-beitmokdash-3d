import * as THREE from "three";
import { createCamera } from "./camera.js";
import { createRenderer } from "./renderer.js";
import { createControls } from "./controls.js";
import { createKeyboardControls } from "./keyboard.js";
import { createEnvironment } from "./environment.js";
import { createLighting } from "./lighting.js";
import { createTerrain } from "./terrain.js";
import { createResizeHandler } from "./resize.js";
import { startRenderLoop } from "./renderLoop.js";

export { startRenderLoop };

export function createScene(viewport, materials) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xc4daeb);
  scene.fog = new THREE.Fog(0xc4daeb, 450, 1300);

  const camera = createCamera(viewport);
  const renderer = createRenderer(viewport);

  viewport.appendChild(renderer.domElement);

  createEnvironment(scene, renderer);

  const controls = createControls(camera, renderer);
  const keyboard = createKeyboardControls(camera, controls);
  createLighting(scene);
  createTerrain(scene, materials.terrain);

  const observer = createResizeHandler(viewport, camera, renderer);

  return { scene, camera, renderer, controls, keyboard, observer };
}
