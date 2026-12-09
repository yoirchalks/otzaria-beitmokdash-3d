import * as THREE from "three";
import { followDay } from "../../dailySchedule.js";
import { ELEVATIONS } from "../../layout/elevations.js";
import { mergeStaticMeshes } from "../../scene/mergeStaticMeshes.js";
import { POSITIONS } from "../../layout/positions.js";
import { PRECINCT_BOUNDS as P } from "../../layout/precinctBounds.js";
import { chosenOpinion } from "../../opinions.js";
import { AZARAH as A } from "../azarah/dimensions.js";
import { MIZBEACH_BY_AMAH } from "../mizbeach/dimensions.js";
import { lamb } from "../props/animals.js";
import { place } from "../props/shapes.js";
import { CHULDAH } from "../templeMount/chuldah/dimensions.js";
import { C } from "./figure.js";
import {
  EAST,
  kohenHediot,
  levi,
  put,
  woman,
  yisrael,
} from "./dress.js";
import { playChatzotzrah, playKinor, playNevel, playTziltzal } from "./music.js";
import { during, lengthOf, startAlong, walk } from "./walking.js";

// The many at the service: kohanim going up the Mizbeach and slaughtering
// at the rings, Levi'im singing on the dukhan, the Yisraelim of the
// ma'amad, women in the Ezrat Nashim, and those coming up to the mount.
// Their number, places and hours are reconstruction (see info/people.js).

const AZ = POSITIONS.azarah;
const MZ = POSITIONS.mizbeach;
const XE = AZ.x + A.east;
const cz = AZ.z;
const YK = ELEVATIONS.ezratKohanim;
const YY = ELEVATIONS.ezratYisrael;
const YN = ELEVATIONS.ezratNashim;

const WEST = -EAST;

// The clothes of each, in turn, so that a crowd is not all alike.
export function colours(i) {
  const { cloths } = C;

  return {
    tunic: cloths[(i * 3) % cloths.length],
    cloak: cloths[(i * 5 + 2) % cloths.length],
    robe: cloths[(i * 3 + 1) % cloths.length],
    mantle: cloths[(i * 5 + 4) % cloths.length],
  };
}

// Walking one route, spread evenly round it.
export function spread(group, make, route, count, plan) {
  const length = lengthOf(route);

  for (let i = 0; i < count; i++) {
    const own = startAlong(route, (length * i) / count);
    const figure = put(group, make(i), own[0].map((v) => (typeof v === "function" ? v() : v)));

    walk(figure, { route: own, plan, hidden: true });
  }
}

export const daytime = (from, to) => (hours) => (during(hours, from, to) ? "round" : 0);

// Zevachim 6:3: all who go up to the Mizbeach go up by the right, go
// round, and come down by the left. The ramp follows the Mizbeach's
// height in the amah chosen for it.
function ramp(group) {
  const M = MIZBEACH_BY_AMAH.rabbiMeir;
  const top = () => YK + MIZBEACH_BY_AMAH[chosenOpinion("mizbeachAmah")].topHeight;
  const end = MZ.z - M.half + M.rampOverlap - M.rampGap;
  const foot = end - M.rampLength - 1;
  const up = MZ.x + 5;
  const down = MZ.x - 5;
  const route = [
    [up, YK, foot],
    [up, top, end],
    [up, top, end + 2.5],
    [down, top, end + 2.5],
    [down, top, end],
    [down, YK, foot],
    [up, YK, foot],
  ];

  spread(group, () => kohenHediot(), route, 5, daytime(6.2, 17));
}

// Middot 3:5: the rings north of the Mizbeach, where they slaughtered.
function slaughter(group) {
  const from = MZ.z + 16 + 8;

  [3, 10, 17].forEach((dz, i) => {
    for (const side of [-1, 1]) {
      put(group, kohenHediot(), [MZ.x + side * 14, YK, from + dz], side > 0 ? WEST : EAST);
    }

    place(group, lamb, [MZ.x + (i % 2 ? 10 : -10), YK, from + dz + 1.5], i % 2 ? EAST : WEST);
  });
}

