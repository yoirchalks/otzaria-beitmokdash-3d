import { createColumn } from "../../../architecture/column.js";

import { createCorinthianCapital } from "../../../architecture/corinthianCapital.js";

import { STOA } from "./dimensions.js";

export function createStoaColumns(scene, materials) {
  const material = materials.carvedStone;

  const spacing = STOA.length / STOA.columnsPerRow;

  const capitalHeight = STOA.columnRadius * 1.64;

  for (const z of STOA.rowPositions) {
    for (let i = 0; i < STOA.columnsPerRow; i++) {
      const x = -STOA.length / 2 + spacing * (i + 0.5);

      createColumn(scene, material, {
        x,
        y: 0,
        z,
        height: STOA.columnHeight - capitalHeight,
        radius: STOA.columnRadius,
        segments: 24,
      });

      createCorinthianCapital(scene, material, {
        x,
        y: STOA.columnHeight - capitalHeight,
        z,
        radius: STOA.columnRadius,
      });
    }
  }
}
