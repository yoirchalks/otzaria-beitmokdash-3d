import { pool } from "../buildings/props/stores.js";
import { C } from "../buildings/people/figure.js";
import { POSITIONS } from "../layout/positions.js";
import {
  animal,
  kaf,
  kalpi,
  kan,
  kohen,
  kohenGadolGold,
  kohenGadolLinen,
  kohenGadolOwn,
  machta,
  mizrak,
  scroll,
  sheet,
  smoke,
  womanOf,
  yisraelOf,
} from "./cast.js";
import {
  BELOW_EAST_GATE,
  CZ,
  EAST,
  EAST_GATE,
  EZRAT_NASHIM,
  HEICHAL,
  NIKANOR_GATE,
  NORTH,
  SHUSHAN,
  SOUTH,
  WEST,
  XE,
  YK,
  YN,
  YY,
  ZN,
  ZS,
  beforeUlam,
  chamber,
  intoKodeshHakodashim,
  mizbeach,
  nikanorStep,
  rampUp,
  ring,
  row,
  southGate,
  toward,
  upToUlam,
  view,
} from "./places.js";

// The service of Yom Kippur, in the order of Mishnah Yoma 3-7. Who stands
// where beyond what the Mishnah says, the paths and the hours are
// reconstruction.

const GOLD = 0;
const LINEN = 1;
const OWN = 2;

