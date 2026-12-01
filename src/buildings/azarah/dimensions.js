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

  // Middot 2:6: the Ezrat Yisrael and Ezrat Kohanim are each 11 amot
  // deep (east-west) across the full 135-amah width.
  ezratYisraelDepth: 11,
  ezratKohanimDepth: 11,

  // Middot 2:6 (R. Eliezer ben Yaakov), Rambam, Beit HaBechirah 6:2:
  // a one-amah step, with the dukhan on it in three steps of half an
  // amah, so the Ezrat Kohanim is 2.5 amot above the Ezrat Yisrael.
  // Rambam 6:4: the Ezrat Kohanim, the Mizbeach and the area up to the
  // Ulam are all on that level.
  kohanimRise: ELEVATIONS.ezratKohanim - ELEVATIONS.ezratYisrael,
  firstStepRise: 1,
  dukhanSteps: 3,
  dukhanStepRise: 0.5,

  // Rambam 6:2: half-amah treads for the dukhan steps.
  dukhanStepTread: 0.5,

  // Reconstruction: the sources give no depth for the one-amah step.
  firstStepTread: 0.5,

  // Bartenura: the one-amah step ran the full width of the Azarah.
  // The dukhan's own width is not given; full width is our reading.
  dukhanWidth: depth,

  // Where the steps sit relative to the boundary between the courts:
  //   "ezratYisrael": they end at the boundary, inside the Ezrat
  //                   Yisrael (Bartenura: the step was in the Ezrat
  //                   Yisrael).
  //   "ezratKohanim": they start at the boundary, inside the Ezrat
  //                   Kohanim.
  stepsPlacement: "ezratYisrael",

  // Middot 2:6: ראשי פספסין divided the two courts. Shown, following
  // Bartenura and Tiferet Yisrael, as beam ends projecting from the north
  // and south walls at the boundary. Optional: R. Eliezer ben Yaakov's
  // raised level may itself have been the boundary.
  showPispasin: true,

  // Tosafot Yom Tov: about a handbreadth (1/6 amah). Drawn larger here
  // so they can be seen; count, spacing and projection are
  // reconstruction.
  pispasinSize: 0.75,
  pispasinProjection: 2,
  pispasinCount: 5,
  pispasinSpacing: 3,
};

// Local X coordinates (from the Azarah centre).
AZARAH.west = -width / 2;

// The eastern edge of the Azarah floor stops at the inner face of the
// Ezrat Nashim's western wall, which is shared with the Azarah.
AZARAH.east = width / 2 - wallThickness;

// Western edge of the Ezrat Yisrael, where the steps up to the Ezrat
// Kohanim begin.
AZARAH.ezratYisraelWest = AZARAH.east - AZARAH.ezratYisraelDepth;

// Floor height of a point `fromEast` amot west of the eastern edge.
AZARAH.floorLevelAt = (fromEast) =>
  fromEast > AZARAH.ezratYisraelDepth ? AZARAH.kohanimRise : 0;

// Gate centres measured from the eastern edge, west to east (Middot 1:4;
// Rambam, Beit HaBechirah 5:2: three on each side, towards the west).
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
