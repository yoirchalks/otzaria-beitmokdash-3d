import { createBlock } from "../../../buildingBlocks.js";
import { STOA } from "./dimensions.js";

export function createStoaClerestory(scene, materials) {
  const material = materials.carvedStone;

  const spacing = STOA.length / STOA.columnsPerRow;

  const baseY = STOA.columnHeight + 4.935;

  const thickness = 2;

  const windowBottom = STOA.sideCeilingHeight + 4;
  const windowTop = STOA.centralCeilingHeight - 6;

  for (const z of STOA.rowPositions.slice(1, 3)) {
    // Supporting piers extending to the side roof
    for (let i = 0; i < STOA.columnsPerRow; i++) {
      const x = -STOA.length / 2 + spacing * (i + 0.5);

      const height = STOA.sideCeilingHeight - baseY;

      createBlock(
        scene,
        3.6,
        height,
        thickness,
        x,
        baseY + height / 2,
        z,
        material,
      );
    }

    // Continuous lower window band
    const lowerHeight = windowBottom - STOA.sideCeilingHeight;

    createBlock(
      scene,
      STOA.length,
      lowerHeight,
      thickness,
      0,
      STOA.sideCeilingHeight + lowerHeight / 2,
      z,
      material,
    );

    // Vertical stone piers between windows
    const windowHeight = windowTop - windowBottom;

    for (let i = 0; i <= STOA.columnsPerRow; i++) {
      const x = -STOA.length / 2 + i * spacing;

      createBlock(
        scene,
        3,
        windowHeight,
        thickness,
        x,
        windowBottom + windowHeight / 2,
        z,
        material,
      );
    }

    // Continuous upper wall
    const upperHeight = STOA.centralCeilingHeight - windowTop;

    createBlock(
      scene,
      STOA.length,
      upperHeight,
      thickness,
      0,
      windowTop + upperHeight / 2,
      z,
      material,
    );
  }
}
