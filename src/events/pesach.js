import * as THREE from "three";
import { lamb as lambProp } from "../buildings/props/animals.js";
import { P } from "../buildings/props/materials.js";
import { box } from "../buildings/props/shapes.js";
import { NANASIM } from "../buildings/mizbeach/surroundings.js";
import { C } from "../buildings/people/figure.js";
import { animal, holding, instrument, kohen, leviOf, mizrak, yisraelOf } from "./cast.js";
import {
  CZ,
  DUKHAN_X,
  EAST,
  NORTH,
  SOUTH,
  WEST,
  XE,
  YK,
  YY,
  ZN,
  ZS,
  mizbeach,
  northGate,
  rampUp,
  row,
  southGate,
  toward,
  view,
} from "./places.js";

// The Pesach offering on the fourteenth of Nisan, in the order of Mishnah
// Pesachim 5:5-10: three groups, the Azarah's doors locked on each, the
// kohanim in rows with bowls of silver and of gold, the Hallel, the hooks
// and the sticks, and the groups going out at dark. How many there are,
// who stands where, the paths and the hours are reconstruction.

const SHOULDER = 2.9;
// Hands held out before one carrying (see actor.js, hold).
const HANDS = 2.2;

const steps = [
  {
    id: "enter",
    seconds: 22,
    hours: [14.3, 14.62],
    title: "הכת הראשונה נכנסת",
    text: "בערב פסח התמיד נשחט בשבע ומחצה וקרב בשמונה ומחצה, והפסח אחריו. הפסח נשחט בשלוש כתות – קהל, עדה וישראל – ואין פוחתים משלושים בכל כת. נכנסה הכת הראשונה ונתמלאה העזרה – נועלים את דלתות העזרה.",
    sources: [
      [
        "בערבי פסחים נשחט בשבע ומחצה וקרב בשמנה ומחצה, בין בחל בין בשבת... והפסח אחריו",
        "פסחים ה:א",
      ],
      [
        "הפסח נשחט בשלש כתות, שנאמר ושחטו אתו כל קהל עדת ישראל, קהל ועדה וישראל. נכנסה כת הראשונה, נתמלאת העזרה, נעלו דלתות העזרה",
        "פסחים ה:ה",
      ],
      ["ואין פוחתין משלשים בני אדם בכל כת וכת", "רמב״ם, קרבן פסח א:ט"],
    ],
    reconstruction: ["מספר האנשים בכל כת", "השערים שבהם נכנסים"],
    view: () => {
      const m = mizbeach();

      return view([m.x + 10, YK, ZS + 20], [70, 70, -100]);
    },
  },
  {
    id: "rows",
    seconds: 12,
    hours: [14.62, 14.7],
    title: "שורות הכהנים",
    text: "תוקעים, מריעים ותוקעים. הכהנים עומדים שורות שורות ובידיהם בזיכי כסף ובזיכי זהב: שורה שכולה כסף כסף ושורה שכולה זהב זהב, ואינם מערבים. ולא היו לבזיכים שוליים, שמא יניחום ויקרש הדם.",
    sources: [
      [
        "תקעו, הריעו ותקעו. הכהנים עומדים שורות שורות, ובידיהם בזיכי כסף ובזיכי זהב. שורה שכלה כסף כסף, ושורה שכלה זהב זהב. לא היו מערבין. ולא היו לבזיכין שולים, שמא יניחום ויקרש הדם",
        "פסחים ה:ה",
      ],
      ["ולא היו מערבים כדי שיהיה להם נוי", "רמב״ם, קרבן פסח א:יג"],
    ],
    reconstruction: ["השורות לצפון המזבח ולמזרחו, ומספר הכהנים בכל שורה"],
    view: () => {
      const m = mizbeach();

      return view([m.x, YK, m.z + m.half + 6], [45, 35, 40]);
    },
  },
  {
    id: "shechitah",
    seconds: 30,
    hours: [14.7, 15.1],
    title: "השחיטה, הבזיכים וההלל",
    text: "ישראל שוחט והכהן מקבל, נותנו לחברו וחברו לחברו, ומקבל את המלא ומחזיר את הריקן; הכהן הקרוב אצל המזבח זורקו זריקה אחת כנגד היסוד. והלויים קוראים את ההלל: אם גמרו – שונים, ואם שנו – משלשים.",
    sources: [
      [
        "שחט ישראל וקבל הכהן, נותנו לחברו וחברו לחברו, ומקבל את המלא ומחזיר את הריקן. כהן הקרוב אצל המזבח זורקו זריקה אחת כנגד היסוד",
        "פסחים ה:ו",
      ],
      [
        "קראו את ההלל. אם גמרו שנו, ואם שנו שלשו, אף על פי שלא שלשו מימיהם",
        "פסחים ה:ז",
      ],
      [
        "ובשנים עשר יום בשנה החליל מכה לפני המזבח. בשחיטת פסח ראשון, ובשחיטת פסח שני, וביום טוב ראשון של פסח, וביום טוב של עצרת, ובשמונת ימי החג, ולא היה מכה באבוב של נחשת אלא באבוב של קנה, מפני שקולו ערב",
        "ערכין ב:ג",
      ],
    ],
    reconstruction: ["הלויים קוראים על הדוכן"],
    view: () => {
      const m = mizbeach();

      return view([m.x + 6, YK + 2, m.z + m.half + 5], [32, 20, 28]);
    },
  },
  {
    id: "hanging",
    seconds: 26,
    hours: [15.1, 15.45],
    title: "תולין ומפשיטין",
    text: "אונקליות של ברזל קבועות בכתלים ובעמודים, ובהן תולים ומפשיטים; ומי שאין לו מקום לתלות ולהפשיט – מקלות דקים חלקים היו שם, ומניח על כתפו ועל כתף חברו, ותולה ומפשיט. קורעו ומוציא את אימוריו, נותנם במגיס, והכהן מקטירם על גבי המזבח.",
    sources: [
      [
        "אנקליות של ברזל היו קבועים בכתלים ובעמודים, שבהן תולין ומפשיטין. וכל מי שאין לו מקום לתלות ולהפשיט, מקלות דקים חלקים היו שם, ומניח על כתפו ועל כתף חברו, ותולה ומפשיט",
        "פסחים ה:ט",
      ],
      ["קרעו והוציא אמוריו, נתנו במגיס והקטירן על גבי המזבח", "פסחים ה:י"],
      ["שמונה ננסין... ואונקליות של ברזל היו קבועין בהן", "מידות ג:ה"],
    ],
    reconstruction: ["התלייה על הננסין שבבית המטבחיים", "המגיס בצורת מזרק"],
    view: () => {
      const m = mizbeach();

      return view([m.x, YK + 2, m.z + NANASIM.z - 2], [28, 18, -32]);
    },
  },
  {
    id: "kitot",
    seconds: 24,
    hours: [15.5, 15.75],
    title: "הכת השנייה",
    text: "פותחים את דלתות העזרה; יוצאת הכת הראשונה ויושבת לה בהר הבית, ונכנסת הכת השנייה. כמעשה הראשונה כך מעשה השנייה והשלישית.",
    sources: [
      [
        "יצתה כת ראשונה ונכנסה כת שניה. יצתה שניה, נכנסה שלישית. כמעשה הראשונה כך מעשה השניה והשלישית",
        "פסחים ה:ז",
      ],
      ["שלמו מלהקריב פותחין דלתות העזרה ויוצאת כת הראשונה ונכנסה שניה", "רמב״ם, קרבן פסח א:טו"],
    ],
    reconstruction: ["הראשונה יוצאת בשערי הדרום והשנייה נכנסת בשערי הצפון"],
    view: () => {
      const m = mizbeach();

      return view([m.x + 15, YK, CZ], [70, 90, -110]);
    },
  },
  {
    id: "night",
    seconds: 22,
    hours: [17.8, 18.4],
    title: "חשכה – יצאו וצלו",
    text: "יצתה הכת הראשונה וישבה לה בהר הבית, השנייה בחיל, והשלישית במקומה עומדת. חשכה – יוצאים וצולים את פסחיהם. רבי יהודה אומר: מימיהם של כת שלישית לא הגיעו ל״אהבתי כי ישמע ה׳״, מפני שעמה מועטים.",
    sources: [
      [
        "יצתה כת ראשונה וישבה לה בהר הבית, שניה בחיל, והשלישית במקומה עומדת. חשכה, יצאו וצלו את פסחיהן",
        "פסחים ה:י",
      ],
      [
        "רבי יהודה אומר, מימיהם של כת שלישית לא הגיע לאהבתי כי ישמע ה', מפני שעמה מעטין",
        "פסחים ה:ז",
      ],
    ],
    reconstruction: ["הכת השנייה בחיל שבדרום"],
    view: () => {
      const m = mizbeach();

      return view([m.x + 10, 0, ZS - 25], [75, 70, -110]);
    },
  },
];

