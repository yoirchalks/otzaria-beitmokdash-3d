import { TEMPLE_DIMENSIONS } from "../../constants.js";
import { part } from "../../layout/placement.js";
import { opinions } from "../../opinions.js";
import { blockOf, facing } from "../thirdTemple/boxes.js";

// Middot 2:5: the court was surrounded with a balcony, so that the women would
// see from above and the men from below. Its height, depth, brackets, rail and
// stairs are reconstruction.
const B = {
  height: 6,
  depth: 5,
  slab: 0.4,
  bracketSpacing: 4,
  rail: 1.7,
  stairWidth: 2.5,
  step: 0.5,
};

const { courtyardSize, chamberSize } = TEMPLE_DIMENSIONS;
const half = courtyardSize / 2;
// Between the corner chambers, and on the east up to the gateway's pillars.
const end = half - chamberSize;
const gateway = 7;

// Each runs from `from` to `to` along its wall, with its stair against the
// chamber at `stair`. The west wall is taken up by Nikanor's steps.
const SECTIONS = [
  { side: "north", from: -end, to: end, stair: -end },
  { side: "south", from: -end, to: end, stair: -end },
  { side: "east", from: gateway, to: end, stair: end, open: gateway },
  { side: "east", from: -end, to: -gateway, stair: -end, open: -gateway },
];

function createSection(
  parent,
  materials,
  { side, from, to, stair, open },
  bracketsOnly,
) {
  const { box } = facing(side, half);
  const { wood, carvedStone } = materials;
  const add = (material, ...at) => blockOf(parent, box(...at), material);
  const top = B.height;
  const under = top - B.slab;
  const edge = -B.depth;

  // Stone brackets out of the wall.
  const brackets = Math.round((to - from) / B.bracketSpacing);

  for (let i = 0; i <= brackets; i++) {
    const a = from + 0.3 + ((to - from - 0.6) * i) / brackets;

    add(carvedStone, edge + 0.8, 0, under - 0.5, under, a - 0.3, a + 0.3);
    add(carvedStone, edge + 2.6, 0, under - 1.1, under - 0.5, a - 0.3, a + 0.3);
  }

  if (bracketsOnly) return;

  add(wood, edge, 0, under, top, from, to);

  // The rail, leaving the head of the stair open.
  const atStart = stair === from;
  const r0 = atStart ? from + B.stairWidth : from;
  const r1 = atStart ? to : to - B.stairWidth;
  const posts = Math.round((r1 - r0) / 2);

  for (const y of [0.1, 1.05, B.rail - 0.15]) {
    add(wood, edge, edge + 0.12, top + y, top + y + 0.2, r0, r1);

    if (open === undefined) continue;

    // Across the end by the gateway.
    const a = Math.sign(open) * 0.12 + open;

    add(
      wood,
      edge,
      0,
      top + y,
      top + y + 0.2,
      Math.min(a, open),
      Math.max(a, open),
    );
  }

  for (let i = 0; i <= posts; i++) {
    const a = r0 + 0.1 + ((r1 - r0 - 0.2) * i) / posts;

    add(wood, edge - 0.02, edge + 0.18, top, top + B.rail, a - 0.1, a + 0.1);
  }

  // Steps up from the court.
  const s0 = atStart ? from : to - B.stairWidth;
  const steps = B.height / B.step;

  for (let i = 1; i < steps; i++) {
    const out = edge - (steps - i) * B.step;

    add(wood, out, out + B.step, 0, i * B.step, s0, s0 + B.stairWidth);
  }
}

// Sukkah 51b: the Rambam, a balcony around the court; Rashi, brackets jutting
// from the walls, on which boards are laid each year for the Simchat Beit
// HaShoevah. Under Rashi the brackets alone are shown, as through the year.
export function createBalcony(scene, materials) {
  opinions(scene, "gezuztra", (group, option) => {
    const balcony = part(group, "gezuztra");

    for (const section of SECTIONS) {
      createSection(balcony, materials, section, option === "rashi");
    }
  });
}