const steps = [
  {
    id: "tevilah",
    seconds: 16,
    hours: [5.2, 5.4],
    title: "הטבילה הראשונה",
    text: "חמש טבילות ועשרה קידושים טובל הכהן הגדול ומקדש בו ביום. פורסים סדין של בוץ בינו לבין העם; פושט, יורד וטובל, עולה ונסתפג, ולובש בגדי זהב. הטבילה הראשונה בחול, וכל השאר בקודש על גג בית הפרוה.",
    sources: [
      [
        "חמש טבילות ועשרה קדושין טובל כהן גדול ומקדש בו ביום, וכלן בקדש על בית הפרוה, חוץ מזו בלבד",
        "יומא ג:ג",
      ],
      [
        "פרסו סדין של בוץ בינו לבין העם. פשט, ירד וטבל, עלה ונסתפג. הביאו לו בגדי זהב, ולבש וקדש ידיו ורגליו",
        "יומא ג:ד",
      ],
      ["חוץ מזו שהיתה בחול, על גבי שער המים, ובצד לשכתו היתה", "יומא יט."],
    ],
    reconstruction: ["הטבילה בחול מוצגת סמוך לשער המים, לא על גביו"],
    view: () => view([southGate("שער המים"), 0, ZS - 20], [40, 30, -45]),
  },
  {
    id: "tamid",
    seconds: 18,
    hours: [5.5, 6.3],
    title: "התמיד בבגדי זהב",
    text: "מביאים לו את התמיד; הוא קורצו ואחר גומר את השחיטה. מקבל את הדם וזורקו, ונכנס להקטיר קטורת של שחר ולהטיב את הנרות, ולהקריב את הראש והאברים, החביתין והיין.",
    sources: [
      [
        "הביאו לו את התמיד. קרצו, ומרק אחר שחיטה על ידו. קבל את הדם וזרקו. נכנס להקטיר קטרת של שחר, ולהטיב את הנרות, ולהקריב את הראש ואת האברים ואת החבתין ואת היין",
        "יומא ג:ד",
      ],
    ],
    view: view([-51, YK, 85], [40, 45, 55]),
  },
  {
    id: "linen",
    seconds: 16,
    hours: [6.4, 6.6],
    title: "הטבילה השנייה ובגדי לבן",
    text: "מביאים אותו לבית הפרוה. פורסים סדין של בוץ, מקדש ידיו ורגליו ופושט, יורד וטובל, עולה ונסתפג; מביאים לו בגדי לבן, לובש ומקדש ידיו ורגליו.",
    sources: [
      [
        "הביאוהו לבית הפרוה, ובקדש היתה. פרסו סדין של בוץ בינו לבין העם, קדש ידיו ורגליו ופשט... ירד וטבל, עלה ונסתפג. הביאו לו בגדי לבן, לבש וקדש ידיו ורגליו",
        "יומא ג:ו",
      ],
      ["ועל גגה היה בית טבילה לכהן גדול ביום הכפורים", "מידות ה:ג"],
    ],
    reconstruction: ["העלייה לגג אינה מוצגת", "המקווה על הגג"],
    view: () => view(chamber("lishkatHaparvah").roof, [35, 25, 0]),
  },
  {
    id: "vidui1",
    seconds: 18,
    hours: [6.7, 7],
    title: "הווידוי הראשון על הפר",
    text: "פרו עומד בין האולם ולמזבח, ראשו לדרום ופניו למערב; הכהן עומד במזרח ופניו למערב, סומך שתי ידיו עליו ומתוודה: אנא השם, עויתי פשעתי חטאתי לפניך אני וביתי. והם עונים אחריו: ברוך שם כבוד מלכותו לעולם ועד.",
    sources: [
      [
        "בא לו אצל פרו, ופרו היה עומד בין האולם ולמזבח, ראשו לדרום ופניו למערב, והכהן עומד במזרח ופניו למערב, וסומך שתי ידיו עליו ומתודה",
        "יומא ג:ח",
      ],
      [
        "והן עונין אחריו, ברוך שם כבוד מלכותו לעולם ועד",
        "יומא ג:ח",
      ],
    ],
    view: () => view(beforeUlam(-74, CZ - 8), [30, 18, -30]),
  },
  {
    id: "goral",
    seconds: 18,
    hours: [7, 7.3],
    title: "הגורלות",
    text: "בא לו למזרח העזרה לצפון המזבח, הסגן מימינו וראש בית אב משמאלו; שם שני שעירים וקלפי ובה שני גורלות. טורף בקלפי ומעלה את שניהם, ונותן על שני השעירים ואומר: לה׳ חטאת.",
    sources: [
      [
        "בא לו למזרח העזרה, לצפון המזבח, הסגן מימינו וראש בית אב משמאלו. ושם שני שעירים, וקלפי היתה שם ובה שני גורלות",
        "יומא ג:ט",
      ],
      [
        "טרף בקלפי והעלה שני גורלות... אם של שם עלה בימינו, הסגן אומר לו, אישי כהן גדול, הגבה ימינך... נתנו על שני השעירים ואומר, ליי חטאת",
        "יומא ד:א",
      ],
    ],
    view: view([XE - 30, YK, CZ + 20], [35, 22, 30]),
  },
  {
    id: "vidui2",
    seconds: 16,
    hours: [7.3, 7.5],
    title: "לשון של זהורית והווידוי השני",
    text: "קושר לשון של זהורית בראש השעיר המשתלח ומעמידו כנגד בית שילוחו, ואת הנשחט כנגד בית שחיטתו. בא אצל פרו שנייה, סומך ומתוודה על עצמו ועל ביתו ועל בני אהרן.",
    sources: [
      [
        "קשר לשון של זהורית בראש שעיר המשתלח והעמידו כנגד בית שלוחו, ולנשחט כנגד בית שחיטתו. בא לו אצל פרו שניה, וסומך שתי ידיו עליו ומתודה",
        "יומא ד:ב",
      ],
    ],
    reconstruction: ["בית שילוחו כאן כלפי שער ניקנור"],
    view: () => view(beforeUlam(-74, CZ - 8), [45, 25, 30]),
  },
  {
    id: "shechita",
    seconds: 24,
    hours: [7.5, 7.7],
    title: "שחיטת הפר והמחתה",
    text: "שוחטו ומקבל במזרק את דמו, ונותנו למי שממרס בו על הרובד הרביעי שבהיכל שלא יקרוש. נוטל מחתה של זהב, עולה לראש המזבח באמצע הכבש וחותה מן הגחלים המאוכלות הפנימיות.",
    sources: [
      [
        "שחטו וקבל במזרק את דמו, ונתנו למי שהוא ממרס בו על הרבד הרביעי שבהיכל, כדי שלא יקרש. נטל מחתה ועלה לראש המזבח... וחותה מן המעכלות הפנימיות, וירד",
        "יומא ד:ג",
      ],
      ["בכל יום היה חותה בשל כסף... והיום חותה בשל זהב ובה היה מכניס", "יומא ד:ד"],
      ["בכל יום כהנים עולים במזרחו של כבש ויורדין במערבו, והיום כהן גדול עולה באמצע ויורד באמצע", "יומא ד:ה"],
    ],
    reconstruction: ["הרובד הרביעי שבהיכל כאן כמה אמות בתוך הפתח"],
    view: view([-51, YK + 4, 45], [45, 35, -40]),
  },
  {
    id: "ketoret",
    seconds: 28,
    hours: [7.7, 7.9],
    title: "הקטורת בקודש הקודשים",
    text: "חופן מלוא חופניו לתוך הכף, נוטל את המחתה בימינו ואת הכף בשמאלו, ומהלך בהיכל עד שמגיע בין שתי הפרוכות. מהלך ביניהן עד הצפון, הופך פניו לדרום ומהלך לשמאלו עם הפרוכת עד שמגיע לארון – ומשנטל הארון, לאבן השתייה. צובר את הקטורת על הגחלים, ומתמלא כל הבית עשן. יוצא, ומתפלל תפילה קצרה בבית החיצון.",
    sources: [
      [
        "נטל את המחתה בימינו ואת הכף בשמאלו. היה מהלך בהיכל, עד שמגיע לבין שתי הפרכות... החיצונה היתה פרופה מן הדרום, והפנימית מן הצפון. מהלך ביניהן, עד שמגיע לצפון. הגיע לצפון, הופך פניו לדרום, מהלך לשמאלו עם הפרכת עד שהוא מגיע לארון",
        "יומא ה:א",
      ],
      [
        "צבר את הקטרת על גבי גחלים, ונתמלא כל הבית כלו עשן. יצא ובא לו בדרך בית כניסתו, ומתפלל תפלה קצרה בבית החיצון",
        "יומא ה:א",
      ],
      ["משנטל הארון, אבן היתה שם מימות נביאים ראשונים, ושתיה היתה נקראת... ועליה היה נותן", "יומא ה:ב"],
    ],
    view: view(HEICHAL.goldenAltar, [32, 10, 10]),
  },
  {
    id: "damPar",
    seconds: 18,
    hours: [7.9, 8.1],
    title: "הזאת דם הפר",
    text: "נוטל את הדם מן הממרס בו, נכנס למקום שנכנס ועומד במקום שעמד, ומזה אחת למעלה ושבע למטה, כמצליף: אחת, אחת ואחת, אחת ושתיים... יוצא ומניחו על כן הזהב שבהיכל.",
    sources: [
      [
        "נטל את הדם ממי שהיה ממרס בו, נכנס למקום שנכנס, ועמד במקום שעמד, והזה ממנו אחת למעלה ושבע למטה... אלא כמצליף",
        "יומא ה:ג",
      ],
      ["יצא והניחו על כן הזהב שבהיכל", "יומא ה:ג"],
    ],
    view: view(HEICHAL.evenShetiyah, [30, 10, 8]),
  },
  {
    id: "seir",
    seconds: 30,
    hours: [8.1, 8.4],
    title: "דם השעיר, הפרוכת ומזבח הזהב",
    text: "שוחט את השעיר ומזה מדמו כדם הפר, ומניחו על הכן השני. מזה מדם הפר ומדם השעיר על הפרוכת שכנגד הארון מבחוץ, מערה זה לתוך זה, ונותן על קרנות מזבח הזהב ועל טהרו שבע פעמים.",
    sources: [
      [
        "הביאו לו את השעיר, שחטו וקבל במזרק את דמו. נכנס למקום שנכנס, ועמד במקום שעמד, והזה ממנו אחת למעלה ושבע למטה... יצא והניחו על כן השני שהיה בהיכל",
        "יומא ה:ד",
      ],
      ["והזה ממנו על הפרכת שכנגד הארון מבחוץ, אחת למעלה ושבע למטה", "יומא ה:ד"],
      [
        "התחיל מחטא ויורד. מהיכן הוא מתחיל, מקרן מזרחית צפונית, צפונית מערבית, מערבית דרומית, דרומית מזרחית",
        "יומא ה:ה",
      ],
      ["הזה על טהרו של מזבח שבע פעמים, ושירי הדם היה שופך על יסוד מערבי של מזבח החיצון", "יומא ה:ו"],
    ],
    reconstruction: ["השוחט את השעיר הוא הכהן הגדול עצמו, כמשנה, ומקום השחיטה כאן בצפון"],
    view: view([HEICHAL.outerParochet + 8, HEICHAL.goldenAltar[1], CZ], [30, 9, -10]),
  },
  {
    id: "mishtaleach",
    seconds: 30,
    hours: [8.4, 8.8],
    title: "השעיר המשתלח",
    text: "בא אצל השעיר המשתלח, סומך שתי ידיו עליו ומתוודה על עמו בית ישראל. הכהנים והעם העומדים בעזרה, כששומעים את השם המפורש יוצא מפי כהן גדול, כורעים ומשתחווים ונופלים על פניהם. מוסרו למי שמוליכו, ויוצא דרך שער המזרח.",
    sources: [
      [
        "בא לו אצל שעיר המשתלח וסומך שתי ידיו עליו ומתודה. וכך היה אומר, אנא השם, עוו פשעו חטאו לפניך עמך בית ישראל",
        "יומא ו:ב",
      ],
      [
        "והכהנים והעם העומדים בעזרה, כשהיו שומעים שם המפרש שהוא יוצא מפי כהן גדול, היו כורעים ומשתחוים ונופלים על פניהם, ואומרים, ברוך שם כבוד מלכותו לעולם ועד",
        "יומא ו:ב",
      ],
      ["מסרו למי שהיה מוליכו", "יומא ו:ג"],
      ["עשר סכות מירושלים ועד צוק", "יומא ו:ד"],
    ],
    reconstruction: ["דרכו החוצה – דרך עזרת נשים ושער שושן"],
    view: view([XE + 40, YN + 10, CZ], [60, 50, -70]),
  },
  {
    id: "reading",
    seconds: 18,
    hours: [9.5, 10],
    title: "קריאת הכהן הגדול",
    text: "חזן הכנסת נוטל ספר תורה ונותנו לראש הכנסת, וראש הכנסת לסגן, והסגן לכהן גדול; הכהן הגדול עומד ומקבל, וקורא עומד „אחרי מות” ו„אך בעשור”. באותה שעה מוציאים את הפר ואת השעיר הנשרפים, והרואה זה אינו רואה זה.",
    sources: [
      [
        "חזן הכנסת נוטל ספר תורה ונותנו לראש הכנסת, וראש הכנסת נותנו לסגן, והסגן נותנו לכהן גדול, וכהן גדול עומד ומקבל וקורא עומד, וקורא אחרי מות ואך בעשור",
        "יומא ז:א",
      ],
      ["רב חסדא: בעזרת נשים", "יומא סט:"],
      [
        "הרואה כהן גדול כשהוא קורא, אינו רואה פר ושעיר הנשרפים... שהיתה דרך רחוקה, ומלאכת שניהן שוה כאחת",
        "יומא ז:ב",
      ],
      ["קלען במקלעות, והוציאן לבית השרפה", "יומא ו:ז"],
    ],
    view: view([EZRAT_NASHIM.x - 30, YN, CZ], [40, 25, -35]),
  },
  {
    id: "musaf",
    seconds: 24,
    hours: [10.5, 11.5],
    title: "המוספים בבגדי זהב",
    text: "קידש ידיו ורגליו, פשט וטבל ולבש בגדי זהב, ויצא ועשה את אילו ואת איל העם ואת שבעת הכבשים.",
    sources: [
      [
        "הביאו לו בגדי זהב, ולבש, וקדש ידיו ורגליו, ויצא ועשה את אילו ואת איל העם, ואת שבעת כבשים תמימים בני שנה, דברי רבי אליעזר",
        "יומא ז:ג",
      ],
    ],
    reconstruction: ["סדר המוספים כרבי אליעזר; רבי עקיבא חולק"],
    view: view([-51, YK, 80], [45, 40, 45]),
  },
  {
    id: "hotzaah",
    seconds: 22,
    hours: [15, 15.4],
    title: "הוצאת הכף והמחתה",
    text: "טובל ולובש בגדי לבן, ונכנס לקודש הקודשים להוציא את הכף ואת המחתה.",
    sources: [["הביאו לו בגדי לבן, ולבש, וקדש ידיו ורגליו. נכנס להוציא את הכף ואת המחתה", "יומא ז:ד"]],
    view: view(HEICHAL.goldenAltar, [32, 10, -10]),
  },
  {
    id: "end",
    seconds: 24,
    hours: [16.5, 18.2],
    title: "תמיד של בין הערבים, ויציאתו בשלום",
    text: "טובל ולובש בגדי זהב, נכנס להקטיר קטורת של בין הערביים ולהטיב את הנרות; קידש ידיו ורגליו ופשט, לבש בגדי עצמו, ומלווים אותו עד ביתו. ויום טוב היה עושה לאוהביו בשעה שיצא בשלום מן הקודש.",
    sources: [
      [
        "הביאו לו בגדי זהב ולבש... ונכנס להקטיר קטרת של בין הערבים ולהטיב את הנרות, וקדש ידיו ורגליו, ופשט. הביאו לו בגדי עצמו, ולבש. ומלוין אותו עד ביתו. ויום טוב היה עושה לאוהביו בשעה שיצא בשלום מן הקדש",
        "יומא ז:ד",
      ],
    ],
    view: view([XE + 20, YN + 4, CZ], [55, 35, -60]),
  },
];

