import { C } from "../buildings/people/figure.js";
import { P } from "../buildings/props/materials.js";
import { POSITIONS } from "../layout/positions.js";
import { basket, crownedOx, flute, instrument, kohen, leviOf, yisraelOf } from "./cast.js";
import {
  BELOW_EAST_GATE,
  CZ,
  DUKHAN_X,
  EAST,
  EAST_GATE,
  EZRAT_NASHIM as EN,
  NIKANOR_GATE,
  NORTH,
  SOUTH,
  WEST,
  XE,
  YK,
  YN,
  YY,
  ZN,
  mizbeach,
  nikanorStep,
  view,
} from "./places.js";

// The first fruits brought to the Mikdash, in the order of Mishnah
// Bikkurim 3. The procession is shown from where it comes up onto the
// Temple Mount by the Chuldah gates. How many come, who stands where, the
// paths and the hours are reconstruction.

// Just north of where the eastern Chuldah passage comes up on the mount
// (see templeMount/chuldah), and the way east of the soreg to its opening
// below the Ezrat Nashim's gate.
const CHULDAH_EXIT = [70, 0, -140];
const ROUND_SOREG = (z) => [
  [150, 0, -20],
  [150, 0, z],
];
const NX = POSITIONS.nikanor.x;

const steps = [
  {
    id: "olim",
    seconds: 26,
    hours: [7.5, 8],
    title: "העולים לבכורים",
    text: "כל העיירות שבמעמד מתכנסות לעיר של מעמד ולנות ברחובה; ולמשכים הממונה אומר: קומו ונעלה ציון אל בית ה׳ אלהינו. השור הולך לפניהם, קרניו מצופות זהב ועטרת של זית בראשו, והחליל מכה לפניהם עד שמגיעים להר הבית. הגיעו להר הבית – אפילו אגריפס המלך נוטל הסל על כתפו ונכנס.",
    sources: [
      [
        "כל העירות שבמעמד מתכנסות לעיר של מעמד, ולנין ברחובה של עיר... ולמשכים, היה הממנה אומר, קומו ונעלה ציון אל בית ה' אלהינו",
        "ביכורים ג:ב",
      ],
      [
        "והשור הולך לפניהם, וקרניו מצפות זהב, ועטרת של זית בראשו. החליל מכה לפניהם",
        "ביכורים ג:ג",
      ],
      [
        "החליל מכה לפניהם עד שמגיעין להר הבית. הגיעו להר הבית, אפלו אגריפס המלך נוטל הסל על כתפו ונכנס, עד שמגיע לעזרה",
        "ביכורים ג:ד",
      ],
    ],
    reconstruction: ["העולים באים בשערי חולדה", "מספר העולים", "השעה"],
    view: view([125, 0, -50], [-90, 60, -90]),
  },
  {
    id: "azarah",
    seconds: 26,
    hours: [8, 8.3],
    title: "ארוממך ה׳ כי דליתני",
    text: "נכנסים דרך עזרת נשים ועולים במעלות לשער ניקנור. הגיעו לעזרה – הלויים מדברים בשיר: ארוממך ה׳ כי דליתני ולא שמחת אויבי לי. הגוזלות שעל גבי הסלים עולות עולות, ומה שבידיהם נותנים לכהנים.",
    sources: [
      [
        "הגיע לעזרה ודברו הלוים בשיר, ארוממך ה' כי דליתני ולא שמחת איבי לי",
        "ביכורים ג:ד",
      ],
      ["הגוזלות שעל גבי הסלים, היו עולות. ומה שבידם, נותנים לכהנים", "ביכורים ג:ה"],
    ],
    reconstruction: ["הדרך דרך עזרת נשים", "הגוזלות נמסרים לכהנים בשער ניקנור"],
    view: view([NX - 4, YY, CZ], [55, 28, -55]),
  },
  {
    id: "mikra",
    seconds: 30,
    hours: [8.3, 8.6],
    title: "מקרא ביכורים",
    text: "עודהו הסל על כתפו קורא: הגדתי היום לה׳ אלהיך, עד שגומר את הפרשה. הגיע ל״ארמי אובד אבי״ – מוריד את הסל מעל כתפו ואוחזו בשפתותיו, והכהן מניח ידו תחתיו ומניפו; וקורא עד שגומר כל הפרשה, ומניחו בצד המזבח – בקרן דרומית מערבית, בדרומה של קרן – ומשתחווה ויוצא.",
    sources: [
      [
        "עודהו הסל על כתפו, קורא מהגדתי היום לה' אלהיך, עד שגומר כל הפרשה. רבי יהודה אומר עד ארמי אבד אבי. הגיע לארמי אבד אבי, מוריד הסל מעל כתפו ואוחזו בשפתותיו, וכהן מניח ידו תחתיו ומניפו, וקורא מארמי אבד אבי עד שהוא גומר כל הפרשה, ומניחו בצד המזבח, והשתחוה ויצא",
        "ביכורים ג:ו",
      ],
      ["ומניחו בצד המזבח בקרן דרומית מערבית בדרומה של קרן", "רמב״ם, ביכורים ג:יב"],
    ],
    reconstruction: ["שלושה קוראים בבת אחת"],
    view: () => {
      const m = mizbeach();

      return view([m.x - m.half + 3, YK + 2, m.z - m.half - 2], [-24, 14, -26]);
    },
  },
  {
    id: "out",
    seconds: 22,
    hours: [8.6, 8.9],
    title: "הסלים לכהנים",
    text: "העשירים מביאים את בכוריהם בקלתות של כסף ושל זהב, והעניים בסלי נצרים של ערבה קלופה; והסלים והבכורים ניתנים לכהנים. ונותנים אותם לאנשי משמר, והם מחלקים ביניהם כקודשי המקדש.",
    sources: [
      [
        "העשירים מביאים בכוריהם בקלתות של כסף ושל זהב, והעניים מביאין אותם בסלי נצרים של ערבה קלופה, והסלים והבכורים נתנין לכהנים",
        "ביכורים ג:ח",
      ],
      ["נותנין אותם לאנשי משמר, והם מחלקין ביניהם, כקדשי המקדש", "ביכורים ג:יב"],
    ],
    view: () => {
      const m = mizbeach();

      return view([m.x - 10, YK, m.z - m.half - 4], [45, 35, -50]);
    },
  },
];

