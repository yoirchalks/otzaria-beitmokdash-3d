import {
  BIMAH,
  bimah,
  child,
  holding,
  king,
  kohen,
  kohenGadolGold,
  scroll,
  womanOf,
  yisraelOf,
} from "./cast.js";
import {
  CZ,
  EAST,
  EAST_GATE,
  EZRAT_NASHIM as EN,
  WEST,
  YN,
  ring,
  toward,
  view,
} from "./places.js";

// Hakhel: the king reading the Torah to all Israel on the day after the
// first day of Sukkot, after the seventh year, in the order of Mishnah
// Sotah 7:8 and the Rambam (Chagigah 3). The king is Agrippa, of whom the
// Mishnah tells. How many there are, who stands where and the hours are
// reconstruction.

const CENTRE = [EN.x, YN, CZ];
const TOP = YN + BIMAH.height;
const on = (dx, dz) => [CENTRE[0] + dx, TOP, CENTRE[2] + dz];

const steps = [
  {
    id: "kahal",
    seconds: 22,
    hours: [8.5, 9],
    title: "הקהל את העם",
    text: "במוצאי יום טוב הראשון של חג, בשמיני במוצאי שביעית, תוקעים בחצוצרות בכל ירושלים להקהיל את העם – האנשים, הנשים והטף. מביאים בימה גדולה של עץ ומעמידים אותה באמצע עזרת נשים, והמלך עולה ויושב עליה כדי שישמעו קריאתו, וכל ישראל העולים לחג מתקבצים סביביו.",
    sources: [
      [
        "מקץ שבע שנים במעד שנת השמטה בחג הסכות. בבוא כל ישראל לראות... הקהל את העם האנשים והנשים והטף",
        "דברים לא:י-יב",
      ],
      [
        "פרשת המלך כיצד. מוצאי יום טוב הראשון של חג, בשמיני במוצאי שביעית, עושין לו בימה של עץ בעזרה, והוא יושב עליה",
        "סוטה ז:ח",
      ],
      [
        "תוקעין בחצוצרות בכל ירושלים כדי להקהיל את העם. ומביאין בימה גדולה ושל עץ היתה ומעמידין אותה באמצע עזרת נשים",
        "רמב״ם, חגיגה ג:ד",
      ],
      ["אמר רב חסדא: בעזרת נשים", "סוטה מא."],
    ],
    reconstruction: ["מידות הבימה ומעלותיה", "מקום התוקעים", "השעה"],
    view: view(CENTRE, [55, 35, -60]),
  },
  {
    id: "torah",
    seconds: 18,
    hours: [9, 9.15],
    title: "ספר התורה מיד ליד",
    text: "חזן הכנסת נוטל ספר תורה ונותנו לראש הכנסת, וראש הכנסת נותנו לסגן, והסגן לכהן הגדול, והכהן הגדול נותנו למלך – כדי להדרו ברוב בני אדם. והמלך עומד ומקבל, וקורא יושב.",
    sources: [
      [
        "חזן הכנסת נוטל ספר תורה ונותנה לראש הכנסת, וראש הכנסת נותנה לסגן, והסגן נותנה לכהן גדול, וכהן גדול נותנה למלך, והמלך עומד ומקבל וקורא יושב",
        "סוטה ז:ח",
      ],
      ["וכהן גדול למלך כדי להדרו ברב בני אדם", "רמב״ם, חגיגה ג:ד"],
    ],
    view: view(on(0, 0), [16, 7, -14]),
  },
  {
    id: "agrippas",
    seconds: 20,
    hours: [9.15, 9.35],
    title: "אחינו אתה",
    text: "אגריפס המלך עמד וקיבל וקרא עומד, ושבחוהו חכמים. וכשהגיע ל״לא תוכל לתת עליך איש נכרי״ זלגו עיניו דמעות. אמרו לו: אל תתירא, אגריפס – אחינו אתה, אחינו אתה, אחינו אתה.",
    sources: [
      [
        "אגריפס המלך עמד וקבל וקרא עומד, ושבחוהו חכמים. וכשהגיע ללא תוכל לתת עליך איש נכרי, זלגו עיניו דמעות. אמרו לו, אל תתירא אגריפס, אחינו אתה, אחינו אתה, אחינו אתה",
        "סוטה ז:ח",
      ],
    ],
    view: view(on(0, 0), [30, 12, 26]),
  },
  {
    id: "kriah",
    seconds: 20,
    hours: [9.35, 11],
    title: "הפרשיות והברכות",
    text: "קורא מתחילת ״אלה הדברים״ עד ״שמע״, ושמע, והיה אם שמוע, עשר תעשר, כי תכלה לעשר, ופרשת המלך, וברכות וקללות, עד שגומר כל הפרשה. וברכות שהכהן הגדול מברך אותן – המלך מברך אותן, אלא שנותן של רגלים תחת מחילת העוון.",
    sources: [
      [
        "וקורא מתחלת אלה הדברים עד שמע, ושמע, והיה אם שמע, עשר תעשר, כי תכלה לעשר, ופרשת המלך, וברכות וקללות, עד שגומר כל הפרשה. ברכות שכהן גדול מברך אותן, המלך מברך אותן, אלא שנותן של רגלים תחת מחילת העון",
        "סוטה ז:ח",
      ],
    ],
    view: view(CENTRE, [40, 45, 55]),
  },
];