function build({ T, E, end, actor, thing, sound }) {
  // Yoma 3:8, 4:2, 6:2: they answer him, Baruch shem kevod malchuto.
  sound("answer", T.vidui1 + 11);
  sound("answer", T.vidui2 + 11);
  sound("answer", T.mishtaleach + 16);

  const m = mizbeach();
  const parvah = chamber("lishkatHaparvah");
  const waterGate = southGate("שער המים");
  const kiyor = POSITIONS.kiyor;

  const firstPool = [waterGate + 7, 0, ZS - 24];
  const bull = beforeUlam(-74, CZ - 8);
  const lotsAt = [XE - 30, YK, CZ + 20];
  const ringAt = [m.x - 10, YK, m.z + m.half + 11];
  const goatsAt = [m.x + 6, YK, m.z + m.half + 11];
  const fourthRow = [HEICHAL.door[0] - 4, HEICHAL.door[1], CZ + 3];
  const kanim = [
    [HEICHAL.door[0] - 7, HEICHAL.door[1], CZ + 6],
    [HEICHAL.door[0] - 7, HEICHAL.door[1], CZ - 6],
  ];
  const inside = intoKodeshHakodashim();
  const out = [...inside].reverse();
  const toHeichal = [[m.x - m.half - 3, YK, CZ], ...upToUlam(CZ), HEICHAL.inside];
  const fromHeichal = [...toHeichal].reverse();

  // Things set out over the day.
  thing(pool, firstPool, { options: { width: 4, depth: 4 }, from: T.tevilah, to: E.tevilah });
  thing(sheet, [firstPool[0], 0, firstPool[2] + 4], { from: T.tevilah, to: E.tevilah });

  const roofPool = [parvah.roof[0], parvah.roof[1], parvah.roof[2]];
  const screen = parvah.side === "north" ? -4 : 4;

  for (const [from, to] of [
    [T.linen + 4, T.linen + 10],
    [T.musaf + 8, T.musaf + 14],
    [T.hotzaah, T.hotzaah + 5],
    [T.end, T.end + 5],
  ]) {
    thing(pool, roofPool, { options: { width: 4, depth: 4 }, from, to });
    thing(sheet, [roofPool[0], roofPool[1], roofPool[2] + screen], { from, to });
  }

  thing(kalpi, [lotsAt[0], YK, lotsAt[2] + 1.5], { from: T.goral, to: E.vidui2 });
  for (const at of kanim) thing(kan, at, { from: T.ketoret });

  // The Kohen Gadol, in his golden garments, in white, and in his own.
  const kg = actor([kohenGadolGold(), kohenGadolLinen(), kohenGadolOwn()], firstPool, NORTH).look(0, OWN);

  // Up to the pool on the roof, immersed and dressed anew.
  const immerse = (at, look) => {
    const from = kg.time;

    kg.to(from, at).at(from + 1.5).look(from + 2, look).at(from + 3.5);
  };

  // Yoma 3:3-4: in the chol, then up by the water gate.
  kg.at(T.tevilah + 3).look(T.tevilah + 7, GOLD).at(T.tevilah + 9);
  kg.go([[waterGate, 0, ZS - 20], [waterGate, YK, ZS - 2], [waterGate, YK, ZS + 6]], { until: E.tevilah });

  // Yoma 3:4: the tamid.
  kg.go([[kiyor.x + 3, YK, kiyor.z + 2]], { until: T.tamid + 3 })
    .turn(WEST)
    .pose(T.tamid + 3, T.tamid + 4.5, "pour")
    .at(T.tamid + 4.5)
    .go([[m.x - m.half - 4, YK, m.z], [ringAt[0] + 2.2, YK, ringAt[2]]], { until: T.tamid + 9 })
    .turn(WEST)
    .pose(T.tamid + 9, T.tamid + 11, "pour")
    .at(T.tamid + 11)
    .go([[m.x + m.half + 1.5, YK, m.z + m.half + 1.5]], { until: T.tamid + 14 })
    .turn(-Math.PI * 0.75)
    .pose(T.tamid + 14, T.tamid + 16, "pour");
  kg.hold(T.tamid + 10, T.tamid + 16, mizrak(), { both: true });

  actor(animal("lamb"), ringAt, WEST).show(T.tamid, T.tamid + 12);

  // Yoma 3:6: to Beit HaParvah; on its roof, into white.
  kg.at(T.linen).go([parvah.door], { until: T.linen + 5 });
  immerse(roofPool, LINEN);
  kg.to(kg.time, parvah.door).turn(parvah.inward);

  // Yoma 3:8: the first confession, on his bull.
  actor(animal("bull"), bull, WEST).show(T.vidui1, E.shechita).at(T.shechita + 2).to(T.shechita + 4, [ringAt[0], YK, ringAt[2] + 4], WEST);

  kg.at(T.vidui1)
    .go([[bull[0] + 6, YK, parvah.door[2]], [bull[0] + 4.5, bull[1], bull[2] + 2.2]], { until: T.vidui1 + 5 })
    .turn(WEST)
    .pose(T.vidui1 + 5, E.vidui1, "lean");

  // Yoma 3:9-4:1: the lots, with the segan at his right and the head of the
  // father's house at his left.
  const lotFace = SOUTH;

  kg.at(T.goral)
    .go([[lotsAt[0], YK, lotsAt[2]]], { until: T.goral + 6 })
    .turn(lotFace)
    .pose(T.goral + 7, T.goral + 9, "shake")
    .pose(T.goral + 9, T.goral + 13, "raise");

  for (const side of [-1, 1]) {
    actor(kohen(), [lotsAt[0] - side * 2, YK, lotsAt[2] + 0.5], lotFace).show(T.goral, E.vidui2);
  }

  const goats = [-1, 1].map((side) =>
    actor(animal("goat"), [lotsAt[0] - side * 1.6, YK, lotsAt[2] - 3], NORTH),
  );

  // Yoma 4:2: the one to be sent faces its way out; the other, its slaughter.
  const [forHashem, forAzazel] = goats;

  forAzazel.at(T.vidui2 + 2).go([[XE - 4, YY, CZ - 3]], { until: T.vidui2 + 8 }).turn(EAST);
  forHashem.at(T.vidui2 + 2).go([goatsAt], { until: T.vidui2 + 8 }).turn(WEST);
  kg.pose(T.vidui2 + 1, T.vidui2 + 3, "pour");

  kg.at(T.vidui2 + 3)
    .go([[bull[0] + 4.5, bull[1], bull[2] + 2.2]], { until: T.vidui2 + 7 })
    .turn(WEST)
    .pose(T.vidui2 + 7, E.vidui2, "lean");

  // Yoma 4:3: the bull, its blood to the one who stirs it, and the coals.
  kg.at(T.shechita + 2)
    .go([[ringAt[0] + 2.2, YK, ringAt[2] + 4]], { until: T.shechita + 5 })
    .turn(WEST)
    .pose(T.shechita + 5, T.shechita + 7, "pour")
    .at(T.shechita + 7)
    .go([[m.x, YK, m.rampFoot - 1], ...rampUp(m.x).slice(1)], { until: T.shechita + 16.5 })
    .at(T.shechita + 17.5)
    .go([...rampUp(m.x).reverse().slice(1)], { until: E.shechita - 1 });
  kg.hold(T.shechita + 6, T.shechita + 8, mizrak(), { both: true });

  const stirrer = actor(kohen(), [ringAt[0] + 4, YK, ringAt[2] + 1], WEST)
    .show(T.shechita, E.seir)
    .at(T.shechita + 8)
    .go([[m.x - m.half - 3, YK, CZ + 3], ...upToUlam(CZ + 3), fourthRow], { until: E.shechita })
    .turn(WEST)
    .pose(E.shechita, T.damPar + 3, "shake");

  stirrer.hold(T.shechita + 8, T.damPar + 3, mizrak(), { both: true });

  // Yoma 5:1-2: into the Kodesh HaKodashim with the coals and the incense.
  kg.hold(T.shechita + 15, T.ketoret + 17, machta(C.gold))
    .hold(T.ketoret, T.ketoret + 17, kaf(), { hand: "left" })
    .at(T.ketoret)
    .go([...toHeichal, ...inside], { until: T.ketoret + 15 })
    .turn(WEST)
    .pose(T.ketoret + 15, T.ketoret + 18, "pour")
    .at(T.ketoret + 18)
    .go([...out, HEICHAL.inside.map((v, i) => v - [3, 0, 0][i])], { until: E.ketoret - 3 })
    .turn(WEST)
    .pose(E.ketoret - 3, E.ketoret, "raise");

  thing(machtaLeft, HEICHAL.evenShetiyah, { from: T.ketoret + 17, to: T.hotzaah + 16 });
  thing(smoke, HEICHAL.evenShetiyah, {
    options: { puffs: 10, spread: 3, size: 2 },
    from: T.ketoret + 17,
    to: T.hotzaah,
  });

  // Yoma 5:3: the blood of the bull, then on the gold stand.
  kg.at(T.damPar)
    .go([fourthRow.map((v, i) => v - [1.5, 0, 0][i])], { until: T.damPar + 2 })
    .hold(T.damPar + 3, T.damPar + 15, mizrak(), { both: true })
    .at(T.damPar + 3)
    .go(inside, { until: T.damPar + 8 })
    .turn(WEST)
    .pose(T.damPar + 8, T.damPar + 11, "sprinkle")
    .at(T.damPar + 11)
    .go([...out, kanim[0].map((v, i) => v + [0, 0, -1.5][i])], { until: T.damPar + 15 })
    .turn(NORTH)
    .pose(T.damPar + 15, E.damPar, "pour");

  // Yoma 5:4-6: the goat; the parochet from without; the golden altar.
  forHashem.at(T.seir).to(T.seir + 0.5, [ringAt[0], YK, ringAt[2]], WEST);
  kg.at(T.seir)
    .go([...fromHeichal.slice(1, -1), [ringAt[0] + 2.2, YK, ringAt[2]]], { until: T.seir + 4 })
    .turn(WEST)
    .pose(T.seir + 4, T.seir + 5, "pour")
    .hold(T.seir + 5, T.seir + 21, mizrak(), { both: true })
    .go([[m.x - m.half - 3, YK, CZ], ...upToUlam(CZ), HEICHAL.inside, ...inside], { until: T.seir + 16 })
    .pose(T.seir + 16, T.seir + 18, "sprinkle")
    .go([...out, [HEICHAL.outerParochet + 2, HEICHAL.door[1], CZ]], { until: T.seir + 21 })
    .turn(WEST)
    .pose(T.seir + 21, T.seir + 24, "sprinkle")
    .at(T.seir + 24)
    .go([HEICHAL.goldenAltar.map((v, i) => v + [1.5, 0, 1.5][i])], { until: T.seir + 25.5 })
    .turn(-Math.PI * 0.75)
    .pose(T.seir + 25.5, E.seir, "sprinkle");

  // Yoma 6:2-6: the goat sent away, and all who hear the Name fall on
  // their faces.
  const leader = actor(yisraelOf(7), [XE - 2, YY, CZ - 5], WEST).show(T.mishtaleach, E.mishtaleach);
  const away = [
    NIKANOR_GATE,
    [NIKANOR_GATE[0] + 10, YY, CZ - 2],
    nikanorStep(15, CZ - 2),
    [EAST_GATE[0], YN, CZ - 2],
    [BELOW_EAST_GATE[0], 0, CZ - 2],
    [SHUSHAN[0], 0, CZ - 2],
  ];

  kg.at(T.mishtaleach)
    .go([...fromHeichal.slice(0, -1), [XE - 2, YY, CZ - 0.5]], { until: T.mishtaleach + 12 })
    .turn(EAST)
    .pose(T.mishtaleach + 12, T.mishtaleach + 18, "lean");
  leader.at(T.mishtaleach + 18).go(away, { until: E.mishtaleach });
  forAzazel.at(T.mishtaleach + 18).go(away.map(([x, y, z]) => [x + 1.5, y, z + 1.5]), { until: E.mishtaleach });
  forAzazel.show(T.goral, E.mishtaleach);
  forHashem.show(T.goral, T.seir + 5);

  // Yoma 7:1: the reading, in the Ezrat Nashim (Yoma 69b).
  const lectern = [EZRAT_NASHIM.x - 40, YN, CZ];
  const passers = row(3, [lectern[0] + 7, YN, CZ - 4], [lectern[0] + 3, YN, CZ - 2]);

  kg.at(T.reading)
    .go([NIKANOR_GATE, nikanorStep(15, CZ), lectern], { until: T.reading + 6 })
    .turn(EAST)
    .hold(T.reading + 11, E.reading, scroll(), { both: true });

  passers.forEach((at, i) => {
    actor(kohen(), at, WEST)
      .show(T.reading, E.reading)
      .hold(T.reading + 5 + i * 2, T.reading + 7 + i * 2, scroll(), { both: true });
  });

  ring(18, [lectern[0] + 12, YN, CZ], 9, Math.PI).forEach((at, i) => {
    actor(i % 3 === 2 ? womanOf(i) : yisraelOf(i), at, toward(at, lectern)).show(T.reading, E.reading);
  });

  // Yoma 6:7: the bull and goat that are burnt, carried out.
  ["bull", "goat"].forEach((kind, i) => {
    const from = [ringAt[0] + i * 5, YK, ringAt[2] + 3];
    const exit = [XE - 65 - i * 3, YK, ZN + 20];
    const carried = actor(animal(kind), from, NORTH).show(T.reading, E.reading);

    carried.at(T.reading + 2).go([[from[0], YK, ZN - 4], exit], { until: E.reading });

    for (const side of [-1, 1]) {
      actor(kohen(), [from[0] + side * 1.5, YK, from[2] - 1], NORTH)
        .show(T.reading, E.reading)
        .pose(T.reading, E.reading, "carry")
        .at(T.reading + 2)
        .go([[from[0] + side * 1.5, YK, ZN - 5], [exit[0] + side * 1.5, YK, exit[2] - 1]], { until: E.reading });
    }
  });

  // Yoma 7:3: in gold, the rams.
  kg.at(T.musaf).go([NIKANOR_GATE, parvah.door], { until: T.musaf + 9 });
  immerse(roofPool, GOLD);
  kg.to(kg.time, parvah.door)
    .go([[m.x, YK, m.rampFoot - 1], ...rampUp(m.x).slice(1)], { until: E.musaf - 2 });

  for (let i = 0; i < 2; i++) actor(animal("ram"), [ringAt[0] + 4 + i * 4, YK, ringAt[2] + 1], WEST).show(T.musaf, E.musaf);

  for (let i = 0; i < 7; i++) {
    actor(animal("lamb"), [ringAt[0] + 14 + (i % 4) * 3, YK, ringAt[2] + 1 + Math.floor(i / 4) * 3], WEST).show(
      T.musaf,
      E.musaf,
    );
  }

  // Yoma 7:4: in white, the kaf and machta out of the Kodesh HaKodashim.
  kg.at(T.hotzaah).to(T.hotzaah + 0.5, parvah.door);
  immerse(roofPool, LINEN);
  kg.to(kg.time, parvah.door)
    .go([...toHeichal, ...inside], { until: T.hotzaah + 16 })
    .hold(T.hotzaah + 16, E.hotzaah, machta(C.gold))
    .hold(T.hotzaah + 16, E.hotzaah, kaf(), { hand: "left" })
    .go(out, { until: E.hotzaah });

  // Yoma 7:4: gold for the evening incense and lamps; then his own clothes,
  // and all go with him to his house.
  kg.to(T.end + 0.5, parvah.door);
  immerse(roofPool, GOLD);
  kg.to(kg.time, parvah.door)
    .go([...toHeichal, HEICHAL.goldenAltar.map((v, i) => v + [2, 0, 0][i])], { until: T.end + 13 })
    .turn(WEST)
    .pose(T.end + 13, T.end + 14.5, "pour")
    .look(T.end + 14.5, OWN)
    .go([...fromHeichal, [XE - 3, YY, CZ], NIKANOR_GATE, nikanorStep(15, CZ), EAST_GATE], { until: end });

  for (let i = 0; i < 10; i++) {
    const at = [XE + 10 + (i % 5) * 2, YN, CZ + (i < 5 ? -3 : 3)];

    actor(yisraelOf(i + 20), at, EAST)
      .show(T.end + 15, end)
      .at(T.end + 16.5)
      .go([[EAST_GATE[0] - 12 + (i % 5) * 2.5, YN, at[2]]], { until: end });
  }

  // The kohanim and the people in the courts, who answer and fall on their
  // faces at each confession.
  const bows = [
    [T.vidui1 + 11, E.vidui1],
    [T.goral + 13, E.goral],
    [T.vidui2 + 11, E.vidui2],
    [T.mishtaleach + 14, T.mishtaleach + 18],
  ];
  let n = 0;

  for (const x of [XE - 7, XE - 4]) {
    for (const side of [-1, 1]) {
      for (let k = 0; k < 6; k++) {
        const a = actor(yisraelOf(n++), [x, YY, CZ + side * (7 + k * 3)], WEST).show(T.vidui1, E.mishtaleach);

        for (const [from, to] of bows) a.pose(from, to, "prostrate");
      }
    }
  }

  row(8, [m.x + m.half + 6, YK, ZS + 8], [m.x + m.half + 6, YK, ZS + 30]).forEach((at) => {
    const a = actor(kohen(), at, WEST).show(T.vidui1, E.mishtaleach);

    for (const [from, to] of bows) a.pose(from, to, "prostrate");
  });
}

// Yoma 5:1: the machta set down between the poles, on the stone.
function machtaLeft(g) {
  g.add(machta(C.gold));
}

export const yomKippur = {
  id: "yomKippur",
  group: "מועדים",
  label: "עבודת יום הכיפורים",
  steps,
  build,
  // Yoma 7:4: the service runs on to the evening; the gates stay open
  // until the Kohen Gadol has gone out (the hours are reconstruction).
  gates: {
    heichalWicket: { closes: 18.3 },
    heichalGate: { closes: 18.3 },
    azarahGates: { closes: 18.4 },
    mountGates: { closes: 18.5 },
  },
};