// The dukhan, on the step between the Ezrat Yisrael and the Ezrat Kohanim
// (Middot 2:6; Bartenura there). Arachin 2:6: no fewer than twelve Levi'im
// stood on it, and sang by mouth; Rambam, Klei HaMikdash 3:3-4: others
// stood there playing, not counted among the twelve, on no fewer than two
// nevalim and nine kinorot (Arachin 2:3, 2:5), and one tziltzal. Tamid 7:3:
// Ben Arza struck the tziltzal, and two kohanim with silver trumpets stood
// beside him, one on his right and one on his left.
function dukhan(group) {
  const top = XE - A.ezratYisraelDepth;
  const front = top + A.dukhanDepth - 0.6;
  const back = top + 1;
  const sides = (i) => (i % 2 ? 1 : -1) * (3.6 + Math.floor(i / 2) * 2.6);

  for (let i = 0; i < 12; i++) {
    put(group, levi("levi", colours(i)), [front, YK, cz + sides(i)], EAST);
  }

  // Behind the singers, in the gaps between them, so they are seen.
  for (let i = 0; i < 11; i++) {
    const player = levi("levi", colours(i + 5));

    (i < 2 ? playNevel : playKinor)(player);
    put(group, player, [back, YK, cz + sides(i) + Math.sign(sides(i)) * 1.3], EAST);
  }

  const benArza = levi("benArza", { tunic: C.linen, cloak: C.cloths[5] });

  playTziltzal(benArza);
  put(group, benArza, [front, YK, cz], EAST);

  for (const side of [-1, 1]) {
    const kohen = kohenHediot();

    playChatzotzrah(kohen);
    put(group, kohen, [front - 0.4, YK, cz + side * 1.7], EAST);
  }
}

// Taanit 4:2: the ma'amad of Yisraelim stood over the offering. In two
// rows in the Ezrat Yisrael, clear of the way in from Nikanor and of the
// two chambers beside it (nikanor/rooms.js, 16 to 28 amot out).
function maamad(group) {
  let n = 0;

  for (const x of [XE - 5, XE - 2.5]) {
    for (const side of [-1, 1]) {
      for (const dz of [7, 10, 13, 31, 34, 37]) {
        put(group, yisrael(colours(n++)), [x, YY, cz + side * dz], WEST);
      }
    }
  }
}

// Women in the Ezrat Nashim, in small groups, looking west to the Azarah.
function ezratNashim(group) {
  const spots = [
    [40, 9], [42, 11], [38, 12],
    [55, -10], [57, -13], [53, -14],
    [70, 16], [72, 19], [68, 20],
    [48, -22], [50, -25],
    [80, -8], [82, -11], [78, 8],
  ];

  spots.forEach(([dx, dz], i) => {
    const x = POSITIONS.ezratNashim.x - 56.5 + dx;

    put(group, woman(colours(i)), [x, YN, cz + dz], WEST);
  });
}

// Middot 2:2: all who come to the Temple Mount come in by the right, go
// round, and go out by the left. Up from the plaza by the eastern Chuldah
// passage, into the Ezrat Nashim and out, round the precinct by the north
// and west, and down by the western passage.
function pilgrims(group) {
  const C_ = CHULDAH;
  const deep = -C_.drop;
  const plaza = C_.wallOuter - 8;
  const [west, east] = [-70, 70];
  const E = P.east + 21;
  // Clear of the stairs that come down from Beit HaMoked's gate.
  const N = P.north + 26;
  const W = P.west - 21;
  const S = P.south - 33;
  // The Hel's twelve steps up to the Ezrat Nashim (hel/stairs.js).
  const stairs = P.east + 12 * 0.5;
  const route = [
    [west, deep, plaza],
    [east, deep, plaza],
    [east, deep, C_.stairsStartZ],
    [east, 0, C_.exitZ],
    [east, 0, -140],
    [E, 0, -140],
    [E, 0, cz + 2],
    [stairs + 1, 0, cz + 2],
    [stairs, 0, cz + 2],
    [P.east, YN, cz + 2],
    [P.east - 0.5, YN, cz + 2],
    [POSITIONS.ezratNashim.x - 20, YN, cz + 2],
    [POSITIONS.ezratNashim.x - 20, YN, cz - 2],
    [P.east - 0.5, YN, cz - 2],
    [P.east, YN, cz - 2],
    [stairs, 0, cz - 2],
    [stairs + 1, 0, cz - 2],
    [E - 3, 0, cz - 2],
    [E - 3, 0, N],
    [W, 0, N],
    [W, 0, S],
    [west, 0, S],
    [west, 0, C_.exitZ],
    [west, deep, C_.stairsStartZ],
    [west, deep, plaza],
  ];

  spread(
    group,
    (i) => (i % 3 === 2 ? woman(colours(i)) : yisrael(colours(i))),
    route,
    14,
    daytime(6.5, 16.5),
  );
}

// Those who stand in the courts only by day, in one group shown from
// morning to evening, its still meshes merged on their own.
export function byDay(parent, fill) {
  const group = new THREE.Group();

  parent.add(group);
  fill(group);
  mergeStaticMeshes(group);
  followDay(group, (hours) => {
    group.visible = during(hours, 6, 18);
  });

  return group;
}

export function createCrowds(group) {
  ramp(group);
  pilgrims(group);

  byDay(group, (day) => {
    slaughter(day);
    dukhan(day);
    maamad(day);
    ezratNashim(day);
  });
}
