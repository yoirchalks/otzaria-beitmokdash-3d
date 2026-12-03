import * as THREE from "three";
import { createBlock } from "../buildingBlocks.js";
import { followDay, openness } from "../dailySchedule.js";

const angleOf = ([x, z]) => Math.atan2(-z, x);

// One leaf on its hinge at `x`, `z`, standing on `y`. `closed` and `inward`
// are directions [x, z]: along the leaf when shut, and the way it opens.
// `swing` is how far it turns.
export function createLeaf(
  parent,
  material,
  {
    x,
    y,
    z,
    length,
    height,
    thickness,
    closed,
    inward,
    swing = Math.PI / 2,
    hours,
  },
) {
  const hinge = new THREE.Group();
  const shut = angleOf(closed);
  const turn = Math.sign(Math.sin(angleOf(inward) - shut)) * swing;

  hinge.position.set(x, y, z);
  createBlock(
    hinge,
    length,
    height,
    thickness,
    length / 2,
    height / 2,
    0,
    material,
  );
  followDay(hinge, (time) => {
    hinge.rotation.y = shut + turn * openness(time, hours);
  });
  parent.add(hinge);
}

// Two leaves meeting in the middle of an opening centred on `x`, `z`.
// `inset` is how far the hinges stand in from its sides.
export function createDoubleDoors(
  parent,
  material,
  { x, z, width, thickness, inward, inset = thickness / 2, ...leaf },
) {
  const along = [-inward[1], inward[0]];

  for (const side of [-1, 1]) {
    const offset = side * (width / 2 - inset);

    createLeaf(parent, material, {
      ...leaf,
      x: x + along[0] * offset,
      z: z + along[1] * offset,
      length: width / 2 - inset,
      thickness,
      closed: [-side * along[0], -side * along[1]],
      inward,
    });
  }
}
