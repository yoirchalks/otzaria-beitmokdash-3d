import * as THREE from "three";
import { part } from "../../layout/placement.js";
import { eagle, lion } from "../heichal/parochetArt.js";
import {
  BORDER,
  borderTexture,
  cloth,
  createFace,
  fieldTexture,
  weaveMaps,
} from "../heichal/weaving.js";
import { add, passable, rod } from "../mishkan/shapes.js";
import { ARON, HOUSE as H, PAROCHET as P } from "./dimensions.js";

// How far the poles' heads push the cloth out at (z, y).
function pushed(z, y) {
  return [-1, 1].reduce((sum, side) => {
    const r = Math.hypot(z - side * ARON.poleZ, y - ARON.poleY);

    return sum + P.bulge * Math.exp(-((r / P.bulgeRadius) ** 2));
  }, 0);
}

// Yoma 54a on 8:8: the poles' heads "were seen" and "were not seen": they
// pressed and stood out in the parochet, like a woman's two breasts.
function pushOut(face, facing) {
  const point = new THREE.Vector3();

  face.traverse((mesh) => {
    if (!mesh.isMesh) return;

    mesh.updateMatrix();

    const position = mesh.geometry.attributes.position;

    for (let i = 0; i < position.count; i++) {
      point.fromBufferAttribute(position, i).applyMatrix4(mesh.matrix);
      position.setZ(i, facing * pushed(point.x, point.y + P.height / 2));
    }

    mesh.geometry.computeVertexNormals();
  });
}

// 6:21; Rashi: gold chains before the Devir. Reconstruction: how they hang.
function createChains(parent, gold) {
  const link = new THREE.TorusGeometry(0.17, 0.04, 6, 14);
  const count = 72;

  for (const top of [15.5, 17]) {
    for (let i = 0; i <= count; i++) {
      const t = (i / count) * 2 - 1;
      const mesh = add(
        parent,
        link,
        gold,
        H.heichalWest + 0.5,
        top - 1.6 * (1 - t * t),
        t * (H.half - 0.2),
      );

      mesh.rotation.y = i % 2 ? Math.PI / 2 : Math.PI / 4;
    }
  }
}

// II Chronicles 3:14: techelet, argaman, karmil and butz, with keruvim on it.
// Reconstruction: woven as the Second Temple's (see heichal/parochot.js).
export function createParochet(house, materials) {
  const parochet = part(house, "firstParochet");
  const weave = weaveMaps();
  const tile = [(P.width - 2 * BORDER) / 2, (P.height - 2 * BORDER) / 3];
  const border = cloth(borderTexture(), weave);

  for (const [facing, figure, seed] of [
    [1, lion(), 3],
    [-1, eagle(), 5],
  ]) {
    const field = cloth(fieldTexture(figure, seed, ...tile), weave);
    const face = createFace(field, border, P.width, P.height, 10);

    pushOut(face, facing);
    face.position.set(P.x + (facing * P.thickness) / 2, P.height / 2 + 0.06, 0);
    face.rotation.y = (facing * Math.PI) / 2;
    parochet.add(face);
  }

  passable(parochet);

  rod(
    parochet,
    [P.x, P.height + 0.1, -P.width / 2 - 0.4],
    [P.x, P.height + 0.1, P.width / 2 + 0.4],
    0.14,
    materials.gold,
  );
  createChains(part(house, "firstChains"), materials.gold);
}
