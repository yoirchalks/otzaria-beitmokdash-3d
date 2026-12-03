import { createBlock } from "../buildingBlocks.js";

// A slab whose top climbs from (x0, y0) to (x1, y1), between z0 and z1.
export function createSlope(
  parent,
  { x0, y0, x1, y1, z0, z1, thickness },
  material,
) {
  const slope = (y1 - y0) / (x1 - x0);
  const mesh = createBlock(
    parent,
    Math.abs(x1 - x0),
    thickness,
    z1 - z0,
    (x0 + x1) / 2,
    (y0 + y1) / 2 - thickness / 2,
    (z0 + z1) / 2,
    material,
  );
  const position = mesh.geometry.attributes.position;

  for (let i = 0; i < position.count; i++) {
    position.setY(i, position.getY(i) + slope * position.getX(i));
  }

  mesh.geometry.computeVertexNormals();

  return mesh;
}
