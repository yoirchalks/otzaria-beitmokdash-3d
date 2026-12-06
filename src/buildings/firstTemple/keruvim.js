import * as THREE from "three";
import { part } from "../../layout/placement.js";
import { add } from "../mishkan/shapes.js";
import { opinions } from "../../opinions.js";
import { ARON, KERUV as K } from "./dimensions.js";

// Half a keruv's wings, from its middle to the tip five amot away, with
// feathers along the lower edge. `inset` draws it smaller, for a second layer.
function wing(side, inset) {
  const shape = new THREE.Shape();
  const x = (v) => side * v * (1 - inset * 0.06);
  const y = (v) => v + inset * 0.45;

  shape.moveTo(0, 6.4);
  shape.quadraticCurveTo(x(0.9), K.height, x(2.3), K.height - 0.1);
  shape.quadraticCurveTo(x(3.9), K.height - 0.2, x(K.wing), 8.3);

  let from = [K.wing, 8.3];

  for (const to of [
    [4.4, 6.7],
    [3.7, 5.7],
    [2.9, 5],
    [2.1, 4.7],
    [1.3, 4.9],
    [0.5, 5.5],
  ]) {
    // Each feather bows downward.
    shape.quadraticCurveTo(
      x((from[0] + to[0]) / 2 + 0.15),
      y(Math.min(from[1], to[1]) - 0.35),
      x(to[0]),
      y(to[1]),
    );
    from = to;
  }

  shape.closePath();

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.12,
    bevelEnabled: false,
  });

  // The wings spread north and south.
  geometry.rotateY(-Math.PI / 2);

  return geometry;
}

// 6:23-28: olive wood overlaid with gold. II Chronicles 3:13: standing on
// their feet, facing the House. Reconstruction: a plain form without features.
function createKeruv(parent, gold, z, turn) {
  const keruv = new THREE.Group();

  keruv.position.set(ARON.x, 0.05, z);
  keruv.rotation.y = turn;
  parent.add(keruv);

  const robe = [
    [0, 0],
    [1.45, 0],
    [1.3, 0.8],
    [0.85, 4.6],
    [1.05, 6.6],
    [0.8, 7.4],
    [0.35, 7.8],
    [0, 7.9],
  ].map(([r, y]) => new THREE.Vector2(r, y));

  add(keruv, new THREE.LatheGeometry(robe, 32), gold, 0, 0, 0);
  add(keruv, new THREE.SphereGeometry(0.8, 28, 20), gold, 0, 8.5, 0);

  for (const side of [-1, 1]) {
    add(keruv, wing(side, 0), gold, -0.35, 0, 0);
    add(keruv, wing(side, 1), gold, -0.23, 0, 0);
  }
}

// 6:27: wing touching wing in the middle, and the walls at either side. Rashi
// 6:23: one north of the Aron and one south of it.
// Bava Batra 99a: one says their faces were toward one another, the other
// toward the House. The first: so when Israel did the will of the Omnipresent;
// the second: askew, as Onkelos said, "like a student taking leave of his
// master". Reconstruction: how far askew; turned to one another, the wings
// turn with them.
const TURNS = { house: 0, askew: 0.35, eachOther: Math.PI / 2 };

export function createKeruvim(house, materials) {
  const keruvim = part(house, "firstKeruvim");

  opinions(keruvim, "keruvimFaces", (group, option) => {
    for (const z of [-K.wing, K.wing]) {
      // Toward the middle: the northern one turns south, and the other north.
      createKeruv(group, materials.gold, z, Math.sign(z) * TURNS[option]);
    }
  });
}
