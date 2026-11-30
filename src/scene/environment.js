import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

export function createEnvironment(scene, renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = new RoomEnvironment();
  const environmentMap = pmrem.fromScene(environment, 0.04);

  scene.environment = environmentMap.texture;
  scene.environmentIntensity = 0.45;

  environment.dispose();
  pmrem.dispose();
}
