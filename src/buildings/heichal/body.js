import * as THREE from "three";
import { createBlock } from "../../buildingBlocks.js";
import { HEICHAL as H } from "./dimensions.js";

// The Heichal and Kodesh HaKodashim with their surrounding chambers,
// shown as a solid mass for now. Its east wall has the open Heichal
// doorway, facing into the Ulam.
export function createHeichalBody(scene, materials) {
  const h = H.wallHeight;
  const halfDoor = H.heichalDoorWidth / 2;
  const doorHeight = H.heichalDoorHeight;
  const wall = H.heichalWallThickness;
  const doorWest = H.ulamWest - wall;

  // Mass west of the east wall.
  createBlock(
    scene,
    doorWest - H.west,
    h,
    H.bodyWidth,
    (H.west + doorWest) / 2,
    h / 2,
    0,
    materials.stone,
  );

  // East wall, on either side of the doorway and above it.
  const side = H.bodyWidth / 2 - halfDoor;
  const wallX = H.ulamWest - wall / 2;

  for (const direction of [-1, 1]) {
    createBlock(
      scene,
      wall,
      h,
      side,
      wallX,
      h / 2,
      direction * (halfDoor + side / 2),
      materials.stone,
    );
  }

  createBlock(
    scene,
    wall,
    h - doorHeight,
    H.heichalDoorWidth,
    wallX,
    doorHeight + (h - doorHeight) / 2,
    0,
    materials.stone,
  );

  // Dark plane at the back of the doorway standing for the interior,
  // which is not built yet.
  const interior = new THREE.Mesh(
    new THREE.PlaneGeometry(H.heichalDoorWidth, doorHeight),
    new THREE.MeshBasicMaterial({ color: 0x0d0a07 }),
  );

  interior.rotation.y = Math.PI / 2;
  interior.position.set(doorWest + 0.01, doorHeight / 2, 0);
  scene.add(interior);

  // Outer leaves, open into the doorway against its jambs (Middot 4:1).
  // The inner leaves open into the house and are hidden by the massing.
  const leaf = halfDoor;
  const thickness = 0.3;

  for (const direction of [-1, 1]) {
    createBlock(
      scene,
      leaf,
      doorHeight,
      thickness,
      H.ulamWest - leaf / 2,
      doorHeight / 2,
      direction * (halfDoor - thickness / 2),
      materials.gold,
    );
  }
}
