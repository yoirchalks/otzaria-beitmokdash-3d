import { opinions } from "../../opinions.js";
import { createBlock } from "../../buildingBlocks.js";
import { HEICHAL as H } from "./dimensions.js";

// Middot 3:6: twelve steps, each half an amah high. Their treads, from the
// top down: the Rambam (Beit HaBechirah 6:4), half an amah each; the Tanna
// Kamma as the Bartenura reads him, an amah each, with landings (revadim)
// of three after the third and the fifth from the bottom and the top one
// four, up to the Ulam; R. Yehuda, the top one five.
export const STEP_TREADS = {
  rambam: Array(H.stepCount).fill(H.stepTread),
  tannaKamma: [4, 1, 1, 1, 1, 3, 1, 1, 3, 1, 1, 1],
  rabbiYehuda: [5, 1, 1, 1, 1, 3, 1, 1, 3, 1, 1, 1],
};

// The solid platform under the Ulam, raising its floor above the Azarah, and
// the twelve steps up to it. Under the Heichal it is part of the body.
export function createHeichalBase(scene, materials) {
  const b = H.baseHeight;

  // Under the Ulam, including the back wall of its wings.
  const ulamBaseWest = H.ulamWest - H.ulamBackWallThickness;

  createBlock(
    scene,
    H.east - ulamBaseWest,
    b,
    H.ulamWidth,
    (ulamBaseWest + H.east) / 2,
    -b / 2,
    0,
    materials.stone,
  );

  // Steps, descending east from the Ulam, by each opinion.
  opinions(scene, "ulamSteps", (group, option) => {
    let x = H.east;

    STEP_TREADS[option].forEach((tread, i) => {
      const height = b - i * H.stepRise;

      createBlock(
        group,
        tread,
        height,
        H.stepsWidth,
        x + tread / 2,
        -b + height / 2,
        0,
        materials.carvedStone,
      );
      x += tread;
    });
  });
}
