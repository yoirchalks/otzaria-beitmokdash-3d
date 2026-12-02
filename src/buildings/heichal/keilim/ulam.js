import * as THREE from "three";
import { part } from "../../../layout/placement.js";
import { HEICHAL as H } from "../dimensions.js";

// Inside the Ulam, in the Heichal frame. The Heichal's east face (and the
// doorway) is at H.ulamWest.
const FACE = H.ulamWest;

function box(parent, w, h, d, x, y, z, material) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);

  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);

  return m;
}

// Menachot 11:7; Shekalim 6:4: two tables in the Ulam, inside, at the
// entrance to the house: one of marble, on which the lechem hapanim was
// laid going in, and one of gold, on which it was laid coming out. Size and
// exact place are reconstruction.
function createTables(scene, materials) {
  const marble = new THREE.MeshStandardMaterial({
    color: 0xece8e0,
    roughness: 0.35,
  });
  const tables = [
    {
      id: "ulamMarbleTable",
      material: marble,
      z: -(H.heichalDoorWidth / 2 + 3),
    },
    {
      id: "ulamGoldTable",
      material: materials.gold,
      z: H.heichalDoorWidth / 2 + 3,
    },
  ];
  const length = 2;
  const width = 1;
  const height = 1.5;
  const leg = 1 / 12;

  for (const { id, material, z } of tables) {
    const group = part(scene, id);

    group.position.set(FACE + 2, 0, z);
    box(group, width, 1 / 12, length, 0, height - 1 / 24, 0, material);

    for (const dx of [-1, 1]) {
      for (const dz of [-1, 1]) {
        box(
          group,
          leg,
          height,
          leg,
          dx * (width / 2 - leg),
          height / 2,
          dz * (length / 2 - leg),
          material,
        );
      }
    }
  }
}

// Middot 3:8: a golden vine stood over the Heichal doorway, trained on
// poles; whoever gave a leaf, a grape or a cluster hung it there.
// Its form and size are reconstruction.
function createVine(scene, materials) {
  const group = part(scene, "gefen");
  const gold = materials.gold;
  const baseY = H.heichalDoorHeight + 1.5;
  const span = 20;
  const x = FACE + 0.6;

  // Poles (kelonsot) along the wall.
  for (const y of [baseY, baseY + 3]) {
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.12, span, 10),
      gold,
    );

    pole.rotation.x = Math.PI / 2;
    pole.position.set(x, y, 0);
    group.add(pole);
  }

  // A winding stem between them.
  const points = Array.from({ length: 21 }, (_, i) => {
    const t = i / 20;

    return new THREE.Vector3(
      x + 0.2,
      baseY + 1.5 + Math.sin(t * Math.PI * 6) * 1.2,
      (t - 0.5) * span,
    );
  });
  const stem = new THREE.TubeGeometry(
    new THREE.CatmullRomCurve3(points),
    120,
    0.1,
    8,
  );

  group.add(new THREE.Mesh(stem, gold));

  // Leaves and clusters.
  const leaf = new THREE.CircleGeometry(0.45, 5);
  const grape = new THREE.SphereGeometry(0.11, 8, 6);

  for (let i = 0; i < 18; i++) {
    const t = (i + 0.5) / 18;
    const z = (t - 0.5) * span;
    const y = baseY + 1.5 + Math.sin(t * Math.PI * 6) * 1.2;
    const side = i % 2 ? 1 : -1;

    const l = new THREE.Mesh(leaf, gold);
    l.rotation.y = Math.PI / 2;
    l.position.set(x + 0.35, y + side * 0.5, z);
    group.add(l);

    if (i % 3 === 0) {
      for (let g = 0; g < 9; g++) {
        const row = Math.floor(Math.sqrt(g * 2));
        const grapeMesh = new THREE.Mesh(grape, gold);

        grapeMesh.position.set(
          x + 0.4,
          y - 0.4 - row * 0.18,
          z + ((g % 3) - 1) * 0.18,
        );
        group.add(grapeMesh);
      }
    }
  }
}

// Middot 3:8: golden chains fixed in the Ulam's ceiling, by which young
// kohanim climbed to see the crowns in the windows. Number and placement
// are reconstruction.
function createChains(scene, materials) {
  const group = part(scene, "ulamChains");
  const top = H.wallHeight - H.ulamRoofThickness;
  const bottom = 4;
  const link = new THREE.TorusGeometry(0.14, 0.035, 4, 8);
  const step = 0.3;
  const x = H.ulamWest + H.ulamDepth / 2;

  for (const z of [-30, -18, 18, 30]) {
    for (let y = top, i = 0; y > bottom; y -= step, i++) {
      const m = new THREE.Mesh(link, materials.gold);

      m.position.set(x, y, z);
      m.rotation.y = i % 2 ? Math.PI / 2 : 0;
      group.add(m);
    }
  }
}

export function createUlamKeilim(scene, materials) {
  createTables(scene, materials);
  createVine(scene, materials);
  createChains(scene, materials);
}
