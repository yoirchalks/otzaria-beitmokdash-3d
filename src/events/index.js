import { bikkurim } from "./bikkurim.js";
import { hakhel } from "./hakhel.js";
import { pesach } from "./pesach.js";
import { shabbat } from "./shabbat.js";
import { sukkot } from "./sukkot.js";
import { tamid } from "./tamid.js";
import { yomKippur } from "./yomKippur.js";

// The events the Second Temple can play (see ui/events.js and stage.js),
// grouped in the drop-down by `group`.
export const SECOND_TEMPLE_EVENTS = [tamid, shabbat, yomKippur, pesach, bikkurim, sukkot, hakhel];
