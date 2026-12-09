import * as THREE from "three";
import { opinions } from "../../opinions.js";
import { ALTARS } from "../mishkan/altar.js";
import { MISHKAN as M } from "../mishkan/dimensions.js";
import { lamb } from "../props/animals.js";
import { place } from "../props/shapes.js";
import { byDay, colours, daytime, spread } from "./crowds.js";
import {
  EAST,
  NORTH,
  SOUTH,
  kohenGadol,
  kohenHediot,
  levi,
  moshe,
  put,
  woman,
  yisrael,
} from "./dress.js";
import { during, walk } from "./walking.js";

// The people of the Mishkan in the desert: Aharon and his sons at the
// service, Moshe camped before it, the Levi'im round it, and Israel
// bringing their offerings. Places, numbers and hours are reconstruction
// (see info/people.js). Ground level is 0; the court runs east-west.

const WEST = -EAST;
const court = M.court.length / 2;
const side = M.court.width / 2;

// Zevachim 6:3, as in the Temple: up the ramp by the right, round, and
// down by the left. The ramp is the altar's, by each opinion on its size.
function ramp(group) {
  opinions(group, "mishkanAltar", (own, option) => {
    const A = ALTARS[option].altar;
    const half = A.side / 2;
    const end = -half - A.karkovDepth - A.rampGap;
    const foot = end - A.rampLength - 0.5;
    const up = A.x + 0.6;
    const down = A.x - 0.6;
    const route = [
      [up, 0, foot],
      [up, A.height, end],
      [up, A.height, -half + 0.6],
      [down, A.height, -half + 0.6],
      [down, A.height, end],
      [down, 0, foot],
      [up, 0, foot],
    ];

    own.userData.skipBatching = true;
    spread(own, () => kohenHediot("mishkanKohen"), route, 2, daytime(6.2, 17));
  });
}

// Aharon, between the entrance of the tent and the altar. Out through the
// screen midway between two of its pillars, two amot apart.
function aharon(group) {
  const route = [
    [M.entranceX - 4, 0, 1],
    [M.entranceX + 2.5, 0, 1],
    [M.entranceX + 9, 0, 3],
    [M.mizbeach.x - 6, 0, 8.5],
    [M.mizbeach.x + 6, 0, 8.5],
  ];
  const figure = put(group, kohenGadol("aharon"), route[0]);

  walk(figure, {
    route,
    hidden: true,
    plan: (hours) =>
      during(hours, 6.5, 16.5) ? 1 + (Math.floor(hours * 5) % 4) : 0,
    face: { 1: EAST, 2: EAST, 3: SOUTH, 4: SOUTH },
  });
}

// Bamidbar 3:23, 29, 35: Gershon behind the Mishkan to the west, Kehat on
// its side to the south, Merari to the north; 1:53: the Levi'im keep its
// watch round it.
function leviim(group) {
  const out = 8;
  let n = 0;

  for (const z of [-15, -5, 5, 15]) {
    put(group, levi("mishkanLevi", colours(n++)), [-court - out, 0, z], EAST);
  }

  for (const x of [-40, -20, 0, 20, 40]) {
    put(group, levi("mishkanLevi", colours(n++)), [x, 0, -side - out], NORTH);
    put(group, levi("mishkanLevi", colours(n++)), [x, 0, side + out], SOUTH);
  }
}

// Vayikra 1:3: to the entrance of the Ohel Moed; Shemot 38:8: the women
// who gathered at the entrance of the Ohel Moed.
function israel(group) {
  const lane = 14;
  const inside = M.mizbeach.x + 11;
  const gap = court + 5;
  const route = [
    [court + 45, 0, lane],
    [gap, 0, lane],
    [gap, 0, 4],
    [inside, 0, 4],
    [inside, 0, -4],
    [gap, 0, -4],
    [gap, 0, -lane],
    [court + 45, 0, -lane],
    [court + 45, 0, lane],
  ];

  spread(
    group,
    (i) => (i % 3 === 2 ? woman(colours(i), "olah") : yisrael(colours(i), "oleh")),
    route,
    8,
    daytime(6.5, 16.5),
  );
}

export function createMishkanPeople(scene) {
  const group = new THREE.Group();

  group.name = "people";
  scene.add(group);

  ramp(group);
  aharon(group);
  leviim(group);
  israel(group);

  byDay(group, (day) => {
    // Bamidbar 3:38: Moshe, Aharon and his sons camped before the
    // Mishkan, to the east.
    put(day, moshe(), [court + 22, 0, -3], WEST);

    // One of Aharon's sons at the Kiyor, one slaughtering on the north of
    // the altar (Vayikra 1:11).
    put(day, kohenHediot("mishkanKohen"), [M.kiyor.x, 0, M.kiyor.z - 3], NORTH);
    put(day, kohenHediot("mishkanKohen"), [M.mizbeach.x - 2, 0, 11], SOUTH);
    place(day, lamb, [M.mizbeach.x + 1, 0, 11], WEST);

    for (const [x, z] of [[court + 18, 16], [court + 19.5, 18], [court + 17, 19], [court + 18, -17], [court + 20, -19]]) {
      put(day, woman(colours(Math.round(x + z)), "olah"), [x, 0, z], WEST);
    }
  });
}
