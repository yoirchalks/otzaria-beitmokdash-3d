import * as THREE from "three";
import { P } from "../buildings/props/materials.js";
import { box } from "../buildings/props/shapes.js";
import { POSITIONS } from "../layout/positions.js";
import { chosenOpinion } from "../opinions.js";
import {
  aravah,
  chacham,
  flask,
  holding,
  instrument,
  jug,
  kohen,
  leviOf,
  lulav,
  menorahFlames,
  pirchaKehunah,
  silverBowls,
  tallMenorah,
  womanOf,
  yisraelOf,
} from "./cast.js";
import {
  CZ,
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
  ZS,
  mizbeach,
  nikanorStep,
  rampUp,
  ring,
  row,
  southGate,
  toward,
  view,
} from "./places.js";

// Sukkot: the rejoicing of Beit HaShoevah at night, the trumpets at
// cockcrow, the water libation with the morning tamid, the aravot and the
// circling of the Mizbeach, in the order of Mishnah Sukkah 4-5. A day of
// Chol HaMoed (one circling). How many menorot there are and where they
// stand, who stands where, the paths and the hours are reconstruction.

const NX = POSITIONS.nikanor.x;
const MENORAH = 50;

// Sukkah 52b: the menorah fifty amot high. Its four ladders lean from nine
// amot out to its bowls (see cast.js); a youth on one at height `h`.
const LADDER_FOOT = 9;
const LADDER_LEAN = 7 / MENORAH;
// Below 0, on the floor that far out from its foot.
const onLadder = ([x, , z], angle, h) => {
  const r = LADDER_FOOT - h * LADDER_LEAN + 0.8;

  return [
    x + Math.sin(angle) * r,
    YN + Math.max(h, 0),
    z + Math.cos(angle) * r,
  ];
};

const MENOROT = [
  [EN.x - 12, YN, CZ - 24],
  [EN.x - 12, YN, CZ + 24],
  [EN.x + 22, YN, CZ - 24],
  [EN.x + 22, YN, CZ + 24],
];
const DANCE = [EN.x + 5, YN, CZ];
// The light of the menorot, in candela (amot): bright enough to light the
// whole Ezrat Nashim, as "no courtyard in Jerusalem" was without it (Sukkah
// 5:3); its strength is reconstruction.
const MENORAH_LIGHT = 8000;
const MENORAH_LIGHT_COLOUR = 0xffb45c;
// The torches of the dancers, together, low over the dance.
const TORCH_LIGHT = 90;
const TORCH_LIGHT_COLOUR = 0xff5a28;
// The balcony round the Ezrat Nashim (see ezratNashim/balcony.js).
const BALCONY = { height: 6, inset: 2.5, length: 55 };

const m = () => mizbeach();

