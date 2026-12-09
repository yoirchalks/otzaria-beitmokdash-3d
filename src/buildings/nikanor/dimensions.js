import { ELEVATIONS } from "../../layout/elevations.js";
import { TEMPLE_DIMENSIONS } from "../../layout/templeDimensions.js";
import { AZARAH } from "../azarah/dimensions.js";

const {
  wallThickness,
  wallHeight: ezratNashimWallHeight,
  leviteStepCount,
  leviteStepHeight,
  leviteStepDepth,
} = TEMPLE_DIMENSIONS;

// Local frame: origin on the Ezrat Nashim face of the shared wall, at
// the centre of the gate, on the threshold (Ezrat Yisrael floor level).
// +X points east into the Ezrat Nashim, -X west into the Azarah.
export const NIKANOR = {
  wallThickness,
  wallHeight: AZARAH.wallHeight,

  // Length of the shared wall between the north and south walls.
  wallLength: AZARAH.depth,

  // Height of the Ezrat Yisrael above the Ezrat Nashim floor.
  drop: ELEVATIONS.ezratYisrael - ELEVATIONS.ezratNashim,

  // Top of the Ezrat Nashim walls that meet the shared wall's ends.
  ezratNashimWallTop:
    ELEVATIONS.ezratNashim + ezratNashimWallHeight - ELEVATIONS.ezratYisrael,

  // Middot 2:3.
  gateWidth: AZARAH.gateWidth,
  gateHeight: AZARAH.gateHeight,

  // Middot 2:6 (also Shekalim 6:3): two wickets, one on each side.
  // Modelled as separate openings, somewhat away from the gate (Tosafot
  // Yom Tov there). Size and position are reconstruction assumptions.
  wicketWidth: 4,
  wicketHeight: 8,
  wicketOffset: 11,

  // Middot 2:5: fifteen steps, "like half a round threshing floor".
  // Half an amah high and deep (Middot 2:3; Rambam, Beit HaBechirah 6:2).
  stepCount: leviteStepCount,
  stepHeight: leviteStepHeight,
  stepDepth: leviteStepDepth,

  // Reconstruction: radius of the top landing, wide enough to reach both
  // wickets. Not given in the sources; the bottom radius follows (21).
  landingRadius: 14,
};

// Middot 2:6: the Levites' chambers under the Ezrat Yisrael. The doors are
// between the foot of the steps (radius 21.5) and the corner chambers of the
// Ezrat Nashim (from 27.5). Sizes are reconstruction.
export const LEVITE_ROOM = {
  z: 24.5,
  doorWidth: 3,
  doorHeight: 5,
  depth: 6,
  length: 9,
  height: 6,
};
