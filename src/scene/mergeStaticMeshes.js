import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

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
    // mergeGeometries needs matching attributes and indexing.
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
      console.warn("mergeStaticMeshes: skipping incompatible batch");
      continue;
    }

    mergedGeometry.computeBoundingBox();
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
