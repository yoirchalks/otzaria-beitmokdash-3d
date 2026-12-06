import { LAYOUT_DIMENSIONS } from "../../layout/dimensions.js";

// Local frame: origin at the centre of the Mizbeach's 32 x 32 footprint,
// on the Azarah floor at the level of the Ezrat Kohanim. +X is east,
// +Z is north.
export const MIZBEACH = {
  // Middot 3:1: 32 x 32 at the bottom. "It rose one and receded one: this
  // is the yesod", leaving 30 x 30. "It rose five and receded one: this is
  // the sovev", leaving 28 x 28. Then one amah on each side for the
  // horns and one for the kohanim's walkway, leaving the 24 x 24 of the
  // ma'arakhah.
  size: LAYOUT_DIMENSIONS.mizbeach.width,
  inset: 1,

  // Rambam, Beit HaBechirah 2:5-8: the altar's heights are in amot of
  // five tefachim (5/6 of a standard amah). Yesod 1, then 5 to the sovev,
  // then 3 to the top; the horns are 5 tefachim high.
  yesodHeight: 5 / 6,
  sovevRise: 25 / 6,
  topRise: 18 / 6,

  // Rambam 2:8: the horns are 1 x 1 amah, 5 tefachim high, and hollow.
  hornSize: 1,
  hornHeight: 5 / 6,
  hornWall: 0.12,

  // Middot 3:1: the red line girds it at the middle, between the upper and
  // lower blood. Rambam: six tefachim below the sovev, halfway up the
  // altar's total height.
  redLineHeight: 29 / 6,
  redLineWidth: 0.2,

  // Middot 3:3: the ramp was on the south, 32 long and 16 wide.
  // Rambam 2:13: it rises to the top surface, with a small gap of air
  // between it and the altar; its footprint reaches about 30 amot south of
  // the altar (Middot 5:2: 62 for the Mizbeach and ramp together).
  // Reconstruction: centred east-west (Middot gives no offset).
  rampLength: 32,
  rampWidth: 16,
  rampOverlap: 2,
  rampGap: 0.1,
};

const M = MIZBEACH;

M.half = M.size / 2;
M.sovevHeight = M.yesodHeight + M.sovevRise;
M.topHeight = M.sovevHeight + M.topRise;

// Middot 3:1: the yesod ran along the whole north and west, and only one
// amah into the south and the east.
export const yesodLedges = (half, inset) => [
  // North: full length.
  { x: [-half, half], z: [half - inset, half] },
  // West: full length below the north ledge.
  { x: [-half, -half + inset], z: [-half, half - inset] },
  // South: one amah east of the south-west corner.
  {
    x: [-half + inset, -half + 2 * inset],
    z: [-half, -half + inset],
  },
  // East: one amah south of the north-east corner.
  {
    x: [half - inset, half],
    z: [half - 2 * inset, half - inset],
  },
];

M.yesodLedges = yesodLedges(M.half, M.inset);

// Kelim 17:10: R. Meir, every amah a middling one of six tefachim except
// the yesod, sovev and horns, which are of five (as above, with the
// Rambam). R. Yehuda: the amah of a building is six tefachim and of keilim
// five; the Bartenura: the Mizbeach is a building, so all of it in amot of
// six. Reconstruction: the red line in the middle of its height.
export const MIZBEACH_BY_AMAH = {
  rabbiMeir: M,
  rabbiYehuda: (() => {
    const m = {
      ...M,
      yesodHeight: 1,
      sovevRise: 5,
      topRise: 3,
      hornHeight: 1,
    };

    m.sovevHeight = m.yesodHeight + m.sovevRise;
    m.topHeight = m.sovevHeight + m.topRise;
    m.redLineHeight = m.topHeight / 2;

    return m;
  })(),
};
