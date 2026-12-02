import * as THREE from "three";
import { createBlock } from "../../buildingBlocks.js";
import { KIYOR as K } from "./dimensions.js";

// Ripples for the water surface, as a tiling normal map.
function createRippleNormalMap(size = 256) {
  const canvas = document.createElement("canvas");

  canvas.width = canvas.height = size;

  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(size, size);
  const tau = Math.PI * 2;

  // Height field from a few tiling waves.
  const waves = [
    [3, 1, 0.0, 1],
    [1, 4, 1.3, 0.7],
    [5, -2, 2.1, 0.5],
    [-2, 6, 0.7, 0.4],
    [7, 3, 4.2, 0.25],
  ];

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let dx = 0;
      let dy = 0;

      for (const [kx, ky, phase, amplitude] of waves) {
        const t = (tau * (kx * x + ky * y)) / size + phase;
        const slope = Math.cos(t) * amplitude;

        dx += slope * kx;
        dy += slope * ky;
      }

      const normal = new THREE.Vector3(-dx * 0.04, -dy * 0.04, 1).normalize();
      const i = (y * size + x) * 4;

      image.data[i] = (normal.x * 0.5 + 0.5) * 255;
      image.data[i + 1] = (normal.y * 0.5 + 0.5) * 255;
      image.data[i + 2] = (normal.z * 0.5 + 0.5) * 255;
      image.data[i + 3] = 255;
    }
  }

  ctx.putImageData(image, 0, 0);

  const texture = new THREE.CanvasTexture(canvas);

  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 2);

  return texture;
}

// The pit beside the Kiyor: a stone curb around water.
function createPit(scene, materials, z) {
  const outer = K.pitRadius + K.curbThickness;
  const h = K.curbHeight;

  // Curb: outer face, inner face and top.
  const outerWall = new THREE.Mesh(
    new THREE.CylinderGeometry(outer, outer, h, 48, 1, true),
    materials.carvedStone,
  );
  const innerWall = new THREE.Mesh(
    new THREE.CylinderGeometry(K.pitRadius, K.pitRadius, h, 48, 1, true),
    new THREE.MeshStandardMaterial({
      color: 0x5f574b,
      roughness: 0.9,
      side: THREE.BackSide,
    }),
  );
  const top = new THREE.Mesh(
    new THREE.RingGeometry(K.pitRadius, outer, 48),
    materials.carvedStone,
  );

  outerWall.position.set(0, h / 2, z);
  innerWall.position.set(0, h / 2, z);
  top.rotation.x = -Math.PI / 2;
  top.position.set(0, h, z);

  for (const mesh of [outerWall, innerWall, top]) {
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    scene.add(mesh);
  }

  // Water: dark and deep, reflective, with slowly drifting ripples.
  const normalMap = createRippleNormalMap();
  const water = new THREE.Mesh(
    new THREE.CircleGeometry(K.pitRadius, 48),
    new THREE.MeshPhysicalMaterial({
      color: 0x17414f,
      roughness: 0.04,
      metalness: 0.15,
      clearcoat: 1,
      clearcoatRoughness: 0.05,
      normalMap,
      normalScale: new THREE.Vector2(0.6, 0.6),
      envMapIntensity: 1.4,
    }),
  );

  water.rotation.x = -Math.PI / 2;
  water.position.set(0, K.waterLevel, z);
  water.receiveShadow = true;
  water.userData.noWalk = true;
  water.onBeforeRender = () => {
    const t = performance.now() / 1000;

    normalMap.offset.set(t * 0.015, t * 0.01);
  };
  scene.add(water);
}

// The mukheni: a gantry over the Kiyor and the pit beside it. A windlass
// on the beam over the Kiyor lifts it; the beam runs along the rails so
// it can be lowered into the water.
export function createMukheni(scene, materials) {
  const wood = materials.wood;
  const pitZ = -K.pitOffset;
  const w = K.frameHalfWidth;
  const top = K.frameHeight;
  const northZ = K.frameOverhang;
  const southZ = pitZ - K.frameOverhang;

  createPit(scene, materials, pitZ);

  // Four posts.
  for (const x of [-w, w]) {
    for (const z of [northZ, southZ]) {
      createBlock(scene, K.postSize, top, K.postSize, x, top / 2, z, wood);
    }

    // Rail along the top, from over the Kiyor to over the pit.
    createBlock(
      scene,
      K.railSize,
      K.railSize,
      northZ - southZ + K.postSize,
      x,
      top + K.railSize / 2,
      (northZ + southZ) / 2,
      wood,
    );
  }

  // Cross beam resting on the rails, over the Kiyor.
  const beamY = top + K.railSize + K.railSize / 2;

  createBlock(
    scene,
    w * 2 + K.railSize * 2,
    K.railSize,
    K.railSize * 1.5,
    0,
    beamY,
    0,
    wood,
  );

  // Axle hung under the beam, turned by a wheel beyond the east rail.
  const axleY = top - K.axleRadius - 0.1;
  const axle = new THREE.Mesh(
    new THREE.CylinderGeometry(K.axleRadius, K.axleRadius, w * 2 + 1, 16),
    wood,
  );

  axle.rotation.z = Math.PI / 2;
  axle.position.set(0.5, axleY, 0);
  axle.castShadow = true;
  scene.add(axle);

  // Hangers from the beam to the axle ends.
  for (const x of [-w + 0.5, w - 0.5]) {
    createBlock(
      scene,
      0.15,
      beamY - axleY,
      0.15,
      x,
      (beamY + axleY) / 2,
      0,
      wood,
    );
  }

  const wheelX = w + 1;
  const wheel = new THREE.Mesh(
    new THREE.TorusGeometry(K.wheelRadius, K.wheelThickness / 2, 8, 32),
    wood,
  );

  wheel.rotation.y = Math.PI / 2;
  wheel.position.set(wheelX, axleY, 0);
  wheel.castShadow = true;
  scene.add(wheel);

  for (let i = 0; i < 4; i++) {
    const spoke = createBlock(
      scene,
      K.wheelThickness / 2,
      K.wheelRadius * 2,
      K.wheelThickness / 2,
      wheelX,
      axleY,
      0,
      wood,
    );

    spoke.rotation.x = (i * Math.PI) / 4;
  }

  // Chains from the axle to four points on the basin rim.
  const rimY = K.pedestalHeight + K.basinDepth;

  for (const [dx, dz] of [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ]) {
    const from = new THREE.Vector3(dx * 0.6, axleY, 0);
    const to = new THREE.Vector3(dx * K.basinRadius, rimY, dz * K.basinRadius);
    const length = from.distanceTo(to);
    const chain = new THREE.Mesh(
      new THREE.CylinderGeometry(K.chainRadius, K.chainRadius, length, 6),
      materials.copper,
    );

    chain.position.copy(from).add(to).multiplyScalar(0.5);
    chain.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      to.clone().sub(from).normalize(),
    );
    scene.add(chain);
  }
}
