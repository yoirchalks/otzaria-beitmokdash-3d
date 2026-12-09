import * as THREE from "three";
import {
  ALTAR,
  COURTS,
  HOUSE,
  KIYOR,
  LEVELS,
  PLATFORM,
  STEP,
} from "../firstTemple/dimensions.js";
import { lamb } from "../props/animals.js";
import { place } from "../props/shapes.js";
import { byDay, colours, daytime, spread } from "./crowds.js";
import { C } from "./figure.js";
import { playChatzotzrah, playKinor, playNevel, playTziltzal } from "./music.js";
import {
  EAST,
  NORTH,
  SOUTH,
  kohenGadol,
  kohenHediot,
  levi,
  put,
  woman,
  yisrael,
} from "./dress.js";
import { during, walk } from "./walking.js";

// The people of Shlomo's house: kohanim at the altar, Levi'im singing east
// of it and keeping the gates, and Israel in the outer court. Places,
// numbers and hours are reconstruction (see info/people.js).

const WEST = -EAST;
const YI = LEVELS.inner;
const YO = LEVELS.outer;
const { inner, outer, wall, gate } = COURTS;

// Up the ramp on the south by the right, round, and down by the left
// (Zevachim 6:3). The ramp is the Second Temple's (see mizbeach/ramp.js).
function ramp(group) {
  const end = ALTAR.z - ALTAR.half + ALTAR.rampOverlap - ALTAR.rampGap;
  const foot = end - ALTAR.rampLength - 1;
  const top = YI + ALTAR.topHeight;
  const up = ALTAR.x + 5;
  const down = ALTAR.x - 5;
  const route = [
    [up, YI, foot],
    [up, top, end],
    [up, top, end + 2.5],
    [down, top, end + 2.5],
    [down, top, end],
    [down, YI, foot],
    [up, YI, foot],
  ];

  spread(group, () => kohenHediot("firstKohen"), route, 4, daytime(6.2, 17));
}

// The Kohen Gadol, between the foot of the Ulam's steps and the altar.
function kohenGadolWalk(group) {
  const x0 = HOUSE.east + HOUSE.ulamLanding + (HOUSE.ulamSteps - 1) * STEP + 1.5;
  const x1 = ALTAR.x - ALTAR.half - 5;
  const route = [
    [x0, YI, 12],
    [x0, YI, -8],
    [x1, YI, -8],
    [x1, YI, 12],
  ];
  const figure = put(group, kohenGadol(), route[0]);

  walk(figure, {
    route,
    plan: (hours) => (during(hours, 6.5, 16.5) ? Math.floor(hours * 6) % 4 : 0),
    face: { 0: SOUTH, 1: EAST, 2: NORTH, 3: WEST },
  });
}

// I Divrei HaYamim 26:17: to the east six Levi'im, to the north four a
// day, to the south four a day; at the outer court's gates.
function gatekeepers(group) {
  const out = wall + 1 + (YO / STEP) * STEP + 1;
  const beside = gate.half + gate.pier;
  let n = 0;

  for (const dz of [-2, 0, 2]) {
    for (const s of [-1, 1]) {
      put(group, levi("firstLevi", colours(n++)), [outer.east + out, 0, s * (beside + 1.5 + dz / 2 + 1)], EAST);
    }
  }

  for (const s of [-1, 1]) {
    for (const dx of [beside + 1.5, beside + 3.5]) {
      for (const sx of [-1, 1]) {
        put(
          group,
          levi("firstLevi", colours(n++)),
          [gate.northX + sx * dx, 0, s * (outer.half + out)],
          s > 0 ? NORTH : SOUTH,
        );
      }
    }
  }
}

// II Divrei HaYamim 5:12: the Levi'im who sang, dressed in linen, with
// cymbals, harps and kinorot, stood east of the altar, and with them
// kohanim sounding trumpets.
function singers(day) {
  const x = ALTAR.x + ALTAR.half + 4;
  const clear = PLATFORM.side / 2 + 2;

  for (let i = 0; i < 12; i++) {
    const z = ALTAR.z - 12 + i * 2.6;

    if (Math.abs(z - PLATFORM.z) < clear) continue;

    const figure = levi("firstLevi", { tunic: C.linen, cloak: C.cloths[2] });

    if (i === 5) playTziltzal(figure);
    else if (i % 3 === 0) playNevel(figure);
    else if (i % 3 === 2) playKinor(figure);

    put(day, figure, [x, YI, z], WEST);
  }

  for (const z of [-18, -13, -8, 5, 9]) {
    const figure = kohenHediot("firstKohen");

    playChatzotzrah(figure);
    put(day, figure, [x + 3, YI, ALTAR.z + 7 + z], WEST);
  }
}

// Israel in the outer court, before the inner court's gate, and coming up
// to it by the eastern gate (Devarim 16:16; 31:12).
function israel(group, day) {
  const before = inner.east + wall + 1 + ((YI - YO) / STEP) * STEP + 2;
  // The gate's steps, from their foot up to the threshold (see courts.js).
  const top = outer.east + wall + 1;
  const foot = top + (YO / STEP) * STEP;
  const route = [
    [outer.east + 30, 0, 2],
    [foot, 0, 2],
    [top, YO, 2],
    [outer.east - 1, YO, 2],
    [before, YO, 2],
    [before, YO, -2],
    [outer.east - 1, YO, -2],
    [top, YO, -2],
    [foot, 0, -2],
    [outer.east + 30, 0, -2],
    [outer.east + 30, 0, 2],
  ];

  spread(
    group,
    (i) => (i % 3 === 2 ? woman(colours(i), "olah") : yisrael(colours(i), "oleh")),
    route,
    10,
    daytime(6.5, 16.5),
  );

  let n = 0;

  for (const s of [-1, 1]) {
    for (let row = 0; row < 3; row++) {
      for (let k = 0; k < 5; k++) {
        const x = before + 6 + row * 3 + (k % 2);
        const z = s * (8 + k * 3);
        const person = n % 4 === 3 ? woman(colours(n), "olah") : yisrael(colours(n), "oleh");

        n++;
        put(day, person, [x, YO, z], WEST);
      }
    }
  }
}

export function createFirstTemplePeople(scene) {
  const group = new THREE.Group();

  group.name = "people";
  scene.add(group);

  ramp(group);
  kohenGadolWalk(group);
  gatekeepers(group);

  byDay(group, (day) => {
    singers(day);
    israel(group, day);

    // A kohen at the Kiyor, and one slaughtering north of the altar.
    put(day, kohenHediot("firstKohen"), [KIYOR.x, YI, KIYOR.z - 4.5], NORTH);
    put(day, kohenHediot("firstKohen"), [ALTAR.x - 4, YI, ALTAR.z + ALTAR.half + 6], SOUTH);
    place(day, lamb, [ALTAR.x - 1, YI, ALTAR.z + ALTAR.half + 6], WEST);
  });
}
