import { HEICHAL as H } from "../buildings/heichal/dimensions.js";
import { POSITIONS } from "../layout/positions.js";
import { heap } from "../buildings/props/stores.js";
import { P } from "../buildings/props/materials.js";
import { C } from "../buildings/people/figure.js";
import {
  animal,
  flask,
  holding,
  kaf,
  kohen,
  leviOf,
  limb,
  log,
  machta,
  mizrak,
  instrument,
  smoke,
  yisraelOf,
} from "./cast.js";
import {
  CZ,
  DUKHAN_X,
  EAST,
  HEICHAL,
  MOKED,
  NORTH,
  SOUTH,
  WEST,
  XE,
  XW,
  YH,
  YK,
  YY,
  ZN,
  ZS,
  chamber,
  floorBeforeUlam,
  mizbeach,
  onRamp,
  rampDown,
  rampUp,
  ring,
  row,
  toward,
  ulamStepsFoot,
  upToUlam,
  view,
} from "./places.js";

// The morning tamid, in the order of Mishnah Tamid. Where each stands and
// how many there are beyond those the Mishnah counts are reconstruction.

const HX = POSITIONS.heichal.x;
const KIYOR = POSITIONS.kiyor;
const NORTH_LANE = ZN - 11.5;
const SOUTH_LANE = ZS + 9;

function down(z) {
  return [
    [XE - 14, YK, z],
    [XE - 11.2, YK, z],
    [XE - 8.8, YY, z],
  ];
}

