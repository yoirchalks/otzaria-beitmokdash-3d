import { AZARAH as A } from "../buildings/azarah/dimensions.js";
import { STEP_TREADS } from "../buildings/heichal/base.js";
import { HEICHAL as H } from "../buildings/heichal/dimensions.js";
import { KEILIM as K } from "../buildings/heichal/keilim/dimensions.js";
import { MIZBEACH_BY_AMAH } from "../buildings/mizbeach/dimensions.js";
import { NIKANOR } from "../buildings/nikanor/dimensions.js";
import { TEMPLE_DIMENSIONS as T } from "../constants.js";
import { ELEVATIONS } from "../layout/elevations.js";
import { POSITIONS } from "../layout/positions.js";
import { PRECINCT_BOUNDS as P } from "../layout/precinctBounds.js";
import { chosenOpinion } from "../opinions.js";

// Where things are in the Second Temple, in the model's frame (+X east,
// +Z north, Y up), for the events' scripts. All follow the layout and the
// opinions chosen when the event starts.

export const NORTH = 0;
export const SOUTH = Math.PI;
export const EAST = Math.PI / 2;
export const WEST = -Math.PI / 2;

const AZ = POSITIONS.azarah;
const MZ = POSITIONS.mizbeach;
const HX = POSITIONS.heichal.x;

export const YK = ELEVATIONS.ezratKohanim;
export const YY = ELEVATIONS.ezratYisrael;
export const YN = ELEVATIONS.ezratNashim;
export const YH = ELEVATIONS.heichal;

// The Azarah's inner faces.
export const XE = AZ.x + A.east;
export const XW = AZ.x + A.west;
export const CZ = AZ.z;
export const ZN = CZ + A.depth / 2;
export const ZS = CZ - A.depth / 2;

// Between the Ezrat Yisrael and the Ezrat Kohanim.
export const KOHANIM_EDGE = XE - A.ezratYisraelDepth - 3;

// The Mizbeach.
export function mizbeach() {
  const M = MIZBEACH_BY_AMAH[chosenOpinion("mizbeachAmah")];
  const half = M.half;
  const top = YK + M.topHeight;
  const rampEnd = MZ.z - half + M.rampOverlap - M.rampGap;
  const rampFoot = rampEnd - M.rampLength;

  return {
    x: MZ.x,
    z: MZ.z,
    half,
    top,
    // On top, the kohanim's walkway inside the horns.
    walk: half - 2.5,
    rampFoot,
    rampEnd,
    sovev: YK + M.sovevHeight,
    // The ramp's east and west sides, as they go up (Yoma 4:5).
    up: MZ.x + 5,
    down: MZ.x - 5,
  };
}

// Points up the ramp on its line `x`, from the floor to the top.
export function rampUp(x) {
  const m = mizbeach();

  return [
    [x, YK, m.rampFoot - 1],
    [x, m.top, m.rampEnd],
    [x, m.top, m.z - m.walk],
  ];
}

export function rampDown(x) {
  return rampUp(x).reverse();
}

// The Ulam: its face, its steps (by the opinion chosen) and its floor.
const treads = () => STEP_TREADS[chosenOpinion("ulamSteps")];

export const ULAM_FACE = HX + H.east;

export function ulamStepsFoot() {
  return ULAM_FACE + treads().reduce((sum, tread) => sum + tread, 0);
}

// The floor's height at `x` between the Mizbeach and the Ulam.
export function floorBeforeUlam(x) {
  let edge = ULAM_FACE;

  for (const [i, tread] of treads().entries()) {
    if (x < edge + tread) return YH - i * H.stepRise;
    edge += tread;
  }

  return YK;
}

// A point between the Ulam and the Mizbeach, on the floor there.
export function beforeUlam(x, z = CZ) {
  return [x, floorBeforeUlam(x), z];
}

// From the Mizbeach's west up the steps and into the Ulam, on the axis.
export function upToUlam(z = CZ) {
  const foot = ulamStepsFoot();

  return [
    [foot + 1, YK, z],
    [ULAM_FACE + 0.5, YH, z],
    [HX + H.ulamWest + 2, YH, z],
  ];
}

// In the Heichal.
export const HEICHAL = {
  door: [HX + H.ulamWest, YH, CZ],
  inside: [HX + H.heichalEast - 2, YH, CZ],
  shulchan: [HX + K.at.shulchan.x, YH, CZ + K.at.shulchan.z],
  menorah: [HX + K.at.menorah.x, YH, CZ + K.at.menorah.z],
  goldenAltar: [HX + K.at.mizbeachHazahav.x, YH, CZ],
  // Yoma 5:1: the outer parochet open at the south, the inner at the north.
  outerParochet: HX + H.heichalWest,
  innerParochet: HX + H.kodeshEast,
  evenShetiyah: [HX + K.at.evenShetiyah.x, YH, CZ],
  halfWidth: H.interiorWidth / 2,
};

