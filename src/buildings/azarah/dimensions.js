import { LAYOUT_DIMENSIONS } from "../../layout/dimensions.js";
import { ELEVATIONS } from "../../layout/elevations.js";
import { TEMPLE_DIMENSIONS } from "../../constants.js";

const { width, depth } = LAYOUT_DIMENSIONS.azarah;
const { wallThickness } = TEMPLE_DIMENSIONS;

export const AZARAH = {
  // Interior, in amot (Middot 5:1): 187 east-west, 135 north-south.
  width,
  depth,

  wallThickness,

  // Provisional: Middot gives no height for the Azarah walls.
  wallHeight: 24,

  // Middot 2:3: every gate was 20 amot high and 10 wide.
  gateWidth: 10,
  gateHeight: 20,

  floorThickness: 1,
  foundationHeight: ELEVATIONS.azarah - ELEVATIONS.templeMount,
};

// Local X coordinates (from the Azarah centre).
AZARAH.west = -width / 2;

// The eastern edge of the Azarah floor stops at the inner face of the
// Ezrat Nashim's western wall, which is shared with the Azarah.
AZARAH.east = width / 2 - wallThickness;

// Gate centres measured from the eastern edge, west to east (Middot 1:4).
// Provisional spacing: Middot names the gates but gives no positions.
AZARAH.southGates = [
  { name: "שער הדלק", fromEast: 100 },
  { name: "שער הבכורות", fromEast: 65 },
  { name: "שער המים", fromEast: 30 },
];

AZARAH.northGates = [
  { name: "שער בית המוקד", fromEast: 100 },
  { name: "שער הקרבן", fromEast: 65 },
  { name: "שער הניצוץ", fromEast: 30 },
];