const steps = [
  {
    id: "search",
    seconds: 26,
    hours: [4.1, 4.3],
    title: "הבדיקה באבוקות",
    text: "הממונה פותח את הפשפש מבית המוקד לעזרה, והכהנים נכנסים אחריו בשתי אבוקות; כת אחת הולכת דרך המזרח ואחת דרך המערב, עד שנפגשות במקום עושי חביתין.",
    sources: [
      [
        "נטל את המפתח ופתח את הפשפש, ונכנס מבית המוקד לעזרה, ונכנסו אחריו ושתי אבוקות של אור בידם. ונחלקו לשתי כתות... הגיעו אלו ואלו, אמרו שלום, הכל שלום",
        "תמיד א:ג",
      ],
    ],
    reconstruction: ["השעה", "מקום עושי חביתין כאן בתוך שער ניקנור"],
    view: view([-60, YK, CZ], [120, 110, -150]),
  },
  {
    id: "terumah",
    seconds: 28,
    hours: [4.3, 4.5],
    title: "תרומת הדשן",
    text: "מי שזכה בתרומת הדשן מקדש ידיו ורגליו מן הכיור, נוטל את מחתת הכסף ועולה לראש המזבח; חותה מן הגחלים המאוכלות הפנימיות, יורד, פונה לצפון וצובר אותן על הרצפה במזרחו של כבש.",
    sources: [
      [
        "קדש ידיו ורגליו מן הכיור, נטל מחתת הכסף ועלה לראש המזבח, ופנה את הגחלים הילך והילך, חתה מן המאכלות הפנימיות, וירד",
        "תמיד א:ד",
      ],
      [
        "הגיע לרצפה, הפך פניו לצפון, הלך למזרחו של כבש כעשר אמות. צבר את הגחלים על גבי הרצפה רחוק מן הכבש שלשה טפחים",
        "תמיד א:ד",
      ],
      ["הפיס הראשון: מי תורם את המזבח", "יומא ב:א-ב"],
    ],
    view: view([-50, 20, 40], [55, 40, -55]),
  },
  {
    id: "maarachah",
    seconds: 18,
    hours: [4.5, 4.8],
    title: "סידור המערכה",
    text: "אחיו רצים, מקדשים ידיהם ורגליהם ועולים במגרפות ובצינורות; מעלים את האפר על התפוח, ומעלים גזרי עצים לסדר את המערכה הגדולה ואת מערכת הקטורת.",
    sources: [
      [
        "ראוהו אחיו שירד, והם רצו ובאו. מהרו וקדשו ידיהן ורגליהן מן הכיור, נטלו את המגרפות ואת הצנורות ועלו לראש המזבח",
        "תמיד ב:א",
      ],
      ["החלו מעלין באפר על גבי התפוח", "תמיד ב:ב"],
      ["החלו מעלין בגזרין לסדר אש המערכה", "תמיד ב:ג"],
      ["הציתו שתי המערכות באש, וירדו ובאו להם ללשכת הגזית", "תמיד ב:ה"],
    ],
    view: view([-51, 24, 68], [40, 30, -45]),
  },
  {
    id: "payis",
    seconds: 14,
    hours: [4.8, 5],
    title: "הפיס בלשכת הגזית",
    text: "הממונה אומר: באו והפיסו – מי שוחט, מי זורק, מי מדשן מזבח הפנימי ומי את המנורה, ומי מעלה אברים לכבש. שלושה עשר כהנים זוכים בו.",
    sources: [
      [
        "אמר להם הממנה, באו והפיסו, מי שוחט, מי זורק, מי מדשן מזבח הפנימי, מי מדשן את המנורה, מי מעלה אברים לכבש",
        "תמיד ג:א",
      ],
      ["הפיס השני... שלשה עשר כהנים זכו בו", "יומא ב:ג"],
    ],
    reconstruction: ["הפיס מוצג לפני פתח הלשכה, ולא בתוכה"],
    view: () => view(chamber("lishkatHagazit").door, [30, 25, -40]),
  },
  {
    id: "barkai",
    seconds: 12,
    hours: [5, 5.3],
    title: "ברקאי",
    text: "הממונה אומר: צאו וראו אם הגיע זמן השחיטה. הרואה עומד במקום גבוה ואומר: ברקאי – האיר פני כל המזרח עד שבחברון.",
    sources: [
      [
        "אמר להם הממנה, צאו וראו אם הגיע זמן השחיטה. אם הגיע, הרואה אומר, ברקאי. מתיא בן שמואל אומר, האיר פני כל המזרח. עד שהוא בחברון, והוא אומר, הין",
        "תמיד ג:ב",
      ],
    ],
    reconstruction: ["הרואה עומד על גג לשכת הגזית"],
    view: () => view(chamber("lishkatHagazit").roof, [-35, 18, -30]),
  },
  {
    id: "lamb",
    seconds: 18,
    hours: [5.3, 5.38],
    title: "הבאת הטלה",
    text: "מביאים טלה מלשכת הטלאים שבמקצוע בית המוקד, משקים אותו בכוס של זהב ומבקרים אותו לאור האבוקות; מי שזכה בתמיד מושכו לבית המטבחיים, וזוכי האברים הולכים אחריו.",
    sources: [
      [
        "צאו והביאו טלה מלשכת הטלאים. והרי לשכת הטלאים היתה במקצוע צפונית מערבית",
        "תמיד ג:ג",
      ],
      [
        "השקו את התמיד בכוס של זהב. אף על פי שהוא מבקר מבערב, מבקרין אותו לאור האבוקות",
        "תמיד ג:ד",
      ],
      [
        "מי שזכה בתמיד, מושכו והולך לבית המטבחים, ומי שזכו באברים הולכין אחריו. בית המטבחים היה לצפונו של מזבח",
        "תמיד ג:ה",
      ],
    ],
    view: view([-62, YK, 100], [55, 45, 50]),
  },
  {
    id: "gate",
    seconds: 18,
    hours: [5.38, 5.5],
    title: "פתיחת השער הגדול",
    text: "מי שזכו בדישון המזבח הפנימי והמנורה מקדימים, והאחד בא לפשפש הצפוני, נכנס לתא ומן התא אל ההיכל, עד שמגיע לשער הגדול ופותחו. לא היה שוחט השוחט עד ששומע קול השער הגדול שנפתח.",
    sources: [
      [
        "בא לו לפשפש הצפוני... נטל את המפתח ופתח את הפשפש, נכנס לתא, ומן התא אל ההיכל, עד שהוא מגיע לשער הגדול. הגיע לשער הגדול, העביר את הנגר ואת הפותחות ופתחו. לא היה שוחט השוחט, עד ששומע קול שער הגדול שנפתח",
        "תמיד ג:ז",
      ],
      ["מיריחו היו שומעין קול שער הגדול שנפתח", "תמיד ג:ח"],
    ],
    view: view([HX + H.east, YH, CZ], [70, 25, 35]),
  },
  {
    id: "shechitah",
    seconds: 22,
    hours: [5.5, 5.65],
    title: "השחיטה וזריקת הדם",
    text: "הטלה נעקד, ראשו לדרום ופניו למערב, על הטבעת השנייה שבקרן צפונית מערבית. השוחט שוחט והמקבל מקבל, ונותן שתי מתנות שהן ארבע: בקרן מזרחית צפונית ובקרן מערבית דרומית, ושירי הדם על יסוד דרומי.",
    sources: [
      [
        "וכך היתה עקדתו, ראשו לדרום ופניו למערב. השוחט, עומד במזרח ופניו למערב. של שחר היה נשחט על קרן צפונית מערבית, על טבעת שניה",
        "תמיד ד:א",
      ],
      [
        "שחט השוחט, וקבל המקבל. בא לו לקרן מזרחית צפונית, ונותן מזרחה צפונה. מערבית דרומית, ונותן מערבה דרומה. שירי הדם היה שופך על יסוד דרומית",
        "תמיד ד:א",
      ],
    ],
    reconstruction: ["הזריקה מן הרצפה אל הקרן"],
    view: view([-51, YK, 75], [30, 55, 60]),
  },
  {
    id: "dishun",
    seconds: 16,
    hours: [5.65, 5.8],
    title: "דישון המזבח הפנימי והמנורה",
    text: "בשעה שבחוץ מפשיטים את הטלה, מי שזכה בדישון המזבח הפנימי נכנס ונוטל את הדשן בטני, ומי שזכה בדישון המנורה מדשן את הנרות ומטיב אותם, ושני נרות מזרחיים נשארים דולקים.",
    sources: [
      [
        "מי שזכה בדשון מזבח הפנימי, נכנס ונטל הטני והניחו לפניו, והיה חופן ונותן לתוכו",
        "תמיד ג:ט",
      ],
      [
        "מי שזכה בדשון המנורה, נכנס ומצא שני נרות מזרחיים דולקים, מדשן את השאר ומניח את אלו דולקין במקומן",
        "תמיד ג:ט",
      ],
    ],
    reconstruction: ["הטני והכוז בצורת כלים של זהב"],
    view: view(HEICHAL.goldenAltar, [24, 8, 7]),
  },
  {
    id: "evarim",
    seconds: 26,
    hours: [5.8, 6.1],
    title: "הולכת האברים לכבש",
    text: "תשעה עומדים בשורה והאברים בידם: הראש והרגל, שתי הידיים, העוקץ והרגל, החזה והגרה, שתי הדפנות, הקרביים, הסולת, החביתין והיין. נותנים אותם מחצי הכבש ולמטה במערבו ומולחים אותם, ויורדים ללשכת הגזית לקרות את שמע.",
    sources: [
      ["נמצאו כלן עומדין בשורה והאברים בידם", "תמיד ד:ג"],
      [
        "הלכו ונתנום מחצי הכבש ולמטה במערבו, ומלחום. וירדו ובאו להם ללשכת הגזית, לקרות את שמע",
        "תמיד ד:ג",
      ],
      ["תמיד קרב בתשעה", "יומא ב:ה"],
    ],
    view: view([-56, YK, 45], [50, 40, -40]),
  },
  {
    id: "ketoret",
    seconds: 30,
    hours: [6.1, 6.35],
    title: "הקטורת",
    text: "מי שזכה בקטורת נוטל את הכף, ומי שזכה במחתה חותה גחלים מן המזבח. בין האולם ולמזבח זורקים את המגרפה, והכהנים והלויים רצים ובאים. נכנסים להיכל, והמקטיר מקטיר כשהממונה אומר לו: הקטר. העם פורשים.",
    sources: [
      ["מי שזכה בקטרת, היה נוטל את הכף", "תמיד ה:ד"],
      [
        "מי שזכה במחתה, נטל מחתת הכסף, ועלה לראש המזבח, ופנה את הגחלים הילך והילך וחתה. ירד וערן לתוך של זהב",
        "תמיד ה:ה",
      ],
      ["הגיעו בין האולם ולמזבח, נטל אחד את המגרפה וזורקה בין האולם ולמזבח", "תמיד ה:ו"],
      [
        "לא היה המקטיר מקטיר עד שהממנה אומר לו, הקטר... פרשו העם, והקטיר והשתחוה ויצא",
        "תמיד ו:ג",
      ],
    ],
    view: view([HX + H.east + 6, YH, CZ], [60, 22, -30]),
  },
  {
    id: "birkat",
    seconds: 16,
    hours: [6.35, 6.5],
    title: "ברכת כהנים על מעלות האולם",
    text: "באו ועמדו על מעלות האולם; הראשונים, שעבדו בפנים, לדרום אחיהם וחמשה כלים בידם. במקדש מברכים ברכה אחת, אומרים את השם ככתבו, וידיהם על גבי ראשיהם.",
    sources: [
      [
        "באו ועמדו על מעלות האולם. עמדו הראשונים לדרום אחיהם הכהנים, וחמשה כלים בידם",
        "תמיד ז:ב",
      ],
      [
        "במקדש היו אומרים את השם ככתבו... ובמקדש על גבי ראשיהן, חוץ מכהן גדול שאינו מגביה את ידיו למעלה מן הציץ",
        "תמיד ז:ב",
      ],
    ],
    view: view([ulamStepsFoot() - 2, YK + 3, CZ], [60, 14, 0]),
  },
  {
    id: "nisuch",
    seconds: 26,
    hours: [6.5, 6.8],
    title: "העלאת האברים, הנסכים והשיר",
    text: "מעלים את האברים מן הכבש ומשליכים אותם על האש. נותנים לכהן יין לנסך; הסגן עומד על הקרן והסודרים בידו, ושני כהנים על שלחן החלבים בחצוצרות: תקעו והריעו ותקעו. כשהסגן מניף בסודרים, בן ארזא מקיש בצלצל והלויים מדברים בשיר; על כל פרק תקיעה, ועל כל תקיעה השתחוויה.",
    sources: [
      [
        "נתנו לו יין לנסך, הסגן עומד על הקרן והסודרים בידו, ושני כהנים עומדים על שלחן החלבים ושתי חצוצרות של כסף בידם, תקעו והריעו ותקעו",
        "תמיד ז:ג",
      ],
      [
        "שחה לנסך, והניף הסגן בסודרין, והקיש בן ארזא בצלצל, ודברו הלוים בשיר. הגיעו לפרק, תקעו, והשתחוו העם. על כל פרק, תקיעה. ועל כל תקיעה, השתחויה",
        "תמיד ז:ג",
      ],
      ["השיר שהיו הלוים אומרים במקדש, ביום הראשון היו אומרים, לה' הארץ ומלואה", "תמיד ז:ד"],
    ],
    reconstruction: ["שלחן החלבים כאן ממערב לכבש", "מקום בן ארזא והחצוצרות"],
    view: view([-40, YK, 60], [75, 40, -55]),
  },
];