// From inside the Heichal to the Even HaShetiyah: between the two
// parochot to the north and back south (Yoma 5:1), or for R. Yossi
// through the one.
export function intoKodeshHakodashim() {
  const e = HEICHAL.evenShetiyah;
  const z = HEICHAL.halfWidth - 1;

  if (chosenOpinion("parochot") === "rabbiYossi") {
    return [[HEICHAL.outerParochet + 1, YH, CZ], [e[0] + 2.5, YH, CZ]];
  }

  const between = (HEICHAL.outerParochet + HEICHAL.innerParochet) / 2;

  return [
    [HEICHAL.outerParochet + 1.5, YH, CZ - z],
    [between, YH, CZ - z],
    [between, YH, CZ + z],
    [HEICHAL.innerParochet - 1.5, YH, CZ + z],
    [e[0] + 2.5, YH, CZ + 1],
  ];
}

// A chamber along the Azarah's walls, by the order chosen (Middot 5:3-4):
// its door inside the Azarah, and the middle of its roof.
export function chamber(id) {
  const c = A.chambersByOrder[chosenOpinion("chamberOrder")].find((x) => x.id === id);
  const sign = c.side === "north" ? 1 : -1;
  const x = XE - (c.from + c.to) / 2;
  const floor = YY + A.floorLevelAt((c.from + c.to) / 2);
  const face = CZ + sign * (A.depth / 2);

  return {
    door: [x, floor, face - sign * (c.inside + 1.5)],
    roof: [x, floor + (c.height ?? A.chamberHeight) + 1, face],
    side: c.side,
    // Facing into the Azarah from the door.
    inward: sign > 0 ? SOUTH : NORTH,
  };
}

// Beit HaMoked's wicket into the Azarah (Tamid 1:3).
export const MOKED = [XE - 100, YK, ZN - 9];

// The gates in the Azarah's south wall (Middot 1:4).
export function southGate(name) {
  const gate = A.southGates.find((g) => g.name === name);

  return XE - gate.fromEast;
}

// The gates in the Azarah's north wall (Middot 1:4).
export function northGate(name) {
  const gate = A.northGates.find((g) => g.name === name);

  return XE - gate.fromEast;
}

// The Nikanor gate, its fifteen steps and the Ezrat Nashim.
const NX = POSITIONS.nikanor.x;

export const NIKANOR_GATE = [NX - 1, YY, CZ];

export function nikanorStep(n, z = CZ) {
  // n = 0 at the top landing, 15 on the floor of the Ezrat Nashim.
  const r = NIKANOR.landingRadius + n * NIKANOR.stepDepth;

  return [NX + Math.sqrt(Math.max(r * r - (z - CZ) ** 2, 0)), YY - n * NIKANOR.stepHeight, z];
}

export const EZRAT_NASHIM = {
  x: POSITIONS.ezratNashim.x,
  west: NX,
  east: NX + T.courtyardSize,
  half: T.courtyardSize / 2,
  corner: T.chamberSize,
};

// The Ezrat Nashim's gate to the east (Sukkah 5:4: "the gate that goes
// out to the east"), and the mount's eastern gate beyond it.
export const EAST_GATE = [P.east - 1, YN, CZ];
export const SHUSHAN = [T.templeMountSize / 2 + 5, 0, CZ];

// Where the soreg and the hel let one down from the Ezrat Nashim's east
// gate to the mount (12 steps of half an amah).
export const BELOW_EAST_GATE = [P.east + 7, 0, CZ];

// A point on the ramp, at `x` across it and `z` along it.
export function onRamp(x, z) {
  const m = mizbeach();
  const u = Math.min(Math.max((z - (m.rampFoot - 1)) / (m.rampEnd - m.rampFoot + 1), 0), 1);

  return [x, YK + (m.top - YK) * u, z];
}

// The Levi'im's dukhan (see buildings/people/crowds.js).
export const DUKHAN_X = XE - A.ezratYisraelDepth - 1;

// A camera looking at `target` from `offset` away, in the model's frame.
export function view(target, offset) {
  return {
    target,
    position: target.map((v, i) => v + offset[i]),
  };
}

// `n` points in a row from `a` to `b`.
export function row(n, a, b) {
  return Array.from({ length: n }, (_, i) => {
    const u = n > 1 ? i / (n - 1) : 0.5;

    return a.map((v, k) => (typeof v === "number" ? v + (b[k] - v) * u : v));
  });
}

// `n` points round `centre` at radius `r`, from angle `start`.
export function ring(n, [x, y, z], r, start = 0) {
  return Array.from({ length: n }, (_, i) => {
    const a = start + (i / n) * Math.PI * 2;

    return [x + Math.sin(a) * r, y, z + Math.cos(a) * r];
  });
}

// The way to face from `a` toward `b`.
export const toward = (a, b) => Math.atan2(b[0] - a[0], b[2] - a[2]);
