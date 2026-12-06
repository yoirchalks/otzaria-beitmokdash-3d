import { opinions } from "../../opinions.js";
import { KEILIM as HEICHAL_KEILIM } from "../heichal/keilim/dimensions.js";

// The First Temple's Aron depends on three disputes: its amah, its rings
// and whether it stood on the Even Shetiyah. Its poles press into the
// parochet, so the parochet follows the same three. Calls
// `build(group, { amah, rings, base, onStone })` for each combination.
export function firstAronOpinions(parent, build) {
  opinions(parent, "aronAmah", (measured, amah) => {
    opinions(measured, "aronRings", (ringed, rings) => {
      opinions(ringed, "firstAronStone", (group, stone) => {
        const onStone = stone === "rambam";
        const base = onStone ? HEICHAL_KEILIM.evenShetiyah.height : 0;

        build(group, { amah, rings, base, onStone });
      });
    });
  });
}