const steps = [
  {
    id: "menorot",
    seconds: 26,
    hours: [18.6, 19.2],
    title: "המנורות בעזרת נשים",
    text: "במוצאי יום טוב הראשון של חג יורדים לעזרת נשים ומתקנים שם תיקון גדול: הנשים למעלה, על הגזוזטרה, והאנשים למטה. מנורות של זהב עומדות שם, גובהן חמישים אמה, ארבעה ספלים של זהב בראשיהן וארבעה סולמות לכל אחת; ארבעה ילדים מפרחי כהונה עולים בסולמות וכדי שמן בידיהם, ומטילים לכל ספל וספל.",
    sources: [
      [
        "במוצאי יום טוב הראשון של חג, ירדו לעזרת נשים, ומתקנין שם תקון גדול. ומנורות של זהב היו שם, וארבעה ספלים של זהב בראשיהן, וארבעה סלמות לכל אחד ואחד, וארבעה ילדים מפרחי כהנה ובידיהם כדים של שמן של מאה ועשרים לג, שהן מטילין לכל ספל וספל",
        "סוכה ה:ב",
      ],
      [
        "מאי תיקון גדול? ... חלקה היתה בראשונה, והקיפוה גזוזטרא, והתקינו שיהו נשים יושבות מלמעלה ואנשים מלמטה",
        "סוכה נא:",
      ],
      [
        "תנא: גובהה של מנורה חמשים אמה... ובידיהם כדי שמן של שלשים שלשים לוג, שהם כולם מאה ועשרים לוג",
        "סוכה נב:",
      ],
    ],
    reconstruction: [
      "ארבע מנורות, ומקומן בעזרה",
      "צורת המנורה והסולמות",
      "גילם ומראם של פרחי הכהונה",
      "לשיטת רש״י, הלוחות על הזיזים מוצגים לשמחה",
      "השעה",
    ],
    view: view([EN.x + 5, YN + 20, CZ], [70, 40, -115]),
  },
  {
    id: "light",
    seconds: 12,
    hours: [19.2, 19.6],
    title: "ההדלקה",
    text: "מבלאי מכנסי הכהנים ומהמייניהם עושים פתילות, ובהן מדליקים; ולא היתה חצר בירושלים שאינה מאירה מאור בית השואבה.",
    sources: [
      [
        "מבלאי מכנסי כהנים ומהמייניהן מהן היו מפקיעין, ובהן היו מדליקין, ולא היתה חצר בירושלים שאינה מאירה מאור בית השואבה",
        "סוכה ה:ג",
      ],
    ],
    view: view([EN.x + 5, YN + 46, CZ], [55, 20, -75]),
  },
  {
    id: "simchah",
    seconds: 30,
    hours: [20, 23.5],
    title: "שמחת בית השואבה",
    text: "חסידים ואנשי מעשה מרקדים לפני העם באבוקות של אור שבידיהם, ואומרים לפניהם דברי שירות ותשבחות. הלויים, בכנורות ובנבלים ובמצלתיים ובחצוצרות ובכלי שיר בלא מספר, עומדים על חמש עשרה מעלות היורדות מעזרת ישראל לעזרת נשים, כנגד חמשה עשר שיר המעלות שבתהלים.",
    sources: [
      ["כל מי שלא ראה שמחת בית השואבה, לא ראה שמחה מימיו", "סוכה ה:א"],
      [
        "חסידים ואנשי מעשה היו מרקדים לפניהם באבוקות של אור שבידיהן, ואומרים לפניהן דברי שירות ותשבחות",
        "סוכה ה:ד",
      ],
      [
        "והלוים בכנורות ובנבלים ובמצלתים ובחצוצרות ובכלי שיר בלא מספר, על חמש עשרה מעלות היורדות מעזרת ישראל לעזרת נשים, כנגד חמשה עשר שיר המעלות שבתהלים",
        "סוכה ה:ד",
      ],
    ],
    reconstruction: [
      "מקום הרוקדים והעם",
      "מראה הרוקדים: זקנים עטופים בטלית לבנה",
      "כלי השיר ומספר הלויים",
    ],
    view: view([NX + 22, YN + 4, CZ], [62, 30, -60]),
  },
  {
    id: "shachar",
    seconds: 30,
    hours: [4.6, 5.1],
    title: "התקיעות בקריאת הגבר",
    text: "שני כהנים עומדים בשער העליון היורד מעזרת ישראל לעזרת נשים, ושתי חצוצרות בידיהם. קרא הגבר – תוקעים ומריעים ותוקעים; הגיעו למעלה העשירית – תוקעים ומריעים ותוקעים; הגיעו לעזרה – תוקעים ומריעים ותוקעים; והולכים ותוקעים עד שמגיעים לשער היוצא למזרח.",
    sources: [
      [
        "ועמדו שני כהנים בשער העליון שיורד מעזרת ישראל לעזרת נשים, ושתי חצוצרות בידיהן. קרא הגבר, תקעו והריעו ותקעו. הגיעו למעלה עשירית, תקעו והריעו ותקעו. הגיעו לעזרה, תקעו והריעו ותקעו. היו תוקעין והולכין, עד שמגיעין לשער היוצא מזרח",
        "סוכה ה:ד",
      ],
    ],
    reconstruction: ["העם הולכים אחריהם"],
    view: view([NX + 30, YN + 2, CZ], [45, 28, -55]),
  },
  {
    id: "kedmah",
    seconds: 12,
    hours: [5.1, 5.3],
    title: "ואנו ליה עינינו",
    text: "בשער היוצא ממזרח הופכים פניהם למערב ואומרים: אבותינו שהיו במקום הזה אחוריהם אל היכל ה׳ ופניהם קדמה, והמה משתחווים קדמה לשמש – ואנו ליה עינינו.",
    sources: [
      [
        "הגיעו לשער היוצא ממזרח, הפכו פניהן למערב, ואמרו, אבותינו שהיו במקום הזה אחוריהם אל היכל ה' ופניהם קדמה, והמה משתחוים קדמה לשמש, ואנו ליה עינינו. רבי יהודה אומר, היו שונין ואומרין, אנו ליה, וליה עינינו",
        "סוכה ה:ד",
      ],
    ],
    view: view([EAST_GATE[0] - 8, YN + 2, CZ], [-40, 18, -26]),
  },
  {
    id: "nisuch",
    seconds: 32,
    hours: [6.4, 6.8],
    title: "ניסוך המים",
    text: "צלוחית של זהב מחזקת שלושה לוגים ממלאים מן השילוח. הגיעו לשער המים – תוקעים ומריעים ותוקעים. המנסך עולה בכבש ופונה לשמאלו, ושם שני ספלים של כסף: המערבי של מים והמזרחי של יין. ולמנסך אומרים: הגבה ידך – שפעם אחת ניסך אחד על גבי רגליו, ורגמוהו כל העם באתרוגיהם.",
    sources: [
      [
        "צלוחית של זהב מחזקת שלשת לגים היה ממלא מן השלוח. הגיעו לשער המים, תקעו והריעו ותקעו. עלה בכבש ופנה לשמאלו, שני ספלים של כסף היו שם",
        "סוכה ד:ט",
      ],
      ["מערבי של מים, מזרחי של יין", "סוכה ד:ט"],
      [
        "ולמנסך אומרים לו, הגבה ידך, שפעם אחת נסך אחד על גבי רגליו, ורגמוהו כל העם באתרוגיהן",
        "סוכה ד:ט",
      ],
    ],
    reconstruction: [
      "הספלים על הקרן הדרומית מערבית",
      "יין התמיד מתנסך בשעה שהמים מתנסכים",
    ],
    view: () => {
      const { x, z, half, top } = m();

      return view([x - half + 3, top, z - half + 3], [30, 22, -42]);
    },
  },
  {
    id: "aravah",
    seconds: 22,
    hours: [7, 7.4],
    title: "מצוות ערבה",
    text: "מקום היה למטה מירושלים ונקרא מוצא; יורדים לשם ומלקטים מורביות של ערבה, ובאים וזוקפים אותן בצדי המזבח, וראשיהן כפופים על גבי המזבח. תוקעים ומריעים ותוקעים.",
    sources: [
      [
        "מצות ערבה כיצד, מקום היה למטה מירושלים, ונקרא מוצא. יורדין לשם ומלקטין משם מרביות של ערבה, ובאין וזוקפין אותן בצדי המזבח, וראשיהן כפופין על גבי המזבח. תקעו והריעו ותקעו",
        "סוכה ד:ה",
      ],
    ],
    reconstruction: [
      "מספר הערבות ומקומן",
      "הכהנים מביאים אותן דרך שער המים",
      "השעה",
    ],
    view: () => {
      const { x, z } = m();

      return view([x, YK + 5, z], [55, 42, -62]);
    },
  },
  {
    id: "hakafah",
    seconds: 32,
    hours: [9.5, 9.9],
    title: "ההקפה",
    text: "בכל יום מקיפים את המזבח פעם אחת ואומרים: אנא ה׳ הושיעה נא, אנא ה׳ הצליחה נא; וביום השביעי – שבע פעמים. בשעת פטירתם אומרים: יופי לך מזבח, יופי לך מזבח.",
    sources: [
      [
        "בכל יום מקיפין את המזבח פעם אחת, ואומרים, אנא ה' הושיעה נא, אנא ה' הצליחה נא. רבי יהודה אומר, אני והו הושיעה נא. ואותו היום מקיפין את המזבח שבע פעמים",
        "סוכה ד:ה",
      ],
      [
        "בשעת פטירתן, מה הן אומרים, יפי לך מזבח, יפי לך מזבח. רבי אליעזר אומר, ליה ולך, מזבח. ליה ולך, מזבח",
        "סוכה ד:ה",
      ],
    ],
    reconstruction: [
      "יום מימי חול המועד: הקפה אחת",
      "המקיפים כהנים, ולולביהם בידם",
      "ההקפה סביב הכבש",
    ],
    view: () => {
      const { x, z } = m();

      return view([x, YK, z], [62, 58, -78]);
    },
  },
];

