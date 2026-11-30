import * as THREE from "three";

function scaleUVs(geometry, width, height, depth, material) {
  const tileWidth = material.userData.tileWidth;
  const tileHeight = material.userData.tileHeight;

  if (!tileWidth || !tileHeight) return;

  const uv = geometry.attributes.uv;

  // BoxGeometry contains six separate faces.
  const faces = [
    [depth, height], // Right
    [depth, height], // Left
    [width, depth], // Top
    [width, depth], // Bottom
    [width, height], // Front
    [width, height], // Back
  ];

  faces.forEach(([faceWidth, faceHeight], faceIndex) => {
    const scaleU = faceWidth / tileWidth;
    const scaleV = faceHeight / tileHeight;

    for (let vertex = 0; vertex < 4; vertex++) {
      const index = faceIndex * 4 + vertex;

      uv.setXY(index, uv.getX(index) * scaleU, uv.getY(index) * scaleV);
    }
  });

  uv.needsUpdate = true;
}

export function createBlock(scene, width, height, depth, x, y, z, material) {
  const geometry = new THREE.BoxGeometry(width, height, depth);

  scaleUVs(geometry, width, height, depth, material);

  const mesh = new THREE.Mesh(geometry, material);

  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;

  scene.add(mesh);

  return mesh;
}
