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
import { aronPoles } from "../mishkan/dimensions.js";
import { firstAronOpinions } from "./aron.js";
import { HOUSE as H, PAROCHET as P } from "./dimensions.js";

// How far the poles' heads, at `poles`, push the cloth out at (z, y).
function pushed(poles, z, y) {
  return [-1, 1].reduce((sum, side) => {
    const r = Math.hypot(z - side * poles.z, y - poles.y);

    return sum + P.bulge * Math.exp(-((r / P.bulgeRadius) ** 2));
  }, 0);
}

// Yoma 54a on 8:8: the poles' heads "were seen" and "were not seen": they
// pressed and stood out in the parochet, like a woman's two breasts.
function pushOut(face, facing, poles) {
  const point = new THREE.Vector3();

  face.traverse((mesh) => {
    if (!mesh.isMesh) return;

    mesh.updateMatrix();

    const position = mesh.geometry.attributes.position;

    for (let i = 0; i < position.count; i++) {
      point.fromBufferAttribute(position, i).applyMatrix4(mesh.matrix);
      position.setZ(
        i,
        facing * pushed(poles, point.x, point.y + P.height / 2),
      );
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

  const sides = [
    [1, lion(), 3],
    [-1, eagle(), 5],
  ].map(([facing, figure, seed]) => [
    facing,
    cloth(fieldTexture(figure, seed, ...tile), weave),
  ]);

  // The poles press in where the Aron of each opinion holds them (see
  // aron.js). The Aron stands 0.05 above the floor (keilim.js).
  firstAronOpinions(parochet, (group, opinion) => {
    const poles = aronPoles(opinion);

    poles.y += 0.05;

    for (const [facing, field] of sides) {
      const face = createFace(field, border, P.width, P.height, 10);

      pushOut(face, facing, poles);
      face.position.set(
        P.x + (facing * P.thickness) / 2,
        P.height / 2 + 0.06,
        0,
      );
      face.rotation.y = (facing * Math.PI) / 2;
      group.add(face);
    }
  });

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