// Planks on the brackets, for those who hold that the balcony was laid
// each year for the rejoicing (Rashi, Sukkah 51b).
function planks(g) {
  box(g, [BALCONY.length, 0.4, BALCONY.inset * 2], [0, -0.4, 0], P.wood);
}

// A closed way round the Mizbeach, outside the aravot and round the foot
// of the ramp, from the ramp's east side.
function aroundMizbeach() {
  const { x, z, half, rampFoot } = m();
  const d = half + 4;

  return [
    [x + 12, YK, rampFoot - 3],
    [x + d, YK, z - d],
    [x + d, YK, z + d],
    [x - d, YK, z + d],
    [x - d, YK, z - d],
    [x - 12, YK, rampFoot - 3],
    [x + 12, YK, rampFoot - 3],
  ];
}

// The way round from `s` amot along it, back to the same place.
function loopFrom(loop, s) {
  const lengths = loop
    .slice(1)
    .map((p, i) => Math.hypot(p[0] - loop[i][0], p[2] - loop[i][2]));
  let i = 0;

  while (i < lengths.length - 1 && s > lengths[i]) s -= lengths[i++];

  const u = s / lengths[i];
  const [a, b] = [loop[i], loop[i + 1]];
  const at = a.map((v, k) => v + (b[k] - v) * u);
  const rest = [...loop.slice(i + 1), ...loop.slice(1, i + 1)];

  return { at, path: [...rest, at] };
}