function build({ T, E, end, actor, thing, sound }) {
  // Rambam, Chagigah 3:4: trumpets through all Jerusalem.
  sound("trumpets", T.kahal + 0.5);
  sound("trumpets", T.kahal + 7, T.kahal + 7, { gain: 0.5 });
  sound("trumpets", T.kahal + 13.5, T.kahal + 13.5, { gain: 0.3 });

  thing(bimah, CENTRE);

  // Those on the bimah, from its stairs to the king; the scroll from hand
  // to hand (Sotah 7:8).
  const chain = [
    [yisraelOf(3), on(3, 1.5)],
    [yisraelOf(8), on(1.5, 2.5)],
    [kohen(), on(0, 2.8)],
    [kohenGadolGold(), on(-1.5, 2.3)],
  ];
  const kingAt = on(-1.5, -0.5);
  const pass = (i) => T.torah + 2 + i * 3;

  chain.forEach(([figure, at], i) => {
    actor(figure, at, toward(at, kingAt))
      .show(T.kahal, end)
      .asWritten()
      .hold(pass(i), pass(i + 1), scroll(), { both: true });
  });

  actor(king(), kingAt, EAST)
    .show(T.kahal, end)
    .asWritten()
    .hold(pass(4), end, scroll(), { both: true })
    .pose(T.agrippas + 8, T.agrippas + 12, "bow");

  // Rambam, Chagigah 3:4: trumpets through Jerusalem; here, at the gates of
  // the Ezrat Nashim.
  for (const [at, face] of [
    [[EAST_GATE[0] - 4, YN, CZ - 4], WEST],
    [[EAST_GATE[0] - 4, YN, CZ + 4], WEST],
  ]) {
    actor(holding(kohen(), "trumpet"), at, face).show(T.kahal, E.kahal);
  }

  // All Israel round the king: men, women and the little ones, in from the
  // east gate; "our brother", three times.
  const places = [
    ...ring(14, CENTRE, 9, 0.2),
    ...ring(18, CENTRE, 13, 0),
    ...ring(22, CENTRE, 17, 0.1),
  ].filter(([x, , z]) => !(x > CENTRE[0] + 4 && Math.abs(z - CZ) < 3));

  places.forEach((at, i) => {
    const kind = i % 5;
    const figure = kind === 4 ? child(i) : kind === 2 ? womanOf(i) : yisraelOf(i + 60);
    const from = [EAST_GATE[0] - 1, YN, CZ + ((i % 7) - 3) * 1.5];
    const who = actor(figure, from, WEST)
      .show(T.kahal, end)
      .at(T.kahal + 1 + (i % 12) * 0.4)
      .go([at], { until: E.kahal - 1 })
      .turn(toward(at, CENTRE));

    for (let k = 0; k < 3; k++) {
      const s = T.agrippas + 12 + k * 2.3;

      who.pose(s, s + 1.6, "raise");
    }
  });
}

export const hakhel = {
  id: "hakhel",
  group: "מועדים",
  label: "הקהל",
  steps,
  build,
};
