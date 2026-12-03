import { createBlock } from "../../buildingBlocks.js";

// Boxes are [x0, x1, y0, y1, z0, z1], as in architecture/masonry.js.
export function blockOf(parent, [x0, x1, y0, y1, z0, z1], material) {
  return createBlock(
    parent,
    x1 - x0,
    y1 - y0,
    z1 - z0,
    (x0 + x1) / 2,
    (y0 + y1) / 2,
    (z0 + z1) / 2,
    material,
  );
}

// The same box on the north (1) or the south (-1) side of the axis.
export const onSide = (side, [x0, x1, y0, y1, z0, z1]) =>
  side > 0 ? [x0, x1, y0, y1, z0, z1] : [x0, x1, y0, y1, -z1, -z0];

// Boxes given by the distance outward from a wall's inner face and the place
// along it, with the wall facing any of the four sides.
export function facing(side, wall) {
  const box = (o0, o1, y0, y1, a0, a1) => {
    const near = wall + o0;
    const far = wall + o1;

    if (side === "east") return [near, far, y0, y1, a0, a1];
    if (side === "west") return [-far, -near, y0, y1, a0, a1];
    if (side === "north") return [a0, a1, y0, y1, near, far];

    return [a0, a1, y0, y1, -far, -near];
  };

  const point = (o, a) => {
    const [x, , , , z] = box(o, o, 0, 0, a, a);

    return [x, z];
  };

  return { box, point };
}
