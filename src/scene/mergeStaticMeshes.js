import * as THREE from "three";

const BATCH_SIZE = 100;

// Nearest structureId on the mesh or its ancestors, kept on merged meshes
// so they can still be identified (see ui/infoPanel.js).
function structureOf(object) {
  for (let o = object; o; o = o.parent) {
    if (o.userData.structureId) return o.userData.structureId;
  }

  return "";
}

function getBatchKey(mesh, center) {
  const cellX = Math.floor(center.x / BATCH_SIZE);
  const cellZ = Math.floor(center.z / BATCH_SIZE);
  const geometry = mesh.geometry;

  return [
    mesh.material.uuid,
    structureOf(mesh),
    mesh.userData.noWalk ? 1 : 0,
    mesh.userData.passable ? 1 : 0,
    // Merging needs matching attributes and indexing.
    geometry.index ? 1 : 0,
    Object.keys(geometry.attributes).sort().join(","),
    cellX,
    cellZ,
    mesh.castShadow ? 1 : 0,
    mesh.receiveShadow ? 1 : 0,
    mesh.renderOrder,
    mesh.layers.mask,
  ].join(":");
}

function removeFromScene(mesh, scene) {
  let parent = mesh.parent;

  parent?.remove(mesh);

  while (parent && parent !== scene && parent.children.length === 0) {
    const emptyParent = parent;
    parent = emptyParent.parent;
    parent?.remove(emptyParent);
  }
}

// One geometry of all the given ones, each moved by its matrix. Written
// straight into the merged arrays, as copying thousands of geometries first
// is slow. Null if their attributes do not match.
export function mergeInPlace(geometries, matrices) {
  const merged = new THREE.BufferGeometry();
  const first = geometries[0];
  const normalMatrix = new THREE.Matrix3();

  for (const [name, { array, itemSize, normalized }] of Object.entries(
    first.attributes,
  )) {
    const parts = geometries.map((geometry) => geometry.attributes[name]);

    if (
      parts.some(
        (part) =>
          part.array.constructor !== array.constructor ||
          part.itemSize !== itemSize ||
          part.normalized !== normalized,
      )
    ) {
      return null;
    }

    const length = parts.reduce((sum, part) => sum + part.array.length, 0);
    const target = new array.constructor(length);
    let offset = 0;

    parts.forEach((part, i) => {
      const end = offset + part.array.length;

      target.set(part.array, offset);

      const placed = new THREE.BufferAttribute(
        target.subarray(offset, end),
        itemSize,
        normalized,
      );
      const matrix = matrices[i];

      if (name === "position") placed.applyMatrix4(matrix);
      if (name === "normal") {
        placed.applyNormalMatrix(normalMatrix.getNormalMatrix(matrix));
      }

      offset = end;
    });

    merged.setAttribute(
      name,
      new THREE.BufferAttribute(target, itemSize, normalized),
    );
  }

  if (first.index) {
    const length = geometries.reduce((sum, { index }) => sum + index.count, 0);
    const vertices = merged.attributes.position.count;
    const target = new (vertices > 65535 ? Uint32Array : Uint16Array)(length);
    let offset = 0;
    let firstVertex = 0;

    for (const { index, attributes } of geometries) {
      for (let i = 0; i < index.count; i++) {
        target[offset++] = index.array[i] + firstVertex;
      }

      firstVertex += attributes.position.count;
    }

    merged.setIndex(new THREE.BufferAttribute(target, 1));
  }

  return merged;
}

export function mergeStaticMeshes(scene) {
  scene.updateMatrixWorld(true);

  // The merged meshes are added to `scene`, which may itself be placed
  // inside a larger model.
  const toRoot = scene.matrixWorld.clone().invert();

  const batches = new Map();
  const center = new THREE.Vector3();

  // Like traverseVisible, but skipBatching on any object excludes its whole subtree.
  const visit = (object) => {
    if (!object.visible || object.userData.skipBatching) return;
    collect(object);
    for (const child of object.children) visit(child);
  };

  const collect = (object) => {
    if (
      object.isInstancedMesh ||
      !object.isMesh ||
      !object.material ||
      Array.isArray(object.material) ||
      object.isSkinnedMesh ||
      object.morphTargetInfluences
    ) {
      return;
    }

    const geometry = object.geometry;
    geometry.computeBoundingBox();
    geometry.boundingBox.getCenter(center).applyMatrix4(object.matrixWorld);

    const key = getBatchKey(object, center);
    const batch = batches.get(key);

    if (batch) {
      batch.push(object);
    } else {
      batches.set(key, [object]);
    }
  };

  visit(scene);

  const geometriesToDispose = new Set();

  for (const meshes of batches.values()) {
    if (meshes.length < 2) continue;

    const mergedGeometry = mergeInPlace(
      meshes.map((mesh) => mesh.geometry),
      meshes.map((mesh) =>
        new THREE.Matrix4().multiplyMatrices(toRoot, mesh.matrixWorld),
      ),
    );

    if (!mergedGeometry) {
      console.warn("mergeStaticMeshes: skipping incompatible batch");
      continue;
    }

    mergedGeometry.computeBoundingSphere();

    const source = meshes[0];
    const mergedMesh = new THREE.Mesh(mergedGeometry, source.material);
    mergedMesh.castShadow = source.castShadow;
    mergedMesh.receiveShadow = source.receiveShadow;
    mergedMesh.renderOrder = source.renderOrder;
    mergedMesh.layers.mask = source.layers.mask;
    mergedMesh.userData.structureId = structureOf(source) || undefined;
    if (source.userData.noWalk) mergedMesh.userData.noWalk = true;
    if (source.userData.passable) mergedMesh.userData.passable = true;

    for (const mesh of meshes) {
      geometriesToDispose.add(mesh.geometry);
      removeFromScene(mesh, scene);
    }

    scene.add(mergedMesh);
  }

  const retainedGeometries = new Set();

  scene.traverse((object) => {
    if (object.isMesh) retainedGeometries.add(object.geometry);
  });

  geometriesToDispose.forEach((geometry) => {
    if (!retainedGeometries.has(geometry) && !geometry.userData.shared) {
      geometry.dispose();
    }
  });
}
