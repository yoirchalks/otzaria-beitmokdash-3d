import * as THREE from "three";
import { createBlock } from "../../buildingBlocks.js";
import { part } from "../../layout/placement.js";
import { TEMPLE_DIMENSIONS } from "../../constants.js";

// Shekalim 6:1, 6:5: thirteen chests shaped like shofars (narrow above,
// wide below) stood in the Mikdash for money given for the offerings.
// Placed here along the north wall of the Ezrat Nashim, between the
// corner chambers; their place and size are reconstruction.
const LABELS = [
  "תקלין חדתין",
  "תקלין עתיקין",
  "קינין",
  "גוזלי עולה",
  "עצים",
  "לבונה",
  "זהב לכפורת",
  ...Array(6).fill("נדבה"),
];
const COUNT = LABELS.length;
const SPACING = 3.6;

// Shekalim 6:5: what each was for was written on it. The models are shown
// mirrored (see eras/index.js), so the writing is mirrored here.
function labelMaterial(text) {
  const canvas = document.createElement("canvas");

  canvas.width = 256;
  canvas.height = 96;

  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#e9dcc0";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#2b2420";
  ctx.font = "bold 44px serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.translate(canvas.width, 0);
  ctx.scale(-1, 1);
  ctx.fillText(text, canvas.width / 2, canvas.height / 2, 236);

  const map = new THREE.CanvasTexture(canvas);

  map.colorSpace = THREE.SRGBColorSpace;

  return new THREE.MeshStandardMaterial({ map, roughness: 0.9 });
}

export function createShofarot(scene, materials) {
  const group = part(scene, "shofarot");
  const z = TEMPLE_DIMENSIONS.courtyardSize / 2 - 2;
  const horn = new THREE.CylinderGeometry(0.12, 0.5, 1.4, 16, 1, true);
  const copper = materials.copper.clone();

  copper.side = THREE.DoubleSide;

  const plate = new THREE.PlaneGeometry(1.2, 0.45);
  const labels = new Map(
    [...new Set(LABELS)].map((text) => [text, labelMaterial(text)]),
  );

  for (let i = 0; i < COUNT; i++) {
    const x = (i - (COUNT - 1) / 2) * SPACING;

    createBlock(group, 1.2, 0.6, 1.2, x, 0.3, z, materials.wood);

    const shofar = new THREE.Mesh(horn, copper);

    shofar.position.set(x, 0.6 + 0.7, z);
    shofar.castShadow = true;
    shofar.receiveShadow = true;
    group.add(shofar);

    // Facing south, into the court.
    const label = new THREE.Mesh(plate, labels.get(LABELS[i]));

    label.rotation.y = Math.PI;
    label.position.set(x, 0.3, z - 0.61);
    group.add(label);
  }
}
