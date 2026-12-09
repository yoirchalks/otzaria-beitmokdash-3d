import { HEICHAL as H } from "../buildings/heichal/dimensions.js";
import { POSITIONS } from "../layout/positions.js";
import { bazichim, instrument, kohen, leviOf, loaf, seder } from "./cast.js";
import {
  CZ,
  DUKHAN_X,
  EAST,
  HEICHAL,
  NORTH,
  SOUTH,
  WEST,
  YH,
  YK,
  mizbeach,
  rampUp,
  ring,
  row,
  upToUlam,
  view,
} from "./places.js";

// Shabbat: the lechem hapanim taken out and set anew, and the mishmar that
// goes out and the one that comes in, in the order of Mishnah Menachot
// 11:7 and Sukkah 5:7-8. Who stands where, the paths and the hours are
// reconstruction.

const HX = POSITIONS.heichal.x;
// Menachot 11:7: the two tables in the Ulam (see heichal/keilim/ulam.js):
// marble to the south, gold to the north.
const TABLE_X = HX + H.ulamWest + 2;
const MARBLE = [TABLE_X, YH, CZ - (H.heichalDoorWidth / 2 + 3)];
const GOLD = [TABLE_X, YH, CZ + (H.heichalDoorWidth / 2 + 3)];
const TABLE_TOP = 1.5;

const steps = [
  {
    id: "shir",
    seconds: 18,
    hours: [10, 10.2],
    title: "מזמור שיר ליום השבת",
    text: "בשבת הלויים אומרים על הדוכן: מזמור שיר ליום השבת. שני שולחנות באולם מבפנים, על פתח הבית – אחד של שיש ואחד של זהב: על של שיש נותנים את לחם הפנים בכניסתו, ועל של זהב ביציאתו, שמעלים בקודש ולא מורידים.",
    sources: [
      ["בשבת היו אומרים, מזמור שיר ליום השבת", "תמיד ז:ד"],
      [
        "שני שלחנות היו באולם מבפנים על פתח הבית, אחד של שיש ואחד של זהב. על של שיש נותנים לחם הפנים בכניסתו, ועל של זהב ביציאתו, שמעלין בקדש ולא מורידין",
        "מנחות יא:ז",
      ],
    ],
    reconstruction: ["השיש לדרום הפתח והזהב לצפונו", "השעה"],
    view: view([TABLE_X, YH, CZ], [26, 10, -22]),
  },
  {
    id: "kenisah",
    seconds: 26,
    hours: [10.2, 10.5],
    title: "המכניסים והמוציאים",
    text: "ארבעה כהנים נכנסים – שניים בידם שני הסדרים ושניים בידם שני הבזיכים – וארבעה מקדימים לפניהם, שניים ליטול שני סדרים ושניים ליטול שני בזיכים. המכניסים עומדים בצפון ופניהם לדרום, והמוציאים בדרום ופניהם לצפון; אלו מושכים ואלו מניחים, וטפחו של זה כנגד טפחו של זה – ״לפני תמיד״.",
    sources: [
      [
        "ארבעה כהנים נכנסין, שנים בידם שני סדרים, ושנים בידם שני בזיכים. וארבעה מקדימין לפניהם, שנים לטל שני סדרים, ושנים לטל שני בזיכים. המכניסים עומדים בצפון, ופניהם לדרום. המוציאין עומדים בדרום, ופניהם לצפון. אלו מושכין ואלו מניחין, וטפחו של זה כנגד טפחו של זה, שנאמר לפני תמיד",
        "מנחות יא:ז",
      ],
      ["רבי יוסי אומר, אפלו אלו נוטלין ואלו מניחין, אף זו היתה תמיד", "מנחות יא:ז"],
    ],
    view: view(HEICHAL.shulchan, [10, 9, -12]),
  },
  {
    id: "yetziah",
    seconds: 24,
    hours: [10.5, 10.8],
    title: "על השולחן של זהב, והבזיכים",
    text: "יוצאים ונותנים את הלחם הישן על השולחן של זהב שבאולם. מקטירים את הבזיכים על המזבח, והחלות מתחלקות לכהנים.",
    sources: [
      [
        "יצאו ונתנו על השלחן של זהב שהיה באולם. הקטירו הבזיכין, והחלות מתחלקות לכהנים",
        "מנחות יא:ז",
      ],
    ],
    view: view(GOLD, [24, 10, 18]),
  },
  {
    id: "chalukah",
    seconds: 22,
    hours: [11, 11.3],
    title: "חלוקת לחם הפנים",
    text: "המשמר הנכנס והמשמר היוצא חולקים את החלות: הנכנס נוטל שש והיוצא נוטל שש. הנכנסים חולקים בצפון והיוצאים בדרום. בלגה לעולם חולקת בדרום, וטבעתה קבועה וחלונה סתומה.",
    sources: [
      [
        "ובשאר ימות השנה, הנכנס נוטל שש, והיוצא נוטל שש. רבי יהודה אומר, הנכנס נוטל שבע, והיוצא נוטל חמש. הנכנסין חולקין בצפון, והיוצאין בדרום. בלגה לעולם חולקת בדרום, וטבעתה קבועה, וחלונה סתומה",
        "סוכה ה:ח",
      ],
    ],
    reconstruction: ["מקום החלוקה בעזרה, לצפון האולם ולדרומו"],
    view: view([HX + H.east + 14, YK, CZ], [55, 40, -10]),
  },
];

