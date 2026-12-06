// Local frame: origin at the centre of the courtyard, on the ground.
// X east, Z north, Y up; amot.
const TEFACH = 1 / 6;

export const MISHKAN = {
  // Shemot 27:9-18: a hundred by fifty, with hangings five amot high.
  court: {
    length: 100,
    width: 50,
    height: 5,
    // Rashi, Shemot 27:10: five amot from pillar to pillar.
    pillarSpacing: 5,
    // Shemot 27:16: a screen of twenty amot at the gate.
    gateWidth: 20,
    // Baraita deMelechet haMishkan 5 (Malbim, Shemot 27:16): the screen and
    // its four pillars stand ten amot out from the hangings.
    gateDistance: 10,
    // Reconstruction: size of the pillars, their sockets and the pegs.
    pillarRadius: 0.2,
    socketSide: 0.8,
    socketHeight: 0.4,
    clothThickness: 0.05,
    pegDistance: 0.8,
  },

  // Rashi, Shemot 27:18: the entrance stands at the edge of the western
  // fifty amot, leaving twenty behind the Mishkan and twenty on each side.
  entranceX: 0,

  // Shemot 26:15-25: thirty long and ten wide inside, ten high.
  length: 30,
  width: 10,
  height: 10,

  boards: {
    width: 1.5,
    // Shabbat 98b, R. Nechemia: an amah thick from bottom to top.
    thickness: 1,
    // Rashi, Shemot 26:17: the sockets are an amah high, two to a board.
    socketHeight: 1,
    // Reconstruction: a hairline so that each board reads on its own.
    joint: 0.02,
    // Reconstruction: thickness of the bars.
    barRadius: 0.1,
  },

  // Rashi, Shemot 26:32: ten amot inside the parochet, twenty outside.
  parochetFromEntrance: 20,

  // Shemot 26:32, 26:37: four pillars for the parochet, five for the
  // screen at the entrance. Rashi, Shemot 26:5: the latter an amah thick;
  // reconstruction: they are shown slimmer, in sockets an amah deep.
  pillars: {
    parochet: 4,
    screen: 5,
    radius: 0.3,
    socketSide: 1,
    socketHeight: 1,
  },

  curtains: {
    thickness: 0.06,
    clothThickness: TEFACH / 2,
    // Reconstruction: room for the bars, which stand out from the boards.
    clearance: 0.4,
    // Shemot 26:2, 26:8: twenty-eight and thirty long, four wide.
    linenLength: 28,
    goatLength: 30,
    curtainWidth: 4,
    // Rashi, Shemot 26:5: the lower curtains leave two amot uncovered on the
    // north and south; nine amot hang behind.
    linenBottom: 2,
    linenBackBottom: 1,
    // Rashi, Shemot 26:8: on the north and south the goat hair leaves the
    // lowest amah, the sockets, uncovered.
    goatBottom: 1,
    // Rashi, Shemot 26:9: two amot folded over the front of the tent.
    frontFold: 2,
    // Shemot 26:6, 26:11: fifty gold clasps, and fifty copper ones above.
    clasps: 50,
    // Reconstruction: the upper cover set in a little, to show the one
    // beneath it.
    coverInset: 0.3,
  },

  // Shemot 27:1: five by five, three high. Reconstruction: in the middle of
  // the eastern court.
  mizbeach: {
    x: 25,
    side: 5,
    height: 3,
    horn: 0.5,
    // Rashi, Shemot 27:5: a ramp on the south, ten amot long if the altar
    // is three high, a hair's breadth away from it.
    rampLength: 10,
    rampWidth: 2.5,
    rampGap: 0.05,
    // Shemot 27:5: the grating reaches half the altar's height from below
    // the karkov. Reconstruction: the karkov's place and size.
    karkovY: 2.3,
    karkovHeight: 0.2,
    karkovDepth: 0.15,
    gratingStep: 0.25,
  },

  // Rashi, Shemot 30:18: between the altar and the tent, drawn a little to
  // the south. Reconstruction: how far.
  kiyor: { x: 11.5, z: -5.5, spigots: 2 },

  aron: {
    // Shemot 25:10: 2.5 by 1.5 by 1.5.
    length: 2.5,
    width: 1.5,
    height: 1.5,
    // Sukkah 5a: the kapporet is a handbreadth thick.
    kapporet: TEFACH,
    // Sukkah 5b: ten handbreadths from the kapporet to the keruvim's wings.
    keruvHeight: 10 * TEFACH,
    // Reconstruction: length of the poles.
    poleLength: 7,
    // Reconstruction: the height of Ibn Ezra's legs.
    legHeight: 0.25,
    poleRadius: 0.08,
  },

  seferTorah: {
    // Bava Batra 14a: six handbreadths long and six around, so two across.
    length: 6 * TEFACH,
    radius: TEFACH,
    // Reconstruction: the board it lies on, below the Aron's pole.
    boardY: 0.6,
    boardDepth: 2.5 * TEFACH,
    boardLength: 7 * TEFACH,
    boardThickness: TEFACH / 4,
    // Reconstruction: how far Targum Yonatan's chest stands from the Aron.
    chestGap: 0.3,
  },

  // Rashi, Shemot 26:35: the Shulchan and the Menorah 2.5 amot from the
  // walls, the golden altar between them drawn a little east, all of them
  // in the inner half of the twenty amot. Reconstruction: how far in.
  keilim: {
    wallGap: 2.5,
    fromEntrance: 13,
    mizbeachFromEntrance: 11,
  },
};

// Shemot 25:12, "on its four pa'amot": Rashi, at the upper corners by the
// kapporet; the Ramban, at the lower corners, so that it is carried high;
// Ibn Ezra, pa'amot are legs, the poles in the upper rings and four more
// below for beauty.
export const ARON_RINGS = {
  rashi: { poles: "upper" },
  ramban: { poles: "lower" },
  ibnEzra: { poles: "upper", legs: true },
};

// Where an Aron's poles run, from the floor under it and its middle, by
// the opinions on its amah and its rings (see mishkan/keilim.js).
export function aronPoles({ amah, rings, base = 0 }) {
  const A = MISHKAN.aron;
  const k = amah === "rabbiYehuda" ? 5 / 6 : 1;
  const { poles, legs } = ARON_RINGS[rings];
  const floor = base + (legs ? A.legHeight : 0);

  return {
    y: floor + (poles === "upper" ? A.height * k - 0.25 : 0.25),
    z: (A.length * k) / 2 + A.poleRadius + 0.04,
  };
}
