import { LAYOUT_DIMENSIONS as D } from "./dimensions.js";
import { ELEVATIONS as Y } from "./elevations.js";
import { TEMPLE_DIMENSIONS as T } from "./templeDimensions.js";

function calculatePositions() {
  const mountHalfWidth = D.templeMount.width / 2;
  const mountHalfDepth = D.templeMount.depth / 2;

  // Western boundary of the Azarah
  const westEdge = -mountHalfWidth + D.margins.west;

  // Northern boundary of the inner courtyards
  const northEdge = mountHalfDepth - D.margins.north;

  // Common north-south axis
  const centerZ = northEdge - D.azarah.depth / 2;

  // Azarah centre
  const azarahX = westEdge + D.azarah.width / 2;

  // The shared (Nikanor) wall stands outside the Azarah's 187 amot; the
  // Ezrat Nashim begins at its eastern face.
  const sharedWallEast = westEdge + D.azarah.width + T.wallThickness;
  const ezratNashimX = sharedWallEast + D.ezratNashim.width / 2;

  return {
    templeMount: {
      x: 0,
      y: Y.templeMount,
      z: 0,
    },

    azarah: {
      x: azarahX,
      y: Y.azarah,
      z: centerZ,
    },

    ezratNashim: {
      x: ezratNashimX,
      y: Y.ezratNashim,
      z: centerZ,
    },

    heichal: {
      x: westEdge + 11 + D.heichal.width / 2,
      y: Y.heichal,
      z: centerZ,
    },

    // Middot 5:1: 22 amot from the Ulam to the Mizbeach. Rambam: 60.5 amot
    // from the north wall of the Azarah to the Mizbeach, leaving 12.5
    // between the ramp and the south wall. Rambam 6:4: its base is at the
    // level of the Ezrat Kohanim.
    mizbeach: {
      x: westEdge + 11 + D.heichal.width + 22 + D.mizbeach.width / 2,
      y: Y.ezratKohanim,
      z: centerZ + D.azarah.depth / 2 - 60.5 - D.mizbeach.depth / 2,
    },

    // Middot 3:6: between the Ulam and the Mizbeach, drawn toward the
    // south. Rashi, Zevachim 59a: not opposite the Mizbeach at all.
    // Reconstruction: midway along the 22 amot, its 2-amah radius plus one
    // amah of clearance south of the Mizbeach's south edge.
    kiyor: {
      x: westEdge + 11 + D.heichal.width + 11,
      y: Y.ezratKohanim,
      z: centerZ + D.azarah.depth / 2 - 60.5 - D.mizbeach.depth - 3,
    },

    nikanor: {
      x: sharedWallEast,
      y: Y.ezratYisrael,
      z: centerZ,
    },
  };
}

export const POSITIONS = calculatePositions();
