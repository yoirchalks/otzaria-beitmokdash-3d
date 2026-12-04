// Info panel entries for the Third Temple (see catalog.js for the format).
// The model follows Rashi on Yechezkel as the Tosafot Yom Tov works him out in
// Tzurat Beit HaMikdash, cited here by its sections.
import { COURTS } from "./courts.js";
import { GATES } from "./gates.js";
import { HOUSE } from "./house.js";
import { KEILIM } from "./keilim.js";
import { MOUNT } from "./mount.js";

const UNCERTAIN = [
  "מה שמפרש אדם בהם לפי סברא אין לסמוך עליהם, והשאר יהיה מונח במקומו עד שיבא אליהו",
  "רד״ק, יחזקאל מ:יג",
];

export const THIRD_TEMPLE_CATALOG = {
  thirdTemple: {
    name: "בית המקדש השלישי",
    sources: [
      [
        "הגד את בית ישראל את הבית ויכלמו מעונותיהם, ומדדו את תכנית",
        "יחזקאל מג:י",
      ],
      UNCERTAIN,
    ],
    reconstruction: [
      "הדגם הולך בשיטת רש״י, כפי שסידרה בעל תוספות יום טוב בספרו צורת בית המקדש",
    ],
  },

  ...MOUNT,
  ...COURTS,
  ...GATES,
  ...HOUSE,
  ...KEILIM,
};
