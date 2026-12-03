import * as THREE from "three";
import { part } from "../../layout/placement.js";
import { add } from "../mishkan/shapes.js";
import { HOUSE as H, PILLAR as P } from "./dimensions.js";

const lathe = (profile) =>
  new THREE.LatheGeometry(
    profile.map(([r, y]) => new THREE.Vector2(r, y)),
    48,
  );

// The capital's outline, from its foot. Rashi 7:18: a bowl, and another turned
// over it, widest where they meet (the "belly"), four amot together; and a
// small capital of an amah above. Reconstruction: the curves.
const CAPITAL = [
  [P.radius, 0],
  [2.15, 0.5],
  [2.5, 1.4],
  [2.65, 2],
  [2.5, 2.6],
  [2.3, 3.4],
  [2.05, 4],
  [2.1, 4.3],
  [2.45, 4.9],
  [2.5, P.capital],
  [0, P.capital],
];

// The outline's radius at a height.
function radiusAt(y) {
  const i = Math.max(
    1,
    CAPITAL.findIndex(([, top]) => top >= y),
  );
  const [r0, y0] = CAPITAL[i - 1];
  const [r1, y1] = CAPITAL[i];

  return r0 + ((r1 - r0) * (y - y0)) / (y1 - y0);
}

// 7:17-18; Rashi: seven palm branches around the upper bowl, as a net, and two
// rows of a hundred pomegranates strung on chains.
function createNet(parent, copper) {
  for (let i = 0; i < 7; i++) {
    for (const turn of [-1, 1]) {
      const points = Array.from({ length: 9 }, (_, j) => {
        const y = 2.1 + (j / 8) * 1.8;
        const angle = (i / 7) * Math.PI * 2 + turn * (j / 8) * 1.1;
        const r = radiusAt(y) + 0.04;

        return new THREE.Vector3(r * Math.cos(angle), y, r * Math.sin(angle));
      });

      add(
        parent,
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 16, 0.07, 6),
        copper,
        0,
        0,
        0,
      );
    }
  }

  const pomegranate = new THREE.SphereGeometry(0.09, 8, 6);

  for (const y of [1.85, 2.15]) {
    const r = radiusAt(y) + 0.06;

    for (let i = 0; i < 100; i++) {
      const angle = (i / 100) * Math.PI * 2;

      add(
        parent,
        pomegranate,
        copper,
        r * Math.cos(angle),
        y,
        r * Math.sin(angle),
      );
    }
  }
}

// 7:21; Metzudat David: Yachin in the south and Boaz in the north. Rashi, II
// Chronicles 3:17: in the Ulam, by the Heichal's doorway.
export function createPillars(house, materials) {
  const { copper } = materials;
  const x = (H.ulamEast + H.ulamWest) / 2;

  for (const [id, side] of [
    ["firstYachin", -1],
    ["firstBoaz", 1],
  ]) {
    const pillar = part(house, id);

    pillar.position.set(x, 0, side * P.z);
    add(
      pillar,
      lathe([
        [0, 0],
        [P.radius, 0],
        [P.radius, P.height],
      ]),
      copper,
      0,
      0,
      0,
    );

    const capital = new THREE.Group();

    capital.position.y = P.height;
    pillar.add(capital);
    add(capital, lathe(CAPITAL), copper, 0, 0, 0);
    createNet(capital, copper);
  }
}
