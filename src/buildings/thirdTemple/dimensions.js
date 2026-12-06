import { MIZBEACH, yesodLedges } from "../mizbeach/dimensions.js";

// The Temple Yechezkel saw (chapters 40-47), as Rashi explains it and the
// Tosafot Yom Tov works it out in Tzurat Beit HaMikdash ("TYT" below, by
// section). World frame: the origin is the middle of the inner court. X east,
// Z north, Y up; amot.

// Floor levels. Rashi 40:6 (from Middot 2:3): twelve steps of half an amah up
// to the outer court in the east; 40:22: seven in the north and the south.
// The mount slopes up to the west (Rashi 42:9), so the ground is higher there.
// 40:31: eight steps up to the inner court. Rashi 40:49: twelve up to the Ulam.
const STEP = 0.5;
const outer = 12 * STEP;
const inner = outer + 8 * STEP;

export const LEVELS = { outer, inner, house: inner + 12 * STEP };

export const THIRD = {
  step: STEP,

  // Rashi 42:20: five hundred reeds of six amot to a side. 40:5: the wall a
  // reed thick and a reed high. Reconstruction: the House in its middle.
  mount: {
    size: 3000,
    wall: 6,
    gateWidth: 10,
    // Reconstruction: where the ground rises, and to what height, so that the
    // northern and southern gates stand seven steps above it.
    slopeEast: 180,
    slopeWest: -170,
    rise: 350 / 72,
    // 45:2.
    migrash: 50,
    // Reconstruction: the bands that mark its squares; how far the mountain
    // falls, over what distance, and the hills around it, which are lower.
    band: 16,
    height: 420,
    slope: 1100,
    hills: 220,
  },

  // Reconstruction: where the river runs, south of the altar.
  riverZ: -48.2,

  // 40:47: a hundred by a hundred.
  innerHalf: 50,
  // 40:6-7, TYT 8: the courts' walls are a reed thick.
  wall: 6,

  // TYT 1, 28, 74: 317 from east to west: 100 of outer court, 6 of wall, 100
  // of inner court, 100 of the House and 11 behind it; 312 from north to south.
  outerCourt: { east: 156, west: -161, half: 156 },

  gate: {
    // 40:11; Rashi 40:15: ten wide and fifty high.
    halfWidth: 5,
    height: 50,
    // 40:7-12; Rashi: three cells of six by six on either side, with walls of
    // five, starting two and a half amot from the opening.
    cell: 6,
    cellWall: 5,
    cellGap: 2.5,
    // 40:8-11: the gate's ulam: eight deep, thirteen wide, walls of six.
    ulamDepth: 8,
    ulamHalf: 6.5,
    ulamWall: 6,
    // 40:9, 40:14; Rashi: round pillars two amot thick, sixty high, with
    // capitals like palms.
    pillarRadius: 1,
    pillarHeight: 60,
    // Reconstruction.
    cellsHeight: 12,
    roof: 4,
  },

  // 40:17; Rashi: a balcony around the court at the height of the gates, with
  // thirty chambers on it. Reconstruction: its depth, the chambers' size and
  // how they are divided between the sides.
  balcony: { depth: 10, slab: 1.5, chamberDepth: 7, chamberHeight: 9 },

  // 46:22: forty by thirty, in the four corners of the court.
  kitchen: { length: 40, width: 30, wall: 2, height: 8 },

  // 42:2-8, 41:10: a hundred by fifty (with one more amah, TYT 71), twenty
  // amot from the cells of the House. 42:3-6: three storeys, the upper ones
  // narrower. Reconstruction: the storeys' height and by how much they narrow.
  chambers: { z0: 55, z1: 106, length: 100, storeyHeight: 9, setBack: 4 },

  // TYT 73-74: the eastern ones begin where the gate's cells end.
  eastChambersX: 45,

  // 43:13-17; Rashi: yesod 2, sovev 4, then 3 and the horns 1. TYT 26: halfway
  // between the eastern wall and the House, 34 amot from each.
  mizbeach: {
    ...MIZBEACH,
    yesodHeight: 2,
    sovevRise: 4,
    sovevHeight: 6,
    topRise: 3,
    topHeight: 9,
    hornHeight: 1,
    redLineHeight: 5,
  },

  // TYT 26: seventeen amot for Israel, then the dukhan.
  dukhanX: 33,
};

// The House, from east to west (TYT 64): the Ulam's wall 5, the Ulam 11, the
// Heichal's wall 6, the Heichal 40, the partition 2, the Kodesh HaKodashim 20,
// the wall 6, the cell 4 and its wall 6: a hundred.
const east = -THIRD.innerHalf;

export const HOUSE = {
  east,
  ulamEast: east - 5,
  ulamWest: east - 16,
  heichalEast: east - 22,
  heichalWest: east - 62,
  kodeshEast: east - 64,
  kodeshWest: east - 84,
  cellEast: east - 90,
  cellWest: east - 94,
  west: east - 100,

  half: 10,
  // 41:12, 41:14: a hundred wide in front, for ten amot, and seventy behind.
  frontHalf: 50,
  frontWest: east - 10,
  bodyHalf: 35,
  // 41:11: the munach, five amot open before the cells.
  munachWest: east - 15,

  // Rashi 41:8: a hundred high (Middot 4:6), the base included.
  top: LEVELS.inner + 100,
  parapet: 3,

  // 40:48: fourteen amot between the shoulders. Middot 3:7: forty high.
  ulamDoor: { half: 7, height: 40 },
  // 41:2; Middot 4:1.
  heichalDoor: { half: 5, height: 20 },
  // 41:3; Rashi: seven wide and six high.
  kodeshDoor: { half: 3.5, height: 6 },
  // Reconstruction, as in the Second Temple (Middot 4:6).
  interiorHeight: 40,

  // 41:5-7; Rashi: eleven cells to a storey, three storeys, each an amah wider
  // than the one below. Reconstruction: the storeys' height.
  cellWidths: [4, 5, 6],
  storeyHeight: 11,
  cellCeiling: 10,
  cellsRoof: 34,
};

// 43:13, "in amot, an amah and a handbreadth": the TYT, every amah of six;
// Rashi, the yesod, the sovev and the horns in amot of five (Menachot 97b);
// Malbim, the recesses of the yesod and the sovev in amot of five, as the
// Rambam, and "its border a zeret" a ridge at the middle in place of the red
// line. Reconstruction: under Rashi the red line an amah below the sovev.
const FIVE = 5 / 6;
const altarOf = (changes) => {
  const m = { ...THIRD.mizbeach, ...changes };

  m.sovevHeight = m.yesodHeight + m.sovevRise;
  m.topHeight = m.sovevHeight + m.topRise;
  m.yesodLedges = yesodLedges(m.half, m.inset);

  return m;
};

export const THIRD_ALTARS = {
  tyt: THIRD.mizbeach,
  rashi: (() => {
    const m = altarOf({
      yesodHeight: 2 * FIVE,
      sovevRise: 4 * FIVE,
      hornHeight: FIVE,
    });

    m.redLineHeight = m.sovevHeight - 1;

    return m;
  })(),
  malbim: altarOf({ inset: FIVE, zeret: 0.5 }),
};
