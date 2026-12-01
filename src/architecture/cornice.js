import { createBlock } from "../buildingBlocks.js";

export function createCornice(
  scene,
  material,
  {
    x = 0,
    y = 0,
    z = 0,
    length = 10,
    thickness = 2,
    axis = "x",
    scale = 1,
  } = {},
) {
  const layers = [
    { height: 0.18, projection: 0.12 },
    { height: 0.22, projection: 0.24 },
    { height: 0.12, projection: 0.32 },
    { height: 0.25, projection: 0.48 },
    { height: 0.12, projection: 0.38 },
  ];

  const meshes = [];
  let currentY = y;

  for (const layer of layers) {
    const height = layer.height * scale;
    const projection = layer.projection * scale;

    const expandedThickness = thickness + projection * 2;

    const width = axis === "x" ? length : expandedThickness;

    const depth = axis === "x" ? expandedThickness : length;

    const mesh = createBlock(
      scene,
      width,
      height,
      depth,
      x,
      currentY + height / 2,
      z,
      material,
    );

    meshes.push(mesh);
    currentY += height;
  }

  return meshes;
}