function build({ T, E, end, actor, thing, sound }) {
  // Tamid 7:4: the psalm for the Shabbat day, from the dukhan.
  sound("song", T.shir, E.shir);

  const m = mizbeach();
  const [sx, , sz] = HEICHAL.shulchan;
  const along = [-1.8, -0.6, 0.6, 1.8];
  // Menachot 11:7: two with the sedarim, two with the bazichim.
  const held = [bazichim, seder, seder, bazichim];
  const out = [...upToUlam(CZ)].reverse();

  // The new bread waiting on the marble table, the old one coming to the gold.
  for (const dz of [-0.45, 0.45]) {
    thing((g) => g.add(seder()), [MARBLE[0], YH + TABLE_TOP, MARBLE[2] + dz], { to: T.kenisah + 3 });
    thing((g) => g.add(seder()), [GOLD[0], YH + TABLE_TOP, GOLD[2] + dz], { from: T.yetziah + 9 });
  }

  // The four who take out go first, to the south of the table, facing north.
  along.forEach((dx, i) => {
    const at = [sx + dx, YH, sz - 1.6];
    const a = actor(kohen(), [TABLE_X + 3, YH, CZ - 2 + i], WEST)
      .show(T.shir, E.yetziah)
      .at(T.kenisah + 1 + i * 0.3)
      .go([HEICHAL.inside, at], { until: T.kenisah + 10 })
      .turn(NORTH)
      .pose(T.kenisah + 13, T.kenisah + 17, "carry")
      .hold(T.kenisah + 15, T.yetziah + 9, held[i](), { both: true });

    if (held[i] === seder) {
      a.at(T.yetziah + 1 + i * 0.3)
        .go([HEICHAL.inside, [GOLD[0] - 1.5, YH, GOLD[2] - 1 + i * 0.6]], { until: T.yetziah + 8 })
        .turn(EAST)
        .pose(T.yetziah + 8, T.yetziah + 9.5, "carry");
    } else {
      // The bazichim, out to the Mizbeach and onto the fire.
      a.at(T.yetziah + 1 + i * 0.3)
        .go([HEICHAL.inside, ...out, [m.x - m.half - 3, YK, CZ - 10], [m.up, YK, m.rampFoot - 1], ...rampUp(m.up - i).slice(1)], {
          until: E.yetziah - 4,
        })
        .turn(NORTH)
        .pose(E.yetziah - 4, E.yetziah - 1, "pour");
    }
  });

  // The four who bring in, from the marble table, to its north, facing south.
  along.forEach((dx, i) => {
    const at = [sx + dx, YH, sz + 1.6];

    actor(kohen(), [MARBLE[0] + 1.5, YH, MARBLE[2] - 1 + i * 0.6], WEST)
      .show(T.shir, E.yetziah)
      .at(T.kenisah + 3)
      .go([[TABLE_X + 3, YH, CZ + 2], HEICHAL.inside, at], { until: T.kenisah + 12 })
      .turn(SOUTH)
      .pose(T.kenisah + 13, T.kenisah + 16, "carry")
      .hold(T.kenisah + 3, T.kenisah + 15, held[i](), { both: true })
      .at(T.yetziah + 2)
      .go([HEICHAL.inside, [TABLE_X + 4, YH, CZ + 3 - i * 2]], { until: E.yetziah - 2 })
      .turn(EAST);
  });

  // Sukkah 5:8: the mishmar coming in divides in the north, the one going
  // out in the south; each takes six.
  for (const [side, n] of [
    [1, 12],
    [-1, 12],
  ]) {
    const centre = [HX + H.east + 18, YK, CZ + side * 26];

    actor(kohen(), centre, side > 0 ? SOUTH : NORTH)
      .show(T.chalukah, end)
      .pose(T.chalukah + 3, T.chalukah + 12, "carry");

    ring(n, centre, 4.5).forEach((at, i) => {
      actor(kohen(), at, Math.atan2(centre[0] - at[0], centre[2] - at[2]))
        .show(T.chalukah, end)
        .hold(T.chalukah + 4 + i * 0.6, end, loaf());
    });
  }

  // Tamid 7:4: the Levi'im on the dukhan.
  row(12, [DUKHAN_X, YK, CZ - 16.5], [DUKHAN_X, YK, CZ + 16.5]).forEach((at, i) => {
    const a = actor(leviOf(i), at, EAST).show(T.shir, end);

    if (i % 4 !== 1) a.hold(T.shir, end, instrument(i % 3 ? "lyre" : "harp"), { both: true });
  });
}

export const shabbat = {
  id: "shabbat",
  group: "עבודת יום יום",
  label: "לחם הפנים וחילוף המשמרות בשבת",
  steps,
  build,
};
