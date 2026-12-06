import * as THREE from "three";
import { HOURS, SWING_SECONDS, clockHours } from "../../dailySchedule.js";
import { ELEVATIONS } from "../../layout/elevations.js";
import { POSITIONS } from "../../layout/positions.js";
import { PRECINCT_BOUNDS as P } from "../../layout/precinctBounds.js";
import { AZARAH as A } from "../azarah/dimensions.js";
import { HEICHAL as H } from "../heichal/dimensions.js";
import { postPositions } from "../templeMount/precinct/guardPosts.js";
import { createFigure, finishFigure, hold, C } from "./figure.js";
import {
  avnet,
  choshen,
  ephod,
  ktonet,
  leviClothes,
  meil,
  michnasayim,
  migbaat,
  mitznefet,
  tzitz,
} from "./garments.js";
import { during, walk } from "./walking.js";

// The people of the Second Temple: the Kohen Gadol, kohanim and Levi'im,
// in their garments, at the work the sources give them. Where each stands
// and walks, and when, is reconstruction within the order the sources
// give (see info/people.js).

function kohenHediot() {
  const figure = createFigure("kohenHediot");

  michnasayim(figure);
  ktonet(figure);
  avnet(figure, { hediot: true });
  migbaat(figure);

  return figure;
}

// Rashi, Shemot 28:4: the avnet over the ktonet, the ephod over the me'il.
function kohenGadol() {
  const figure = createFigure("kohenGadol");

  michnasayim(figure);
  ktonet(figure);
  avnet(figure);
  meil(figure);
  ephod(figure);
  choshen(figure);
  mitznefet(figure);
  tzitz(figure);

  return figure;
}

function levi(id = "levi", colours) {
  const figure = createFigure(id);

  leviClothes(figure, colours);

  return figure;
}

function put(parent, figure, [x, y, z], turn = 0) {
  finishFigure(figure);
  figure.root.position.set(x, y, z);
  figure.root.rotation.y = turn;
  parent.add(figure.root);

  return figure;
}

const NORTH = 0;
const SOUTH = Math.PI;
const EAST = Math.PI / 2;

// A wait that covers a gate's swing at any clock speed.
const swingHours = (least) => Math.max(least, clockHours(SWING_SECONDS + 1));

const AZ = POSITIONS.azarah;
const XE = AZ.x + A.east;
const XW = AZ.x + A.west;
const cz = AZ.z;
const YK = ELEVATIONS.ezratKohanim;
const YY = ELEVATIONS.ezratYisrael;
const HX = POSITIONS.heichal.x;
const YH = ELEVATIONS.heichal;

// Inside the Azarah, at the wicket from Beit HaMoked (Tamid 1:3), where
// the kohanim come in and go out. Not shown while there.
const MOKED = [XE - 100, YK, cz + 58.5];

// Along the north and south walls, clear of the chambers, the Mizbeach's
// ramp and the Heichal; and down from the Ezrat Kohanim by the dukhan.
const NORTH_LANE = cz + 56;
const SOUTH_LANE = cz - 58.5;

function down(z) {
  return [
    [XE - A.ezratYisraelDepth - 3, YK, z],
    [XE - A.ezratYisraelDepth - 0.2, YK, z],
    [XE - A.ezratYisraelDepth + 2.2, YY, z],
  ];
}

// Tamid 1:3: with torches in their hands, they split in two: these go by
// the east and those by the west, searching, until they meet at the place
// of the chavitin makers (here, inside the Nikanor gate).
function searchers(group) {
  const routes = [
    [MOKED, [XE - 100, YK, NORTH_LANE], ...down(NORTH_LANE), [XE - 5, YY, cz + 4]],
    [
      MOKED,
      [XW + 3, YK, NORTH_LANE],
      [XW + 3, YK, SOUTH_LANE],
      ...down(SOUTH_LANE),
      [XE - 5, YY, cz - 4],
    ],
  ];

  for (const [i, route] of routes.entries()) {
    const figure = put(group, kohenHediot(), MOKED);

    hold(figure, "torch");
    walk(figure, {
      route,
      hidden: true,
      plan: (hours) =>
        during(hours, 4, HOURS.azarahGates.opens + 0.3) ? route.length - 1 : 0,
      face: { [route.length - 1]: i ? NORTH : SOUTH },
    });
  }
}

