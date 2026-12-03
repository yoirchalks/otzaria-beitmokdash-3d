import { MISHKAN } from "../mishkan/dimensions.js";
import { MIZBEACH, yesodLedges } from "../mizbeach/dimensions.js";

// The Temple Shlomo built: I Kings 6-8 and II Chronicles 3-6, as Rashi
// explains them. References are to I Kings unless stated. World frame: the
// origin is the middle of the inner court. X east, Z north, Y up; amot.

// Reconstruction: the heights of the courts. The House stands six amot above
// the inner one, as in Middot 3:6.
export const LEVELS = { outer: 3, inner: 6, house: 12 };

export const STEP = 0.5;

// Middot 5:1; Rambam, Beit HaBechirah 1:4: the Second Temple was built like
// Shlomo's, so the court's measures and the order within it are taken from it.
const east = 187 / 2;
const houseEast = east - 11 - 11 - 32 - 22;

export const COURTS = {
  inner: { east, west: -east, half: 135 / 2 },
  // 7:12. Reconstruction: its size.
  outer: { east: 190, west: -125, half: 105 },
  wall: 5,
  // 6:36, 7:12; Rashi: three courses of hewn stone and one of cedar.
  // Reconstruction: the courses' height.
  courses: 3,
  courseHeight: 2,
  cedarHeight: 1.5,
  // Reconstruction: the gates, their size and their place.
  gate: { half: 5, height: 12, pier: 3, top: 15, northX: 35 },
};

// The House's own frame: X and Z as the world's, Y up from its floor. From
// east to west: the Ulam's wall 5 (Middot 4:7), the Ulam 10 (6:3), the wall 6,
// the Heichal 40 (6:17), the partition 1 (Yoma 51b), the Devir 20 (6:20), the
// wall 6, the cell 5 (6:6) and its wall 5. The walls are as in Middot 4:7.
export const HOUSE = {
  east: houseEast,
  ulamEast: houseEast - 5,
  ulamWest: houseEast - 15,
  heichalEast: houseEast - 21,
  heichalWest: houseEast - 61,
  devirEast: houseEast - 62,
  devirWest: houseEast - 82,
  cellEast: houseEast - 88,
  cellWest: houseEast - 93,
  west: houseEast - 98,

  // 6:2: twenty wide and thirty high; 6:20: the Devir twenty high.
  half: 10,
  wall: 6,
  heichalHeight: 30,
  devirHeight: 20,
  // II Chronicles 3:4; Rashi: thirty to the first ceiling, and ninety of upper
  // storeys above it.
  top: 120,
  parapet: 2,

  // Reconstruction, from Middot 3:7 and 4:1. The Devir's is wide enough for
  // the Aron's poles.
  ulamDoor: { half: 10, height: 40 },
  heichalDoor: { half: 5, height: 20 },
  devirDoor: { half: 2, height: 8 },
  // Reconstruction.
  ulamHeight: 50,

  // 6:6, 6:10: five, six and seven wide, each five high; Rashi: the House's
  // wall draws in an amah at each storey. Reconstruction: an amah of ceiling.
  cellWidths: [5, 6, 7],
  cellHeight: 5,
  storeyHeight: 6,
};

// 7:15-16; Rashi: twelve around, so four across.
export const PILLAR = { height: 18, radius: 2, capital: 5, z: 7.15 };

// II Chronicles 3:14; Rashi: hung over the doorway in the partition.
// Reconstruction: its size and how far the poles push it out.
export const PAROCHET = {
  x: HOUSE.heichalWest + 0.35,
  thickness: 1 / 6,
  width: 8,
  height: 12,
  bulge: 0.55,
  bulgeRadius: 0.42,
};

const A = MISHKAN.aron;
const aronX = (HOUSE.devirEast + HOUSE.devirWest) / 2;

export const ARON = {
  // Bava Batra 99a: ten amot of space on every side of it.
  x: aronX,
  // As in mishkan/keilim.js.
  poleY: A.height - 0.25,
  poleZ: A.length / 2 + A.poleRadius + 0.04,
  // 8:8; Radak: drawn out eastward, until their heads pressed into the
  // parochet. Reconstruction: how much is left behind the Aron.
  poles: [-1.75, PAROCHET.x + PAROCHET.bulge - 0.05 - aronX],
};

// 6:23-27: ten high, with wings of five.
export const KERUV = { height: 10, wing: 5 };

// Menachot 98b-99a: in the inner half of the Heichal, two rows of five, 2.5
// amot from the wall and from one another; Moshe's between the rows, drawn to
// the west. Reconstruction: the spacing along the rows, and the menorot laid
// out as the tables are.
export const KEILIM = {
  outerRow: HOUSE.half - 3,
  innerRow: HOUSE.half - 6.5,
  middle: HOUSE.half - 4.75,
  moshe: HOUSE.heichalWest + 2.6,
  rows: [0, 1, 2, 3, 4].map((i) => HOUSE.heichalWest + 6.2 + i * 2.7),
  mizbeach: HOUSE.heichalWest + 6,
};

// II Chronicles 4:1; Middot 3:1, R. Yose: twenty-eight at its base, drawing in
// to twenty at the top; the exiles later added four on the south and the west.
const half = 14;

export const ALTAR = {
  ...MIZBEACH,
  x: houseEast + 22 + 4 + half,
  // Middot 5:2, as in the Second Temple, whose altar's north-east it is.
  z: -7,
  size: 2 * half,
  half,
  yesodHeight: 1,
  sovevRise: 5,
  sovevHeight: 6,
  topRise: 3,
  topHeight: 9,
  hornHeight: 1,
  redLineHeight: 5,
  yesodLedges: yesodLedges(half, MIZBEACH.inset),
};

// 7:23-26; Eruvin 14b: the lower three amot square and the upper two round.
export const YAM = {
  // 7:39; Radak, Metzudat David: in the court's south-east.
  x: 75,
  z: -57,
  half: 5,
  squareHeight: 3,
  roundHeight: 2,
  thickness: 1 / 6,
  // Reconstruction.
  oxHeight: 3.4,
};

// 7:27-39: four by four and three high, five on either side of the House.
// Reconstruction: their exact place.
export const MECHONOT = {
  x: houseEast + 5,
  z: [20, 26.5, 33, 39.5, 46],
  side: 4,
  wheel: 0.75,
  basinRadius: 2,
  // Reconstruction, close to forty bat.
  basinHeight: 1.1,
};

// Shemot 30:18; Rashi, II Chronicles 4:6: the ten stood on either side of
// Moshe's. Reconstruction: its exact place.
export const KIYOR = { x: houseEast + 15.5, z: -14 };

// II Chronicles 6:13. Reconstruction: its exact place.
export const PLATFORM = { x: 80, z: 0, side: 5, height: 3 };