// The light of one menorah, over its bowls, rising as it is lit.
function menorahLight(timed, [x, y, z], from, to) {
  const light = new THREE.PointLight(MENORAH_LIGHT_COLOUR, 0, 0, 2);

  light.position.set(x, y + MENORAH + 3, z);

  return timed(light, from, to, (t, object) => {
    object.intensity = MENORAH_LIGHT * Math.min((t - from) / 1.5, 1);
  });
}

// The men standing in the Ezrat Nashim, filling it, but for the dance, the
// ladders, the steps of the Levi'im and the corner chambers.
function crowdPlaces() {
  const places = [];
  const corner = EN.half - EN.corner - 2;
  const stepsFoot = nikanorStep(15, CZ)[0] - NX + 4;
  let k = 0;

  for (let dx = -52; dx <= 54; dx += 5) {
    for (let dz = -54; dz <= 54; dz += 5) {
      // A little out of line, the same each time.
      const jx = Math.sin(k * 12.9898) * 1.2;
      const jz = Math.cos(k * 78.233) * 1.2;
      const at = [EN.x + dx + jx, YN, CZ + dz + jz];

      k++;

      if (Math.abs(dx) > corner && Math.abs(dz) > corner) continue;
      if (Math.hypot(at[0] - DANCE[0], at[2] - DANCE[2]) < 15) continue;
      if (MENOROT.some((m) => Math.hypot(at[0] - m[0], at[2] - m[2]) < 12))
        continue;
      if (Math.hypot(at[0] - NX, at[2] - CZ) < stepsFoot) continue;

      places.push(at);
    }
  }

  return places;
}

