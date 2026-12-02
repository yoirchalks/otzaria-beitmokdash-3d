import { HEICHAL as H } from "../dimensions.js";

const TEFACH = 1 / 6;
const ETZBA = TEFACH / 4;

export { TEFACH, ETZBA };

// Local frame: the Heichal's (X east, Z north, Y up from its floor).
export const KEILIM = {
  // Menachot 98b: the Shulchan in the north and the Menorah in the south,
  // each two and a half amot from the wall; the golden Mizbeach between
  // them, drawn a little outward (east).
  wallGap: 2.5,

  // Reconstruction: how far west of the Heichal's centre they stand
  // (Menachot 98b: from the middle of the house inward). Verify.
  westOfCentre: 8,
  mizbeachOutward: 2,

  shulchan: {
    // Shemot 25:23: two amot long, one wide, one and a half high.
    length: 2,
    width: 1,
    height: 1.5,
    // Menachot 98b (Rabbi): its length along the house, east-west.
    // Menachot 11:4, 94b, 96a: two stacks of six loaves, each loaf ten
    // tefachim long and five wide, shaped like an open box (teivah
    // perutzah): laid across the table, two tefachim turned up at each
    // end, with horns of seven fingerbreadths. Reconstruction: the horns
    // as the four top corners of the turned-up ends, folded inward over
    // the loaf; the loaf above rests on the turned-up ends.
    loafLength: 10 * TEFACH,
    loafWidth: 5 * TEFACH,
    loafTurnUp: 2 * TEFACH,
    hornHeight: 7 * ETZBA,
    // Reconstruction: thickness of the dough.
    loafThickness: 2 * ETZBA,
    loavesPerStack: 6,
    // Menachot 11:5, 96a (R. Meir): two tefachim between the stacks. R.
    // Yehuda folds two and a half each side and leaves no gap.
    stackGap: 2 * TEFACH,
    // Menachot 11:6, 97a: four gold snifin, split at their tops, two for
    // each stack; twenty-eight kanim like half hollow reeds, fourteen to
    // each stack: none under the bottom loaf, which lies on the table,
    // three under each of the middle loaves, two under the top one.
    kanimUnder: [0, 3, 3, 3, 3, 2],
    // Reconstruction: the kanim lie along the loaves on their turned-up
    // ends, their ends held in the snifin, which stand on the floor north
    // and south of the table. Sizes are reconstruction.
    kanehRadius: ETZBA,
    snifWidth: 2 * ETZBA,
    snifFromTable: TEFACH / 2,
  },

  menorah: {
    // Menachot 28b: eighteen tefachim high.
    height: 18 * TEFACH,
    // Reconstruction: span of the branches.
    span: 2,
    // "straight" — diagonal branches, as in the Rambam's drawing
    // (commentary on Menachot 3:7); "round" — arcs.
    branchStyle: "straight",
    // Menachot 98b (Rabbi): its lamps in a row east-west. R. Elazar b. R.
    // Shimon, and the Rambam (Beit HaBechirah 3:12): north-south.
    orientation: "eastWest",
  },

  // Tamid 3:9: a stone with three steps in front of the Menorah, on
  // which the kohen stood to prepare the lamps. Size is reconstruction.
  menorahStone: {
    steps: 3,
    rise: 1 / 3,
    tread: 1 / 3,
    width: 1,
  },

  mizbeachHazahav: {
    // Shemot 30:2: one amah by one amah, two amot high, with horns.
    side: 1,
    height: 2,
    horn: 1 / 6,
  },

  // Yoma 5:2: the foundation stone, three fingerbreadths above the floor,
  // where the Aron had stood. Its extent is reconstruction.
  evenShetiyah: {
    height: 3 * ETZBA,
    length: 4,
    width: 3,
  },
};

const K = KEILIM;

// Positions in the Heichal frame.
K.at = {
  shulchan: {
    x: H.heichalCentre - K.westOfCentre,
    z: H.interiorWidth / 2 - K.wallGap - K.shulchan.width / 2,
  },
  menorah: {
    x: H.heichalCentre - K.westOfCentre,
    z: -(H.interiorWidth / 2 - K.wallGap),
  },
  mizbeachHazahav: {
    x: H.heichalCentre - K.westOfCentre + K.mizbeachOutward,
    z: 0,
  },
  evenShetiyah: {
    x: (H.kodeshEast + H.kodeshWest) / 2,
    z: 0,
  },
};