const FINISHES = [P.wicker, P.wicker, C.silver, P.wicker, C.gold, P.wicker];

function build({ T, E, end, actor, thing, sound }) {
  // Bikkurim 3:3: the chalil before them; 3:4: the Levi'im's song.
  sound("chalil", T.olim + 1, E.olim, { gain: 0.7 });
  sound("song", T.azarah + 4, E.azarah);

  const m = mizbeach();

  // The way from the Chuldah gates to the Ezrat Nashim, through it and up
  // the fifteen steps into the Ezrat Yisrael, two by two.
  const lane = (side) => CZ + side * 1.5;
  const toAzarah = (side) => [
    [EN.x, YN, lane(side)],
    nikanorStep(15, lane(side)),
    nikanorStep(0, lane(side)),
    [NIKANOR_GATE[0], YY, lane(side)],
  ];

  // Bikkurim 3:3: the ox, and the flute before them, to the Temple Mount.
  actor(crownedOx(), CHULDAH_EXIT, NORTH)
    .show(T.olim, E.azarah)
    .at(T.olim + 1)
    .go([...ROUND_SOREG(CZ - 6), [BELOW_EAST_GATE[0] + 12, 0, CZ - 6]], { until: E.olim - 1 })
    .turn(WEST);

  actor(yisraelOf(1), [CHULDAH_EXIT[0] - 2, 0, CHULDAH_EXIT[2] - 4], NORTH)
    .show(T.olim, E.olim)
    .at(T.olim + 1.4)
    .go([...ROUND_SOREG(CZ - 10), [BELOW_EAST_GATE[0] + 14, 0, CZ - 10]], { until: E.olim - 1 })
    .turn(WEST)
    .hold(T.olim, E.olim, flute(), { both: true });

  // The bringers, each with his basket on his shoulder, the doves on top.
  const bringers = 12;
  const waiting = (i) => [XE - 3 - (i % 2) * 3, YY, CZ - 12 + Math.floor(i / 2) * 4];
  const readers = [m.x - m.half + 1.5, m.x - m.half + 4, m.x - m.half + 6.5];
  const readAt = (r) => [readers[r], YK, m.z - m.half - 3];

  for (let i = 0; i < bringers; i++) {
    const side = i % 2 ? 1 : -1;
    const back = Math.floor(i / 2) * 2.5;
    const start = [CHULDAH_EXIT[0] + side * 1.5, 0, CHULDAH_EXIT[2] - 8 - back];
    const finish = FINISHES[i % FINISHES.length];
    const enter = T.azarah + 1 + Math.floor(i / 2) * 0.6;
    const who = actor(yisraelOf(i + 10), start, NORTH)
      .show(T.olim, end)
      .at(T.olim + 2 + back * 0.2)
      .go([...ROUND_SOREG(lane(side) - back), [BELOW_EAST_GATE[0] + 4 + back, 0, lane(side)]], {
        until: E.olim - 0.5,
      })
      .at(enter)
      .go([BELOW_EAST_GATE.map((v, k) => (k === 2 ? lane(side) : v)), EAST_GATE.map((v, k) => (k === 2 ? lane(side) : v)), ...toAzarah(side), waiting(i)], {
        until: E.azarah - 2,
      })
      .turn(WEST);

    who.hold(T.olim, E.azarah, basket({ finish, doves: true }), { shoulder: true });

    if (i >= readers.length) {
      who.hold(E.azarah, end, basket({ finish }), { shoulder: true });
      continue;
    }

    // Bikkurim 3:6: to the south-western horn, reading; the basket down at
    // "Arami oved avi", waved, set by the Mizbeach, a bow, and out.
    const at = readAt(i);
    const read = T.mikra + 9;
    const lower = read + 5;
    const placed = lower + 9;
    const yesod = [at[0], YK, m.z - m.half - 0.7];

    who
      .at(T.mikra + 1 + i * 0.5)
      .go([at], { until: read - 1 })
      .turn(NORTH)
      .pose(lower, lower + 2, "carry")
      .pose(lower + 2, lower + 5, "shake")
      .pose(lower + 5, placed, "carry")
      .pose(placed + 0.5, placed + 3, "bow")
      .at(T.out + 2 + i)
      .go([waiting(i).map((v, k) => (k === 0 ? v + 4 : v)), NIKANOR_GATE], { until: end });
    who.hold(E.azarah, lower, basket({ finish }), { shoulder: true });
    who.hold(lower, placed, basket({ finish }), { both: true });

    thing((g) => g.add(basket({ finish })), yesod, { from: placed, to: T.out + 6 + i });

    // The kohen whose hand is under the basket, and who takes it away.
    actor(kohen(), [at[0], YK, at[2] + 1.6], SOUTH)
      .show(T.mikra, end)
      .pose(lower, placed, "carry")
      .at(T.out + 5 + i)
      .go([[yesod[0], YK, yesod[2] - 1.2]], { until: T.out + 6 + i })
      .at(T.out + 6.5 + i)
      .go([[m.x - m.half - 6, YK, m.z], [m.x - m.half - 6, YK, ZN - 12]], { until: end })
      .hold(T.out + 6 + i, end, basket({ finish }), { both: true });
  }

  // Bikkurim 3:5: a kohen at the Nikanor gate, taking the doves.
  actor(kohen(), [NIKANOR_GATE[0] - 3, YY, CZ - 5], EAST)
    .show(T.azarah, E.azarah)
    .pose(T.azarah + 10, E.azarah, "carry");

  // Bikkurim 3:4: the Levi'im on the dukhan, "Aromimcha".
  for (let i = 0; i < 12; i++) {
    const a = actor(leviOf(i), [DUKHAN_X, YK, CZ - 16.5 + i * 3], EAST).show(T.azarah, E.mikra);

    if (i % 4 !== 1) a.hold(T.azarah, E.mikra, instrument(i % 3 ? "lyre" : "harp"), { both: true });
  }
}

export const bikkurim = {
  id: "bikkurim",
  group: "מועדים",
  label: "הבאת ביכורים",
  steps,
  build,
};
