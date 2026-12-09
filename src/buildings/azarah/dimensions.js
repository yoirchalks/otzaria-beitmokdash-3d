import { LAYOUT_DIMENSIONS } from "../../layout/dimensions.js";
import { ELEVATIONS } from "../../layout/elevations.js";
import { TEMPLE_DIMENSIONS } from "../../layout/templeDimensions.js";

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

  // Bartenura: the dukhan of the Levi'im, built on the step like a bench
  // (איצטבא), its top level with the Ezrat Kohanim. Its depth is not
  // given: three amot here, room for the singers and the players behind
  // them.
  dukhanDepth: 3,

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

// Middot 5:1: the 187 amot are interior; the wall shared with the Ezrat
// Nashim (Nikanor) stands east of them.
AZARAH.east = width / 2;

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

// Middot 2:6, Abba Yossi ben Chanan: thirteen gates, four in the south and
// four in the north "near the west", Nikanor with its two wickets in the
// east, and two in the west without names. The first named on either side,
// the westernmost, are the upper gate in the south and Yechonya's in the
// north; the others are taken as the tanna kamma's three. Reconstruction:
// where they stand, the western two either side of the House.
AZARAH.gatesBy = {
  tannaKamma: {
    north: AZARAH.northGates,
    south: AZARAH.southGates,
    west: [],
  },
  abbaYossi: {
    north: [{ name: "שער יכניה", fromEast: 135 }, ...AZARAH.northGates],
    south: [{ name: "שער העליון", fromEast: 135 }, ...AZARAH.southGates],
    west: [
      { name: "שער במערב", z: -45 },
      { name: "שער במערב", z: 45 },
    ],
  },
};

// Chambers built across the north and south walls, half inside the Azarah
// and half outside it (Yoma 25a: Lishkat HaGazit was half in the kodesh
// and half in the chol). Middot 5:3-4 names them but gives no sizes or
// positions: spans (`from`/`to`, amot from the eastern edge), depths and
// heights are reconstruction. `inside`/`outside` are depths beyond the
// wall's inner and outer faces; `behind` starts a room that far outside
// the wall instead of straddling it.
const CHAMBER_HEIGHT = 14;
const DOOR = { width: 4, height: 7 };

AZARAH.chamberHeight = CHAMBER_HEIGHT;
AZARAH.chamberWall = 1;
AZARAH.chamberDoor = DOOR;

AZARAH.chambers = [
  // North (Middot 5:4). Gazit and Golah side by side; HaEtzim behind
  // both, "and the roof of the three was level".
  {
    id: "lishkatHagazit",
    side: "north",
    from: 36,
    to: 48,
    inside: 6,
    outside: 4,
    door: true,
    wallOpening: DOOR,
  },
  {
    id: "lishkatHagolah",
    side: "north",
    from: 48,
    to: 59,
    inside: 6,
    outside: 4,
    door: true,
    backDoor: true,
    wallOpening: DOOR,
  },
  {
    id: "lishkatHaetzimAzarah",
    side: "north",
    from: 36,
    to: 59,
    behind: 4,
    outside: 5,
    // Reconstruction: entered from Lishkat HaGolah.
    door: true,
    doorFrom: (48 + 59) / 2,
  },

  // Middot 1:6-7: Beit HaMoked, a large domed hall across its gate, half
  // in the kodesh and half in the chol, with an opening to the Azarah and
  // one to the hel.
  {
    id: "beitHamoked",
    side: "north",
    from: 88,
    to: 112,
    inside: 8,
    outside: 8,
    height: AZARAH.wallHeight,
    overGate: "שער בית המוקד",
    wallOpening: { width: 22, height: AZARAH.wallHeight },
    moked: true,
  },

  // South (Middot 5:3). HaMadichin beside HaParvah, with a stair up to
  // its roof.
  {
    id: "lishkatHamelach",
    side: "south",
    from: 38,
    to: 57,
    inside: 6,
    outside: 4,
    door: true,
    wallOpening: DOOR,
  },
  {
    id: "lishkatHaparvah",
    side: "south",
    from: 72,
    to: 84,
    inside: 6,
    outside: 4,
    door: true,
    wallOpening: DOOR,
  },
  {
    id: "lishkatHamadichin",
    side: "south",
    from: 84,
    to: 94,
    inside: 6,
    outside: 4,
    door: true,
    wallOpening: DOOR,
  },
];

// Middot 5:3-4: the Rambam (Beit HaBechirah 5:17) has Gazit, HaGolah and
// HaEtz in the north and HaMelach, HaParvah and HaMadichin in the south; the
// printed Mishnah has them the other way about. Reconstruction: under the
// printed reading each three take the others' places, and in the north
// HaParvah and HaMadichin are narrowed to stand between the Korban gate and
// Beit HaMoked.
const across = (c) => ({ ...c, side: c.side === "north" ? "south" : "north" });
const PLACES = { lishkatHaparvah: [70, 78], lishkatHamadichin: [78, 87] };

AZARAH.chambersByOrder = {
  rambam: AZARAH.chambers,
  mishna: AZARAH.chambers.map((c) => {
    if (c.id === "beitHamoked") return c;

    const moved = across(c);
    const place = PLACES[c.id];

    return place ? { ...moved, from: place[0], to: place[1] } : moved;
  }),
};

// Upper rooms on the wall over a gate (Middot 1:5: Beit HaNitzotz; Yoma
// 1:5: the upper room of Beit Avtinas). Which gate Beit Avtinas stood over
// and the sizes are reconstruction.
AZARAH.upperRooms = [
  {
    id: "beitHanitzotz",
    side: "north",
    gate: "שער הניצוץ",
    length: 16,
    inside: 5,
    outside: 5,
    height: 10,
  },
  {
    id: "beitAvtinas",
    side: "south",
    gate: "שער המים",
    length: 16,
    inside: 5,
    outside: 5,
    height: 10,
  },
];

// Stairs from the mount up to each side gate (and to Beit HaMoked's door
// to the hel), straight out from the wall, half-amah rise and tread. No
// source describes them; they cross the hel and pass through the soreg.
AZARAH.approachesFor = ({ north, south }) =>
  [
    ...north.map((gate) => ({ side: "north", ...gate })),
    ...south.map((gate) => ({ side: "south", ...gate })),
  ].map((gate) => {
    const building = AZARAH.chambers.find((c) => c.overGate === gate.name);

    return {
      side: gate.side,
      fromEast: gate.fromEast,
      width: building ? 6 : AZARAH.gateWidth,
      // Outward distance from the wall's outer face where the stair starts.
      start: building ? building.outside : 0,
    };
  });

AZARAH.approaches = AZARAH.approachesFor(AZARAH.gatesBy.tannaKamma);

AZARAH.approachRise = 0.5;
AZARAH.approachTread = 0.5;
