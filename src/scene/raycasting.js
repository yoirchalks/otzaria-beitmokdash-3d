import * as THREE from "three";
import { acceleratedRaycast, MeshBVH } from "three-mesh-bvh";

// Clicks and walking cast rays at the whole model, and its merged meshes are
// large. Each is given a search tree the first time a ray comes near it, so
// that opening a model does not wait for trees that are never used.
const MIN_TRIANGLES = 200;

const sphere = new THREE.Sphere();
const nearest = new THREE.Vector3();

function reaches({ ray, far }, mesh) {
  const { geometry } = mesh;

  if (!geometry.boundingSphere) geometry.computeBoundingSphere();
  sphere.copy(geometry.boundingSphere).applyMatrix4(mesh.matrixWorld);

  if (sphere.containsPoint(ray.origin)) return true;

  return (
    ray.intersectSphere(sphere, nearest) !== null &&
    ray.origin.distanceTo(nearest) <= far
  );
}

const raycastAll = THREE.Mesh.prototype.raycast;

THREE.Mesh.prototype.raycast = function (raycaster, intersects) {
  const { geometry } = this;
  const { index, attributes } = geometry;
  const count = (index ?? attributes.position)?.count ?? 0;

  if (count < MIN_TRIANGLES * 3) {
    raycastAll.call(this, raycaster, intersects);
    return;
  }

  if (!reaches(raycaster, this)) return;

  // Indirect: the order in which the triangles are drawn stays as it is.
  geometry.boundsTree ??= new MeshBVH(geometry, { indirect: true });
  acceleratedRaycast.call(this, raycaster, intersects);
};

// A raycaster that finds only the nearest hit on each mesh.
export function createRaycaster() {
  const raycaster = new THREE.Raycaster();

  raycaster.firstHitOnly = true;

  return raycaster;
}