function build({ T, E, actor, thing, sound }) {
  // Tamid 5:6: the magrefah thrown between the Ulam and the Mizbeach.
  sound("magrefah", T.ketoret + 12);
  // Tamid 7:3: the trumpets as the wine is given; the cymbal as the sgan
  // waves the cloths, and the song; a tekiah at each section.
  sound("trumpets", T.nisuch + 8);
  sound("cymbal", T.nisuch + 14);
  sound("song", T.nisuch + 14.3, E.nisuch);
  sound("tekiah", T.nisuch + 16.5, T.nisuch + 16.5, { gain: 0.8 });
  sound("tekiah", T.nisuch + 20.5, T.nisuch + 20.5, { gain: 0.8 });

  const m = mizbeach();
  const gazit = chamber("lishkatHagazit");
  const end = E.nisuch;

  // Tamid 1:3: the searchers, two companies, two torches.
  const routes = [
    [[XE - 100, YK, NORTH_LANE], ...down(NORTH_LANE), [XE - 5, YY, CZ + 4]],
    [[XW + 3, YK, NORTH_LANE], [XW + 3, YK, SOUTH_LANE], ...down(SOUTH_LANE), [XE - 5, YY, CZ - 4]],
  ];

  routes.forEach((route, i) => {
    for (let k = 0; k < 3; k++) {
      const torch = k < 1;
      const a = actor(torch ? holding(kohen(), "torch") : kohen(), MOKED, SOUTH)
        .show(T.search, E.search)
        .at(T.search + k * 0.6)
        .go(route.map(([x, y, z]) => [x + (i ? 1 : -1) * k * 1.4, y, z]), { until: E.search - 2 });

      a.turn(i ? NORTH : SOUTH);
    }
  });

  // Tamid 1:4: the one who won the terumah.
  const machtaAt = [m.down - 4, YK, m.rampEnd - 3];
  const pile = [m.x + 8.5, YK, m.rampFoot + 10];
  const torem = actor(kohen(), MOKED, SOUTH)
    .show(T.terumah, E.maarachah)
    .at(T.terumah)
    .go([[KIYOR.x + 3, YK, KIYOR.z + 2]], { until: T.terumah + 8 })
    .turn(WEST)
    .pose(T.terumah + 8, T.terumah + 9.5, "pour")
    .at(T.terumah + 9.5)
    .go([[KIYOR.x + 3, YK, m.rampEnd - 3], machtaAt], { until: T.terumah + 12 })
    .go([[m.up, YK, m.rampFoot - 1], ...rampUp(m.up).slice(1), [m.x, m.top, m.z - 3]], {
      until: T.terumah + 18,
    })
    .at(T.terumah + 19.5)
    .go([[m.down, m.top, m.z - m.walk], ...rampDown(m.down).slice(1)], { until: T.terumah + 23 })
    .go([[m.down, YK, m.rampFoot - 3], [pile[0], YK, m.rampFoot - 3], [pile[0], YK, pile[2] - 1.5]], {
      until: E.terumah - 0.5,
    })
    .turn(NORTH);

  torem.hold(T.terumah + 12, E.terumah - 1, machta(C.silver), { both: true });
  thing((g) => heap(g, { radius: 0.6, height: 0.5, material: P.dark }), pile, { from: E.terumah - 1 });

  // Tamid 2:1-5: his brothers, with shovels, forks and logs.
  for (let i = 0; i < 4; i++) {
    const at = [KIYOR.x + 5 + i * 1.5, YK, KIYOR.z + 4];
    const a = actor(kohen(), MOKED, SOUTH)
      .show(T.maarachah, E.payis)
      .to(T.maarachah, [m.up + 6, YK, m.rampFoot + 2 + i * 2])
      .go([at], { until: T.maarachah + 3 })
      .turn(WEST)
      .pose(T.maarachah + 3, T.maarachah + 4.5, "pour")
      .at(T.maarachah + 4.5 + i * 0.5)
      .go([[m.up, YK, m.rampFoot - 1], ...rampUp(m.up - i).slice(1)], { until: T.maarachah + 10 + i * 0.5 })
      .go(ring(4, [m.x, m.top, m.z], m.walk - 2, i * 1.6).slice(0, 2), { until: T.maarachah + 14 })
      .pose(T.maarachah + 10, T.maarachah + 14, "shake");

    if (i >= 2) a.hold(T.maarachah + 4.5, T.maarachah + 13, log(), { both: true });
  }

  // Tamid 3:1: the lot, before Lishkat HaGazit.
  const lotCentre = [gazit.door[0], YK, gazit.door[2] - 4];
  const memuneh = actor(kohen(), lotCentre, NORTH).show(T.payis, E.barkai);

  ring(13, lotCentre, 4.5).forEach((at, i) => {
    actor(kohen(), at, toward(at, lotCentre))
      .show(T.payis, E.payis)
      .pose(T.payis + 2, T.payis + 9, i % 2 ? "raise" : "carry");
  });
  memuneh.pose(T.payis + 9, T.payis + 12, "raise");

  // Tamid 3:2: the one sent to look east.
  actor(kohen(), gazit.roof, EAST)
    .show(T.barkai, E.barkai)
    .pose(T.barkai + 4, E.barkai, "raise");

  // Tamid 3:3-5: the lamb, from the chamber at Beit HaMoked's corner, to
  // the second ring at the north-western corner.
  const ringAt = [m.x - 10, YK, m.z + m.half + 11];
  const lamb = actor(animal("lamb"), MOKED, SOUTH)
    .show(T.lamb, E.shechitah - 4)
    .at(T.lamb)
    .go([[ringAt[0] - 4, YK, MOKED[2]], [ringAt[0], YK, ringAt[2] + 1.5], ringAt], { until: T.lamb + 13 })
    .turn(WEST);

  lamb.at(E.shechitah);

  const shochet = actor(kohen(), MOKED, SOUTH)
    .show(T.lamb, E.dishun)
    .at(T.lamb + 0.4)
    .go([[ringAt[0] - 2.5, YK, MOKED[2] - 1.5], [ringAt[0] + 3, YK, ringAt[2] + 2], [ringAt[0] + 2.2, YK, ringAt[2]]], {
      until: T.lamb + 14,
    })
    .turn(WEST)
    .pose(T.shechitah + 1, T.shechitah + 4, "pour");

  shochet.at(E.dishun);

  const cup = actor(kohen(), [ringAt[0] - 4, YK, ringAt[2] + 3], toward([ringAt[0] - 4, 0, ringAt[2] + 3], ringAt))
    .show(T.lamb + 8, E.shechitah)
    .hold(T.lamb + 8, T.lamb + 18, mizrak(C.gold), { both: true });

  cup.at(T.shechitah);

  // The one who received the blood, to the two corners and the south yesod.
  const nE = [m.x + m.half + 1.5, YK, m.z + m.half + 1.5];
  const sW = [m.x - m.half - 1.5, YK, m.z - m.half - 1.5];
  const yesod = [m.x - m.half + 3, YK, m.z - m.half - 1.5];
  const mekabel = actor(kohen(), [ringAt[0], YK, ringAt[2] - 2], NORTH)
    .show(T.lamb, E.shechitah)
    .at(T.shechitah + 4)
    .go([[m.x + m.half + 1.5, YK, ringAt[2] - 2], nE], { until: T.shechitah + 9 })
    .turn(-Math.PI * 0.75)
    .pose(T.shechitah + 9, T.shechitah + 11, "pour")
    .at(T.shechitah + 11)
    .go([[m.x + m.half + 1.5, YK, m.rampFoot - 2], [sW[0], YK, m.rampFoot - 2], sW], { until: T.shechitah + 17 })
    .turn(Math.PI * 0.25)
    .pose(T.shechitah + 17, T.shechitah + 19, "pour")
    .go([yesod], { until: T.shechitah + 20 })
    .turn(NORTH)
    .pose(T.shechitah + 20, E.shechitah, "pour");

  mekabel.hold(T.shechitah + 3, E.shechitah, mizrak(), { both: true });

  // Tamid 3:6-9: the two who clear the inner altar and the Menorah. The
  // one goes in by the northern wicket and opens the great gate (Tamid
  // 3:7); the gate itself opens on the hour (see dailySchedule.js).
  const at = (x, z) => [HX + x, YH, CZ + z];
  const passage = 17.9;
  const opener = actor(kohen(), MOKED, SOUTH)
    .show(T.gate, E.dishun)
    .at(T.gate)
    .go(
      [
        [HX + H.east + 8, YK, ZN - 11],
        [HX + H.east + 8, YK, CZ + 4],
        [ulamStepsFoot() + 1, YK, CZ + 3],
        [H.east + HX, YH, CZ + 3],
        at(H.east - 6, 3),
        at(H.ulamWest + 1.5, passage),
        at(H.heichalEast - 1, passage),
        at(23, passage),
        at(23, H.interiorWidth / 2 - 1),
        at(H.heichalEast - 3, 7),
      ],
      { until: E.gate - 3 },
    )
    .turn(SOUTH)
    .at(T.dishun + 1)
    .go([HEICHAL.goldenAltar.map((v, i) => v + [2, 0, 0][i])], { until: T.dishun + 5 })
    .turn(WEST)
    .pose(T.dishun + 5, T.dishun + 10, "carry");

  opener.hold(T.dishun + 4, E.dishun, kaf(), { both: true });

  const lamps = actor(kohen(), MOKED, SOUTH)
    .show(T.gate + 1, E.dishun)
    .at(T.gate + 1)
    .go([[HX + H.east + 10, YK, ZN - 11], [HX + H.east + 10, YK, CZ - 3], ...upToUlam(CZ - 3)], { until: E.gate })
    .go([HEICHAL.inside, [HEICHAL.menorah[0] + 2, YH, HEICHAL.menorah[2] + 1.5]], { until: T.dishun + 6 })
    .turn(SOUTH)
    .pose(T.dishun + 6, E.dishun, "raise");

  lamps.hold(T.gate + 1, E.dishun, flask(), { hand: "left" });

  // Tamid 4:3: the nine with the limbs, the flour, the chavitin and the wine,
  // in a row to the lower half of the ramp on its west, then to Gazit.
  const items = [limb, limb, limb, limb, limb, limb, mizrak, kaf, flask];
  const line = row(9, [ringAt[0] - 6, YK, ringAt[2] + 4], [ringAt[0] + 10, YK, ringAt[2] + 4]);
  const shema = row(9, [gazit.door[0] - 8, YK, gazit.door[2] - 3], [gazit.door[0] + 8, YK, gazit.door[2] - 3]);

  line.forEach((spot, i) => {
    const onIt = onRamp(m.down - 1 - (i % 3) * 2, m.rampFoot + 3 + Math.floor(i / 3) * 3);
    const a = actor(kohen(), spot, SOUTH)
      .show(T.lamb + 4, E.ketoret)
      .at(T.evarim + i * 0.4)
      .go([[spot[0], YK, m.z + m.half + 4], [m.x - m.half - 6, YK, m.z + m.half + 4], [m.x - m.half - 6, YK, m.rampFoot + 2], onIt], {
        until: T.evarim + 14 + i * 0.4,
      })
      .turn(EAST)
      .at(T.evarim + 17)
      .go([[m.x - m.half - 6, YK, m.rampFoot + 2], [m.x - m.half - 6, YK, shema[i][2]], shema[i]], { until: E.evarim - 1 })
      .turn(NORTH);

    a.hold(T.evarim, T.evarim + 15 + i * 0.4, items[i](), { both: true });
    thing((g) => g.add(items[i]()), onIt, { from: T.evarim + 15 + i * 0.4, to: T.nisuch + 4 });
  });

  // Tamid 5:4-6:3: the incense and the coals, and all who come to bow.
  const pan = actor(kohen(), [m.x - m.half - 6, YK, m.rampFoot + 6], EAST)
    .show(T.ketoret, E.ketoret)
    .at(T.ketoret)
    .go([[m.x - m.half - 6, YK, m.rampFoot + 2], [m.up, YK, m.rampFoot - 1], ...rampUp(m.up).slice(1)], {
      until: T.ketoret + 9,
    })
    .at(T.ketoret + 10)
    .go([...rampDown(m.down).slice(1), [m.x - m.half - 4, YK, CZ - 1.5], ...upToUlam(CZ - 1.5), HEICHAL.inside], {
      until: T.ketoret + 19,
    })
    .go([HEICHAL.goldenAltar.map((v, i) => v + [2, 0, -1][i])], { until: T.ketoret + 21 })
    .turn(WEST)
    .pose(T.ketoret + 21, T.ketoret + 23, "pour");

  pan.hold(T.ketoret + 9, T.ketoret + 23, machta(), { both: true });

  const incense = actor(kohen(), [gazit.door[0] + 11, YK, gazit.door[2] - 5], NORTH)
    .show(T.ketoret, E.ketoret)
    .at(T.ketoret + 4)
    .go([[m.x - m.half - 4, YK, CZ + 1.5], ...upToUlam(CZ + 1.5), HEICHAL.inside], { until: T.ketoret + 19 })
    .go([HEICHAL.goldenAltar.map((v, i) => v + [2, 0, 1][i])], { until: T.ketoret + 21.5 })
    .turn(WEST)
    .pose(T.ketoret + 23, E.ketoret, "pour");

  incense.hold(T.ketoret + 4, T.ketoret + 23, kaf(), { both: true });

  // The smoke rising from the golden altar.
  thing(smoke, HEICHAL.goldenAltar, {
    from: T.ketoret + 24,
    to: E.ketoret + 6,
    animate: (t, object) => {
      const u = Math.min((t - T.ketoret - 24) / 4, 1);

      object.scale.set(0.5 + u, 0.3 + u, 0.5 + u);
    },
  });

  // Tamid 7:2: on the Ulam's steps, the five with the vessels to the
  // south; Tamid 7:3: then up to the Mizbeach and the song.
  const foot = ulamStepsFoot();
  const stepsX = foot - Math.min((foot - (HX + H.east)) / 2, 4);
  const blessing = row(12, [stepsX, 0, CZ - 14], [stepsX, 0, CZ + 14]).map(([x, , z]) => [
    x,
    floorBeforeUlam(x),
    z,
  ]);
  const vessels = [kaf, flask, machta, mizrak, kaf];

  blessing.forEach((spot, i) => {
    const a = actor(kohen(), [m.x - m.half - 5, YK, spot[2]], WEST)
      .show(T.birkat, end)
      .at(T.birkat)
      .to(T.birkat + 3, spot, EAST)
      .pose(T.birkat + 6, E.birkat - 1, "bless");

    if (i < 5) a.hold(T.birkat, E.birkat, vessels[i](), { hand: "left" });

    // The limbs up the ramp and onto the fire.
    if (i < 9) {
      const top = [m.x - 4 + (i % 3) * 3, m.top, m.z - m.walk + 1];

      a.at(T.nisuch)
        .go([[m.up, YK, m.rampFoot - 1], ...rampUp(m.up - (i % 3)).slice(1, 2), top], { until: T.nisuch + 10 })
        .turn(NORTH)
        .pose(T.nisuch + 10, T.nisuch + 12, "pour");
      a.hold(T.nisuch + 3, T.nisuch + 11, items[i](), { both: true });
    }
  });

  // Tamid 7:3: the wine at the south-western horn, the segan on the horn
  // with the flags, two trumpets on the table of the fats, and Ben Arza
  // with the cymbal.
  const southWest = [m.x - m.half + 2, m.top, m.z - m.half + 2];

  actor(kohen(), [m.down, m.top, m.z - m.walk], WEST)
    .show(T.nisuch, end)
    .at(T.nisuch + 9)
    .go([southWest], { until: T.nisuch + 12 })
    .turn(-Math.PI * 0.75)
    .pose(T.nisuch + 14, end, "pour")
    .hold(T.nisuch, end, flask());

  actor(kohen(), [southWest[0] + 1.5, m.top, southWest[2] + 0.5], SOUTH)
    .show(T.nisuch, end)
    .pose(T.nisuch + 13, end, "dance");

  const table = [m.down - 9, YK, m.rampFoot + 12];

  for (const dz of [-1, 1]) {
    actor(holding(kohen(), "trumpet"), [table[0], YK, table[2] + dz], EAST).show(T.nisuch, end);
  }

  actor(leviOf(3), [DUKHAN_X + 1, YK, CZ - 20], WEST)
    .show(T.nisuch, end)
    .hold(T.nisuch, end, instrument("cymbals"), { both: true })
    .pose(T.nisuch + 14, end, "shake");

  // Arachin 2:6: no fewer than twelve Levi'im on the dukhan.
  for (let i = 0; i < 12; i++) {
    const a = actor(leviOf(i), [DUKHAN_X, YK, CZ - 16.5 + i * 3], EAST).show(T.nisuch, end);

    if (i % 4 !== 1) a.hold(T.nisuch, end, instrument(i % 3 ? "lyre" : "harp"), { both: true });
  }

  // The ma'amad and the people, bowing at each pause of the song.
  let n = 0;

  for (const x of [XE - 7, XE - 4]) {
    for (const side of [-1, 1]) {
      for (let k = 0; k < 6; k++) {
        const a = actor(yisraelOf(n++), [x, YY, CZ + side * (7 + k * 3)], WEST).show(T.ketoret, end);

        for (const pause of [17, 21]) a.pose(T.nisuch + pause, T.nisuch + pause + 2.5, "prostrate");
      }
    }
  }
}

export const tamid = {
  id: "tamid",
  group: "עבודת יום יום",
  label: "התמיד של שחר",
  steps,
  build,
};
