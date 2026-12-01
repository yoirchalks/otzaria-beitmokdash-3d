import { LAYOUT_DIMENSIONS as D } from "./dimensions.js";
import { ELEVATIONS as Y } from "./elevations.js";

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

  // Ezrat Nashim is immediately east of the Azarah
  const ezratNashimX = westEdge + D.azarah.width + D.ezratNashim.width / 2;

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

    nikanor: {
      x: westEdge + D.azarah.width,
      y: Y.ezratYisrael,
      z: centerZ,
    },
  };
}

export const POSITIONS = calculatePositions();