// Tamid 3:7: he took the key and opened the northern wicket, went into
// the cell and from the cell into the Heichal, until he reached the great
// gate, and opened it.
function heichalOpener(group) {
  const at = (x, z) => [HX + x, YH, cz + z];
  const passage = 17.9;
  const route = [
    MOKED,
    [HX + H.east + 8, YK, cz + 56],
    [HX + H.east + 8, YK, cz + 4],
    [HX + H.east + 6.5, YK, cz + 3],
    at(H.east, 3),
    at(H.east - 6, 3),
    at(H.ulamWest + 1.5, passage),
    at(H.heichalEast - 1, passage),
    at(23, passage),
    at(23, H.interiorWidth / 2 - 1),
    at(H.heichalEast - 3, 7),
  ];
  const WICKET = 6;
  const GATE = route.length - 1;
  const { opens } = HOURS.heichalWicket;

  const figure = put(group, kohenHediot(), MOKED);

  walk(figure, {
    route,
    hidden: true,
    plan(hours, setOut) {
      const opened = opens + swingHours(0.03);

      if (during(hours, setOut(opens, WICKET), opened)) return WICKET;
      if (during(hours, opened, HOURS.heichalGate.opens + 0.3)) return GATE;

      return 0;
    },
    face: { [WICKET]: -EAST, [GATE]: SOUTH },
  });
}

// Rambam, Klei HaMikdash 3:2: of the Levi'im some are gatekeepers, to open
// the gates and shut them. One at each Azarah gate's watch goes up to it
// as it opens and as it closes; the others keep their watch (Middot 1:1).
function gatekeepers(group) {
  const out = A.depth / 2 + A.wallThickness;
  const kept = [];

  for (const gate of A.approaches) {
    if (gate.start > 0) continue;

    const sign = gate.side === "north" ? 1 : -1;
    const x = XE - gate.fromEast;
    const sill = AZ.y + A.floorLevelAt(gate.fromEast);
    const post = [x + A.gateWidth / 2 + 3, 0, cz + sign * (out + 17)];
    const route = [
      post,
      [x + 2, 0, cz + sign * (out + 16.5)],
      [x + 2, sill, cz + sign * (out + 0.6)],
    ];
    const { opens, closes } = HOURS.azarahGates;
    const facing = sign > 0 ? SOUTH : NORTH;

    kept.push(post);

    const figure = put(group, levi(), post, facing);

    walk(figure, {
      route,
      plan(hours, setOut) {
        for (const at of [opens, closes]) {
          if (during(hours, setOut(at, 2), at + swingHours(0.15))) return 2;
        }

        return 0;
      },
      face: { 0: facing, 2: facing },
    });
  }

  return kept;
}

function watches(group, kept) {
  for (const [x, y, z] of postPositions()) {
    if (kept.some(([kx, , kz]) => Math.hypot(kx - x, kz - z) < 0.5)) continue;

    put(group, levi(), [x, y, z], NORTH);
  }
}

// Middot 1:2: the man of the Temple Mount went round each watch, with
// torches burning before him.
function rounds(group) {
  const W = P.west - 21;
  const E = P.east + 21;
  const N = P.north + 21;
  const S = P.south - 21;
  const plan = (hours) => (during(hours, 19, 4.5) ? "round" : 0);

  const ish = put(group, levi("ishHarHabayit", { tunic: C.linen, cloak: C.tekhelet }), [W, 0, N]);

  hold(ish, "staff");
  walk(ish, {
    route: [[W, 0, N], [E, 0, N], [E, 0, S], [W, 0, S], [W, 0, N]],
    plan,
    hidden: true,
  });

  const lead = 3;
  const torch = put(group, levi("ishHarHabayit"), [W + lead, 0, N]);

  hold(torch, "torch");
  walk(torch, {
    route: [[W + lead, 0, N], [E, 0, N], [E, 0, S], [W, 0, S], [W, 0, N], [W + lead, 0, N]],
    plan,
    hidden: true,
  });
}

// The Kohen Gadol walks between the Ulam and the Mizbeach through the day
// (Yoma 1:2: when he wishes, he offers); at night his golden garments are
// in his chamber (Rambam, Klei HaMikdash 8:10).
function kohenGadolWalk(group) {
  const route = [
    MOKED,
    [XE - 100, YK, cz + 55.5],
    [HX + H.east + 9, YK, cz + 55.5],
    [HX + H.east + 9, YK, cz + 12],
    [HX + H.east + 9, YK, cz - 17],
    [HX + H.east + 17, YK, cz - 17],
    [HX + H.east + 17, YK, cz + 12],
  ];

  const figure = put(group, kohenGadol(), MOKED);

  walk(figure, {
    route,
    hidden: true,
    plan: (hours) =>
      during(hours, 6.5, 16.5) ? 3 + (Math.floor(hours * 6) % 4) : 0,
    face: { 3: SOUTH, 4: EAST, 5: NORTH, 6: -EAST },
  });
}

export function createPeople(scene) {
  const group = new THREE.Group();

  group.name = "people";
  scene.add(group);

  searchers(group);
  heichalOpener(group);
  watches(group, gatekeepers(group));
  rounds(group);
  kohenGadolWalk(group);

  // Kohanim at work: one sanctifying hands and feet at the Kiyor, one by
  // the Mizbeach's ramp.
  const kiyor = POSITIONS.kiyor;

  put(group, kohenHediot(), [kiyor.x, YK, kiyor.z - 4.5], NORTH);
  put(group, kohenHediot(), [POSITIONS.mizbeach.x - 11, YK, cz - 52], EAST);
}
