import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

const BATCH_SIZE = 100;

function getBatchKey(mesh, center) {
  const cellX = Math.floor(center.x / BATCH_SIZE);
  const cellZ = Math.floor(center.z / BATCH_SIZE);

  return [
    mesh.material.uuid,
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

export function mergeStaticMeshes(scene) {
  scene.updateMatrixWorld(true);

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

    const geometries = meshes.map((mesh) => {
      const geometry = mesh.geometry.clone();
      geometry.applyMatrix4(mesh.matrixWorld);
      geometry.clearGroups();
      geometriesToDispose.add(mesh.geometry);
      return geometry;
    });

    const mergedGeometry = mergeGeometries(geometries);
    geometries.forEach((geometry) => geometry.dispose());

    if (!mergedGeometry) {
      throw new Error(
        "Unable to merge static meshes with incompatible geometry.",
      );
    }

    mergedGeometry.computeBoundingBox();
    mergedGeometry.computeBoundingSphere();

    const source = meshes[0];
    const mergedMesh = new THREE.Mesh(mergedGeometry, source.material);
    mergedMesh.castShadow = source.castShadow;
    mergedMesh.receiveShadow = source.receiveShadow;
    mergedMesh.renderOrder = source.renderOrder;
    mergedMesh.layers.mask = source.layers.mask;

    for (const mesh of meshes) {
      removeFromScene(mesh, scene);
    }

    scene.add(mergedMesh);
  }

  const retainedGeometries = new Set();

  scene.traverse((object) => {
    if (object.isMesh) retainedGeometries.add(object.geometry);
  });

  geometriesToDispose.forEach((geometry) => {
    if (!retainedGeometries.has(geometry)) geometry.dispose();
  });
}
