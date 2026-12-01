// Local frame: origin at the centre of the Kiyor's base, on the Azarah
// floor (Ezrat Kohanim level).
export const KIYOR = {
  // Reconstruction: no source gives the Kiyor's size or shape. A bronze
  // basin on a pedestal, reachable by a kohen standing on the floor.
  pedestalRadius: 0.8,
  pedestalHeight: 2.2,
  basinRadius: 2,
  basinDepth: 1.2,
  basinWall: 0.12,

  // Yoma 3:10: Ben Katin made twelve spigots (dadim) for the Kiyor, where
  // it had had two, so twelve kohanim could wash at once.
  spigotCount: 12,
  spigotLength: 0.5,
  spigotRadius: 0.07,

  // Rambam: a mukheni (wheel) lowered the Kiyor into water at night so
  // its water would not become invalid by standing overnight (Yoma 3:10:
  // made by Ben Katin). Reconstruction: a pit of water beside the Kiyor,
  // to the south, and a wooden gantry spanning both, from which the Kiyor
  // is hoisted, moved over the pit and lowered into it.
  pitOffset: 7,
  pitRadius: 2.6,
  curbThickness: 0.45,
  curbHeight: 0.9,
  waterLevel: 0.5,

  frameHalfWidth: 3.2,
  frameHeight: 7.5,
  frameOverhang: 2.8,
  postSize: 0.35,
  railSize: 0.3,
  axleRadius: 0.18,
  wheelRadius: 1.2,
  wheelThickness: 0.2,
  chainRadius: 0.04,
};