// A lamb hung head down from a hook, its back to the hook (+Z away).
function hung(g) {
  const body = new THREE.Group();

  lambProp(body);
  body.rotation.x = Math.PI / 2;
  body.position.set(0, -0.4, 0.1);
  g.add(body);
}

// A thin smooth stick across two men's shoulders, a lamb hung from it.
function stick(g) {
  box(g, [3, 0.08, 0.08], [0, 0, 0], P.wood);
  hung(g);
}

function build({ T, E, end, actor, thing, sound }) {
  // Pesachim 5:5: tekiah, teruah, tekiah as the doors are locked; 5:7 and
  // Arachin 2:3: the Hallel, with the chalil before the Mizbeach.
  sound("trumpets", T.rows + 0.5);
  sound("hallel", T.shechitah, E.shechitah);

  const m = mizbeach();
  const centre = [m.x, YK, m.z];
  const gates = [southGate("שער המים"), southGate("שער הבכורות")];
  const northGates = [northGate("שער הקרבן"), northGate("שער הניצוץ")];
  const fromSouth = (i, at) => {
    const gx = gates[i % 2];

    return [[gx, 0, ZS - 20 - (i % 4) * 2], [gx, YK, ZS - 2], [gx, YK, ZS + 4], at];
  };

  // Pesachim 5:5: the rows, north of the Mizbeach and east of it, gold and
  // silver by turns; the first in each by the yesod.
  const rows = [
    ...[-12, -4, 4, 12].map((dx) => ({
      at: (j) => [m.x + dx, YK, m.z + m.half + 1.5 + j * 2],
      face: SOUTH,
    })),
    ...[-6, 6].map((dz) => ({
      at: (j) => [m.x + m.half + 1.5 + j * 2, YK, m.z + dz],
      face: WEST,
    })),
  ];
  const perRow = 5;

  rows.forEach(({ at, face }, k) => {
    const finish = k % 2 ? C.silver : C.gold;
    const last = at(perRow - 1);

    for (let j = 0; j < perRow; j++) {
      const spot = at(j);
      const a = actor(kohen(), fromSouth(k * perRow + j, spot)[0], NORTH)
        .show(T.enter, end)
        .at(T.enter + 2 + j * 0.4)
        .go(fromSouth(k * perRow + j, spot).slice(1), { until: E.enter - 1 })
        .turn(face)
        .pose(T.rows + 2, E.shechitah, "carry");

      // The one by the Mizbeach throws, once, toward the yesod.
      if (j === 0) {
        for (let s = T.shechitah + 5; s < E.shechitah - 2; s += 4) a.pose(s, s + 1.2, "pour");
      }
    }

    // The bowls along the row: the full one in, the empty one out (phase).
    for (const phase of [0, 0.5]) {
      thing((g) => g.add(mizrak(finish)), last, {
        from: T.shechitah + 3,
        to: E.shechitah,
        animate: (t, object) => {
          let u = (((t - T.shechitah) / 4 + phase) % 1) * (perRow - 1);

          if (phase) u = perRow - 1 - u;

          const i = Math.min(Math.floor(u), perRow - 2);
          const [a, b] = [at(perRow - 1 - i), at(perRow - 2 - i)];
          const w = u - i;

          object.position.set(a[0] + (b[0] - a[0]) * w, YK + HANDS, a[2] + (b[2] - a[2]) * w);
        },
      });
    }
  });

  // The first group: at each row's end one slaughters his lamb, the rest
  // wait in the Ezrat Yisrael; then to the hooks and the sticks.
  const ends = rows.map(({ at }) => {
    const [x, , z] = at(perRow - 1);
    const out = [x - m.x, z - m.z];
    const n = Math.hypot(...out);

    return [x + (out[0] / n) * 2.5, YK, z + (out[1] / n) * 2.5];
  });
  const waiting = [
    ...row(9, [XE - 8, YY, CZ - 26], [XE - 8, YY, CZ + 26]),
    ...row(9, [XE - 4, YY, CZ - 26], [XE - 4, YY, CZ + 26]),
  ];
  const first = [...ends, ...waiting];

  // Middot 3:5: the eight nanasim, hooks on two faces of each.
  const hooks = [];

  for (let i = 0; i < NANASIM.count; i++) {
    const x = m.x - ((NANASIM.count - 1) * NANASIM.step) / 2 + i * NANASIM.step;

    for (const side of [-1, 1]) {
      hooks.push({
        hook: [x, YK + NANASIM.height + 0.5, m.z + NANASIM.z + side * 0.55],
        stand: [x, YK, m.z + NANASIM.z + side * 2.4],
        turn: side > 0 ? 0 : Math.PI,
      });
    }
  }

  // Two by two with a stick, west of the rings.
  const sticks = [0, 1, 2, 3].map((p) => [m.x - 22, YK, m.z + m.half + 10 + p * 5]);
  const southOut = (i) => [gates[i % 2] + ((i % 5) - 2) * 3, 0, ZS - 30 - Math.floor(i / 5) * 3];

  first.forEach((spot, i) => {
    const who = actor(yisraelOf(i), fromSouth(i, spot)[0], NORTH)
      .show(T.enter, end)
      .at(T.enter + (i % 9) * 0.5)
      .go(fromSouth(i, spot).slice(1), { until: E.enter - 1 })
      .turn(i < ends.length ? toward(spot, centre) : WEST);

    if (i < ends.length) {
      const lambAt = [
        spot[0] + (centre[0] - spot[0]) * 0.06,
        YK,
        spot[2] + (centre[2] - spot[2]) * 0.06,
      ];

      actor(animal(i % 2 ? "goat" : "lamb"), lambAt, toward(spot, centre))
        .show(T.enter, T.shechitah + 6 + i)
        .asWritten();
      who.pose(T.shechitah + 2 + i, T.shechitah + 5 + i, "pour");
    }

    if (i < hooks.length) {
      const { hook, stand, turn } = hooks[i];
      const arrive = T.hanging + 6 + (i % 4) * 0.5;

      who.at(T.hanging + 1).go([stand], { until: arrive }).turn(turn + Math.PI);
      who.pose(arrive + 1, E.hanging - 1, "raise");
      thing(hung, hook, { turn, from: arrive + 0.5, to: T.kitot + 2 });
    } else if (i < hooks.length + 8) {
      const p = Math.floor((i - hooks.length) / 2);
      const side = (i - hooks.length) % 2 ? 1 : -1;
      const place = [sticks[p][0] + side * 1.3, YK, sticks[p][2]];

      who.at(T.hanging + 1).go([place], { until: T.hanging + 8 }).turn(NORTH);
      who.pose(T.hanging + 9, E.hanging - 1, "raise");
      if (side > 0) {
        thing(stick, [sticks[p][0], YK + SHOULDER, sticks[p][2]], { from: T.hanging + 8.5, to: T.kitot + 2 });
      }
    }

    // Pesachim 5:10: out to the Temple Mount, to sit there.
    who.at(T.kitot + 2 + (i % 6) * 0.4).go(
      [[gates[i % 2], YK, ZS + 4], [gates[i % 2], YK, ZS - 2], southOut(i)],
      { until: E.kitot - 1 },
    );
    who.turn(NORTH).at(T.night + 8 + (i % 6) * 0.3).go([[southOut(i)[0], 0, ZS - 70]], { until: end });
  });

  // The kohen with the emurim in the magis, up the ramp to the fire.
  actor(kohen(), [m.x + 4, YK, m.z + NANASIM.z - 3.5], SOUTH)
    .show(T.hanging, E.hanging)
    .at(T.hanging + 12)
    .go([[m.up, YK, m.rampFoot - 1], ...rampUp(m.up).slice(1)], { until: T.hanging + 22 })
    .turn(NORTH)
    .pose(T.hanging + 22, E.hanging, "pour")
    .hold(T.hanging + 10, T.hanging + 24, mizrak(C.silver), { both: true });

  // Pesachim 5:5: the trumpets as the doors are locked.
  for (const dz of [-1, 1]) {
    actor(holding(kohen(), "trumpet"), [m.down - 9, YK, m.rampFoot + 12 + dz], EAST).show(
      T.rows,
      E.rows,
    );
  }

  // Pesachim 5:7: the Levi'im reading the Hallel, on the dukhan.
  for (let i = 0; i < 12; i++) {
    const a = actor(leviOf(i), [DUKHAN_X, YK, CZ - 16.5 + i * 3], EAST).show(T.rows, end);

    if (i % 4 !== 1) a.hold(T.rows, end, instrument(i % 3 ? "lyre" : "harp"), { both: true });
  }

  // The second group, in by the north gates as the first goes out; at dark
  // in the Chel to the south. The third, in its place.
  const second = row(8, [XE - 8, YY, CZ - 21], [XE - 8, YY, CZ + 21]).concat(
    row(8, [XE - 4, YY, CZ - 21], [XE - 4, YY, CZ + 21]),
  );

  second.forEach((spot, i) => {
    const gx = northGates[i % 2];
    const chel = [m.x - 20 + i * 4, 0, ZS - 7];

    actor(yisraelOf(i + 30), [gx, 0, ZN + 20], SOUTH)
      .show(T.kitot, end)
      .at(T.kitot + 6 + (i % 8) * 0.4)
      .go([[gx, YK, ZN + 2], [gx, YK, ZN - 4], spot], { until: E.kitot })
      .turn(WEST)
      .at(T.night)
      .to(T.night, chel, NORTH)
      .at(T.night + 9 + (i % 4) * 0.3)
      .go([[chel[0], 0, ZS - 70]], { until: end });
  });

  const third = row(10, [m.x + m.half + 4, YK, CZ - 18], [m.x + m.half + 4, YK, CZ + 18]);

  third.forEach((spot, i) => {
    actor(yisraelOf(i + 50), spot, WEST)
      .show(T.night, end)
      .at(T.night + 10 + (i % 5) * 0.3)
      .go([[gates[i % 2], YK, ZS + 4], [gates[i % 2], YK, ZS - 2], [gates[i % 2] + i - 5, 0, ZS - 40]], {
        until: end,
      });
  });
}

export const pesach = {
  id: "pesach",
  group: "מועדים",
  label: "קרבן פסח",
  steps,
  build,
  // Pesachim 5:5: the Azarah's doors locked on each group; open between
  // them and at dark (the hours are reconstruction).
  gates: {
    azarahGates: { closes: 18.6, shut: [[14.6, 15.52], [15.72, 17.8]] },
    mountGates: { closes: 18.8 },
  },
};