function build({ T, E, end, actor, thing, timed, sound }) {
  // Sukkah 5:1-4: the rejoicing, with kinorot, nevalim, cymbals and the
  // chalil; tekiah, teruah, tekiah at the cock's crow, at the tenth step
  // and at the court, and on to the east gate.
  sound("rejoicing", T.simchah, E.simchah);
  sound("trumpets", T.shachar + 1);
  sound("trumpets", T.shachar + 8.6);
  sound("trumpets", T.shachar + 14);
  sound("trumpets", T.shachar + 20, T.shachar + 20, { gain: 0.6 });
  // Sukkah 4:9: at the water gate; 4:5: as the aravot are stood up.
  sound("trumpets", T.nisuch + 2);
  sound("trumpets", T.aravah + 13);

  const night = E.simchah;
  const morning = T.shachar;
  const mz = m();

  // Sukkah 5:2: the menorot, and the youths with the oil up their ladders.
  MENOROT.forEach((at, n) => {
    thing(tallMenorah, at, { options: { height: MENORAH }, to: night });
    const lit = T.light + 3 + n * 0.6;

    thing(menorahFlames, at, {
      options: { height: MENORAH },
      from: lit,
      to: night,
    });
    menorahLight(timed, at, lit, night);

    for (let k = 0; k < 4; k++) {
      const angle = (k * Math.PI) / 2;
      const face = angle + Math.PI;
      const foot = onLadder(at, angle, -10);
      const top = onLadder(at, angle, MENORAH - 4);
      const start = [NX + 24 + n * 2, YN, CZ + (k - 1.5) * 2];
      const climb = T.menorot + 9 + k * 0.3;

      actor(pirchaKehunah(), start, EAST)
        .show(T.menorot, E.light)
        .go([foot], { until: climb - 0.5 })
        .turn(face)
        .at(climb)
        .go([onLadder(at, angle, 0), top], { until: climb + 8, free: true })
        .turn(face)
        .pose(climb, climb + 8, "climb")
        .pose(climb + 9, climb + 12, "pour")
        .pose(T.light + 1, T.light + 4, "raise")
        .at(T.light + 5)
        .go([onLadder(at, angle, 0)], { until: E.light - 0.5, free: true })
        .pose(T.light + 5, E.light - 0.5, "climb")
        .hold(T.menorot, climb + 12, jug(), { hand: "left" });
    }
  });

  // Sukkah 51b: the women above, on the balcony, and the men below.
  const balconyTop = YN + BALCONY.height;

  for (const side of [-1, 1]) {
    const z = CZ + side * (EN.half - BALCONY.inset);

    if (chosenOpinion("gezuztra") === "rashi")
      thing(planks, [EN.x, balconyTop, z], { to: night });

    const half = BALCONY.length / 2 - 1;
    const front = row(
      26,
      [EN.x - half, balconyTop, z],
      [EN.x + half, balconyTop, z],
    );
    const back = row(
      25,
      [EN.x - half + 1, balconyTop, z + side * 1.6],
      [EN.x + half - 1, balconyTop, z + side * 1.6],
    );

    [...front, ...back].forEach((at, i) => {
      actor(womanOf(i + (side > 0 ? 60 : 0)), at, side > 0 ? SOUTH : NORTH)
        .show(T.menorot, night)
        .asWritten();
    });
  }

  crowdPlaces().forEach((at, i) => {
    const a = actor(yisraelOf(i), at, toward(at, DANCE)).show(T.menorot, night);

    // Some lift a hand to the song, each in his own time.
    if (i % 3 === 0) {
      for (let s = T.simchah + 2 + (i % 7); s < night - 3; s += 9)
        a.pose(s, s + 2.5, "raise");
    }
  });

  // Sukkah 5:4: the dancers with torches, round and round, an inner ring
  // one way and an outer ring the other.
  for (const [radius, count, flip] of [
    [7, 12, false],
    [11.5, 20, true],
  ]) {
    const circle = ring(16, DANCE, radius);

    if (flip) circle.reverse();

    for (let i = 0; i < count; i++) {
      const first = Math.round((i * 16) / count) % 16;
      const path = [
        ...circle.slice(first + 1),
        ...circle,
        ...circle.slice(0, first + 1),
      ];

      actor(
        holding(chacham(i + (flip ? 220 : 200)), "torch"),
        circle[first],
        EAST,
      )
        .show(T.simchah, night)
        .at(T.simchah + 1)
        .go(path, { until: night - 1 })
        .pose(T.simchah + 1, night, "dance");
    }
  }

  const torches = new THREE.PointLight(
    TORCH_LIGHT_COLOUR,
    TORCH_LIGHT,
    40,
    2,
  );

  torches.position.set(DANCE[0], DANCE[1] + 5, DANCE[2]);
  timed(torches, T.simchah + 1, night);

  // Sukkah 5:4: the Levi'im on the fifteen steps, a lane left in the middle.
  const kinds = ["lyre", "harp", "cymbals", "lyre", "trumpet"];

  for (let n = 1; n <= 15; n++) {
    const side = n % 2 ? 1 : -1;
    const at = nikanorStep(n, CZ + side * (5 + (n % 4) * 2.5));
    const kind = kinds[n % kinds.length];
    const a = actor(
      kind === "trumpet" ? holding(leviOf(n), "trumpet") : leviOf(n),
      at,
      EAST,
    ).show(T.menorot, night);

    if (kind !== "trumpet")
      a.hold(T.menorot, night, instrument(kind), { both: true });
    if (kind === "cymbals") a.pose(T.simchah, night, "shake");
  }

  // Sukkah 5:4: two kohanim with trumpets from the upper gate, down the
  // steps, across the Ezrat Nashim to its east gate, and the people after
  // them; there they turn to the west.
  for (const dz of [-1.5, 1.5]) {
    const z = CZ + dz;

    actor(holding(kohen(), "trumpet"), [NIKANOR_GATE[0], YY, z], EAST)
      .show(morning, E.kedmah)
      .at(T.shachar + 4)
      .go([nikanorStep(0, z), nikanorStep(10, z)], { until: T.shachar + 9 })
      .at(T.shachar + 11)
      .go([nikanorStep(15, z).map((v, i) => (i ? v : v + 1.5))], {
        until: T.shachar + 13,
      })
      .at(T.shachar + 15)
      .go([[EAST_GATE[0] - 3, YN, z]], { until: E.shachar - 1 })
      .turn(EAST)
      .at(T.kedmah + 1)
      .turn(WEST);
  }

  for (let i = 0; i < 16; i++) {
    const z = CZ + ((i % 4) - 1.5) * 3;
    const back = 6 + Math.floor(i / 4) * 3;

    actor(yisraelOf(i + 40), [NX + 26 + back, YN, z], EAST)
      .show(morning, E.kedmah)
      .at(T.shachar + 15)
      .go([[EAST_GATE[0] - 3 - back, YN, z]], { until: E.shachar })
      .at(T.kedmah + 1.5)
      .turn(WEST);
  }

  // Sukkah 4:9: the water from the Shiloach, through the water gate and up
  // the ramp, to the left, to the two silver bowls; the tamid's wine with it.
  const waterGate = southGate("שער המים");
  const southWest = [mz.x - mz.half + 2, mz.top, mz.z - mz.half + 2];
  const turnSW = -Math.PI * 0.75;

  thing(silverBowls, [southWest[0] - 0.8, mz.top, southWest[2] - 0.8], {
    from: morning,
  });

  for (const dx of [-2, 2]) {
    actor(
      holding(kohen(), "trumpet"),
      [waterGate + dx, YK, ZS + 4],
      SOUTH,
    ).show(T.nisuch, E.nisuch);
  }

  actor(kohen(), [waterGate, 0, ZS - 20], NORTH)
    .show(T.nisuch, E.hakafah)
    .at(T.nisuch + 1)
    .go(
      [
        [waterGate, YK, ZS - 2],
        [waterGate, YK, ZS + 6],
      ],
      { until: T.nisuch + 8 },
    )
    .at(T.nisuch + 10)
    .go([[mz.up, YK, mz.rampFoot - 1], ...rampUp(mz.up).slice(1, 2)], {
      until: T.nisuch + 18,
    })
    .go([[mz.down - 2, mz.top, mz.z - mz.walk], southWest], {
      until: T.nisuch + 22,
    })
    .turn(turnSW)
    .pose(T.nisuch + 23, T.nisuch + 29, "raise")
    .hold(T.nisuch, T.nisuch + 29, flask());

  actor(kohen(), [southWest[0] + 2.5, mz.top, southWest[2] + 0.5], WEST)
    .show(T.nisuch, E.nisuch)
    .pose(T.nisuch + 23, T.nisuch + 29, "pour")
    .hold(T.nisuch, T.nisuch + 29, flask());

  // The people in the Ezrat Yisrael with their lulavim and etrogim.
  let n = 0;

  for (const x of [XE - 7, XE - 4]) {
    for (const side of [-1, 1]) {
      for (let k = 0; k < 6; k++) {
        const a = actor(yisraelOf(n++), [x, YY, CZ + side * (7 + k * 3)], WEST)
          .show(T.nisuch, end)
          .hold(T.nisuch, end, lulav());

        a.pose(T.nisuch + 23, T.nisuch + 27, "raise");
        for (const at of [6, 16])
          a.pose(T.hakafah + at, T.hakafah + at + 3, "shake");
      }
    }
  }

  // Sukkah 4:5: the aravot from Motza, stood at the sides of the Mizbeach
  // with their heads bent over it, and the trumpets.
  const centre = [mz.x, YK, mz.z];
  const r = mz.half + 0.8;
  const aravot = [
    ...[-10, 0, 10].map((dx) => [mz.x + dx, YK, mz.z + r]),
    ...[-6, 6].map((dz) => [mz.x + r, YK, mz.z + dz]),
    ...[-6, 6].map((dz) => [mz.x - r, YK, mz.z + dz]),
  ];

  aravot.forEach((at, i) => {
    const raised = T.aravah + 9 + i * 0.6;
    const north = at[2] - mz.z > mz.half;
    const out = north
      ? [at[0], YK, at[2] + 2.5]
      : [at[0] + Math.sign(at[0] - mz.x) * 2.5, YK, at[2]];
    const face = toward(out, centre);

    thing((g) => g.add(aravah()), at, {
      turn: face,
      from: raised,
      animate: (t, object) =>
        object.scale.set(1, Math.min(0.15 + (t - raised) / 1.5, 1), 1),
    });

    actor(kohen(), [waterGate + (i - 3) * 1.5, YK, ZS + 5], NORTH)
      .show(T.aravah, E.aravah)
      .at(T.aravah + 1)
      .go([out], { until: raised - 0.5 })
      .turn(face)
      .pose(raised - 0.5, raised + 1.5, "lean")
      .hold(T.aravah + 1, raised, aravah(4), { both: true });
  });

  for (const dz of [-1, 1]) {
    actor(
      holding(kohen(), "trumpet"),
      [mz.down - 9, YK, mz.rampFoot + 12 + dz],
      EAST,
    ).show(T.aravah + 12, E.aravah);
  }

  // Sukkah 4:5: once round the Mizbeach with the lulavim, and on parting,
  // "beauty is yours, O Mizbeach".
  const loop = aroundMizbeach();
  const total = loop
    .slice(1)
    .reduce(
      (s, p, i) => s + Math.hypot(p[0] - loop[i][0], p[2] - loop[i][2]),
      0,
    );

  for (let i = 0; i < 12; i++) {
    const { at, path } = loopFrom(loop, (i * total) / 12);

    actor(kohen(), at, NORTH)
      .show(T.hakafah, end)
      .at(T.hakafah + 1)
      .go(path, { until: E.hakafah - 5 })
      .turn(toward(at, centre))
      .pose(E.hakafah - 4, end, "bow")
      .hold(T.hakafah, end, lulav());
  }
}

export const sukkot = {
  id: "sukkot",
  group: "מועדים",
  label: "שמחת בית השואבה וניסוך המים",
  steps,
  build,
  // The kohanim stand in the upper gate at cockcrow and go out to the east
  // gate (Sukkah 5:4): the Azarah's gates are open by then (reconstruction).
  gates: { azarahGates: { opens: 4.5 } },
};
