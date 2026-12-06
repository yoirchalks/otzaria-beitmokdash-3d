import * as THREE from "three";

// Disputes the model can show either way. Each lists its opinions, the
// first being the one the model follows by default, and the catalog
// entries (structureIds) whose info panel offers the choice. A builder
// makes one group for each opinion with `opinions()`, and only the chosen
// one stays in the scene (see eras/index.js).
export const DISPUTES = {
  keilimDirection: {
    title: "כיוון השולחן והמנורה",
    structures: [
      "shulchan",
      "menorah",
      "mishkanShulchan",
      "mishkanMenorah",
      "firstShulchanMoshe",
      "firstMenorahMoshe",
      "firstShulchanot",
      "firstMenorot",
      "thirdShulchan",
      "thirdMenorah",
    ],
    options: [
      { id: "rebbi", label: "רבי: מזרח ומערב", ref: "מנחות צח:" },
      {
        id: "rabbiElazar",
        label: "רבי אלעזר ברבי שמעון: צפון ודרום",
        ref: "מנחות צח:",
      },
      {
        id: "rambam",
        label: "רמב״ם: השולחן לאורך הבית, ונרות המנורה לרוחבו",
        ref: "רמב״ם, בית הבחירה ג:יב",
      },
    ],
  },

  shulchanMeasure: {
    title: "מידת השולחן וסידור הלחם",
    structures: ["shulchan", "mishkanShulchan", "firstShulchanMoshe"],
    options: [
      {
        id: "rabbiMeir",
        label:
          "רבי מאיר: השולחן שנים עשר על ששה, כופל טפחיים מכאן ומכאן, וטפחיים ריוח באמצע",
        ref: "מנחות יא:ה",
      },
      {
        id: "abbaShaul",
        label: "אבא שאול: שם, בריוח שבין המערכות, היו נותנין שני בזיכי לבונה",
        ref: "מנחות יא:ה",
      },
      {
        id: "rabbiYehuda",
        label:
          "רבי יהודה: השולחן עשרה על חמשה, כופל טפחיים ומחצה מכאן ומכאן, וארכו ממלא כל רחבו של שולחן",
        ref: "מנחות יא:ה; מנחות צז.",
      },
    ],
  },

  loafShape: {
    title: "צורת לחם הפנים",
    structures: ["shulchan", "mishkanShulchan", "firstShulchanMoshe"],
    options: [
      {
        id: "box",
        label: "רבי חנינא: כמין תיבה פרוצה, והסניפין על גבי קרקע",
        ref: "מנחות צד:",
      },
      {
        id: "boat",
        label: "רבי יוחנן: כמין ספינה רוקדת, והסניפין על גבי השולחן",
        ref: "מנחות צד:; רש״י מנחות צד:",
      },
    ],
  },

  menorahFoot: {
    title: "רגל המנורה",
    structures: [
      "menorah",
      "mishkanMenorah",
      "firstMenorahMoshe",
      "firstMenorot",
      "thirdMenorah",
    ],
    options: [
      { id: "round", label: "השלמה בשחזור: רגל עגולה ומתרחבת" },
      {
        id: "rashi",
        label: "רש״י: הרגל העשוי כמין תיבה, ושלשה רגלים יוצאין הימנו ולמטה",
        ref: "רש״י שמות כה:לא",
      },
    ],
  },

  aronRings: {
    title: "טבעות הארון",
    structures: ["mishkanAron", "firstAron", "thirdAron"],
    options: [
      {
        id: "rashi",
        label: "רש״י: בזוויות העליונות סמוך לכפורת",
        ref: "רש״י שמות כה:יב",
      },
      {
        id: "ramban",
        label: "רמב״ן: בזוויות התחתונות, והארון נישא למעלה",
        ref: "רמב״ן, שמות כה:יב",
      },
      {
        id: "ibnEzra",
        label:
          "אבן עזרא: פעמותיו רגליו; הבדים בטבעות העליונות, והתחתונות ליופי",
        ref: "אבן עזרא, שמות כה:יב",
      },
    ],
  },

  aronAmah: {
    title: "האמה שבה נמדד הארון",
    structures: ["mishkanAron", "firstAron", "thirdAron"],
    options: [
      {
        id: "rabbiMeir",
        label: "רבי מאיר: כל האמות בינוניות, בנות ששה טפחים",
        ref: "כלים יז:י; סוכה ד:",
      },
      {
        id: "rabbiYehuda",
        label: "רבי יהודה: אמת כלים חמשה טפחים; ארון וכפורת שמונה טפחים ומחצה",
        ref: "כלים יז:י; סוכה ה:",
      },
    ],
  },

  seferTorah: {
    title: "מקום ספר התורה",
    structures: ["mishkanAron", "mishkanSeferTorah"],
    options: [
      {
        id: "rabbiYehuda",
        label: "רבי יהודה: דף היה בולט מן הארון מבחוץ, ושם היה מונח",
        ref: "בבא בתרא יד.; רש״י דברים לא:כו",
      },
      {
        id: "rabbiMeir",
        label: "רבי מאיר: בתוך הארון, מצד הלוחות (אינו נראה)",
        ref: "בבא בתרא יד.; בבא בתרא יד:",
      },
      {
        id: "targumYonatan",
        label: "תרגום יונתן: בקופסה, מצד ימין של הארון",
        ref: "תרגום יונתן, דברים לא:כו",
      },
    ],
  },

  firstAronStone: {
    title: "מקום הארון בדביר",
    structures: ["firstAron", "evenShetiyah", "firstDevir"],
    options: [
      { id: "floor", label: "השלמה בשחזור: על רצפת הדביר" },
      {
        id: "rambam",
        label: "רמב״ם: אבן היתה בקודש הקדשים במערבו, שעליה היה הארון מונח",
        ref: "רמב״ם, בית הבחירה ד:א",
      },
    ],
  },

  firstYam: {
    title: "מקום הים",
    structures: ["firstYam"],
    options: [
      {
        id: "radak",
        label: "רד״ק ומצודת דוד: במקצוע מזרחית דרומית שבעזרה",
        ref: "רד״ק, מלכים א ז:לט; מצודת דוד, מלכים א ז:לט",
      },
      {
        id: "rashi",
        label: "רש״י: ממול נגב, משוך מן הדרום; במקצוע מזרחית צפונית",
        ref: "רש״י מלכים א ז:לט",
      },
    ],
  },

  yamKnobs: {
    title: "הפקעים שתחת שפת הים",
    structures: ["firstYam"],
    options: [
      {
        id: "knobs",
        label: "רש״י, כתרגום יונתן: וצורת ביעין",
        ref: "רש״י מלכים א ז:כד",
      },
      {
        id: "oxHeads",
        label: "מצודת דוד: ודמות בקרים, הפקעים עשויים כראשי בקרים",
        ref: "דברי הימים ב ד:ג; מצודת דוד, דברי הימים ב ד:ג",
      },
    ],
  },

  firstHeight: {
    title: "גובה הבית, מאה ועשרים",
    structures: ["firstHeichal", "firstUlam", "firstDevir"],
    options: [
      {
        id: "rashi",
        label: "רש״י: כל הבית מאה ועשרים; שלשים עד התקרה, ועליות מעליה",
        ref: "רש״י דברי הימים ב ג:ד",
      },
      {
        id: "metzudat",
        label: "מצודת דוד: יתכן שהמאה ועשרים נאמרו על האולם, והבית שלשים",
        ref: "מצודת דוד, דברי הימים ב ג:ד",
      },
    ],
  },

  firstDevirHeight: {
    title: "גובה הדביר",
    structures: ["firstDevir"],
    options: [
      {
        id: "rashi",
        label: "רש״י: עשרים אמה קומתו, ועלית קודש הקדשים נמוכה משל היכל",
        ref: "מלכים א ו:כ; רש״י מלכים א ו:כ",
      },
      {
        id: "rabbiChanina",
        label: "רבי חנינא: שלשים כבית; העשרים נמנו משפת כרובים ולמעלה",
        ref: "בבא בתרא צח:",
      },
    ],
  },

  heichalWindows: {
    title: "חלוני ההיכל, שקופים אטומים",
    structures: ["heichal", "firstHeichal"],
    options: [
      {
        id: "rashi",
        label: "רש״י: צרים מבפנים ורחבים מבחוץ, להראות שאינו צריך לאורה",
        ref: "רש״י מלכים א ו:ד; מנחות פו:",
      },
      {
        id: "targumYonatan",
        label: "תרגום יונתן: פתיחין מלגיו וסתימין מלברא",
        ref: "רד״ק, מלכים א ו:ד",
      },
    ],
  },

  heichalDoors: {
    title: "דלתות ההיכל",
    structures: ["heichal", "thirdHeichalDoors"],
    options: [
      {
        id: "tannaKamma",
        label:
          "תנא קמא: החיצונות נפתחות לתוך הפתח, והפנימיות לתוך הבית לכסות אחר הדלתות",
        ref: "מידות ד:א",
      },
      {
        id: "rabbiYehuda",
        label:
          "רבי יהודה: בתוך הפתח היו עומדות, כמין אצטרמיטה, ונקפלות לאחוריהן",
        ref: "מידות ד:א; ברטנורא, מידות ד:א",
      },
    ],
  },

  ulamSteps: {
    title: "המעלות שבין האולם ולמזבח",
    structures: ["ulam"],
    options: [
      {
        id: "rambam",
        label: "רמב״ם: רום כל מעלה חצי אמה, ושלחה חצי אמה",
        ref: "רמב״ם, בית הבחירה ו:ד",
      },
      {
        id: "tannaKamma",
        label:
          "תנא קמא, כפירוש הברטנורא: שלחה אמה; אמה אמה ורובד שלש, אמה אמה ורובד שלש, והעליונה רובד ארבע",
        ref: "מידות ג:ו; ברטנורא, מידות ג:ו",
      },
      {
        id: "rabbiYehuda",
        label: "רבי יהודה: העליונה אמה אמה ורובד חמש",
        ref: "מידות ג:ו; ברטנורא, מידות ג:ו",
      },
    ],
  },

  tabaot: {
    title: "סדרי הטבעות",
    structures: ["tabaot"],
    options: [
      {
        id: "tannaKamma",
        label: "תנא קמא: ששה סדרים של ארבע ארבע",
        ref: "מידות ג:ה",
      },
      {
        id: "yeshOmrim",
        label: "ויש אומרים: ארבעה של שש שש",
        ref: "מידות ג:ה",
      },
    ],
  },

  parochot: {
    title: "הפרוכות שבין הקודש לקודש הקדשים",
    structures: ["parochot"],
    options: [
      {
        id: "tannaKamma",
        label: "תנא קמא: שתי פרוכות, וביניהן אמה",
        ref: "יומא ה:א; רמב״ם, בית הבחירה ד:ב",
      },
      {
        id: "rabbiYossi",
        label: "רבי יוסי: לא היתה שם אלא פרוכת אחת בלבד",
        ref: "יומא ה:א; תוספות יום טוב, יומא ה:א",
      },
    ],
  },

  maarachot: {
    title: "מספר המערכות שעל המזבח בכל יום",
    structures: [
      "maarachah",
      "maarachahKetoret",
      "maarachahKiyum",
      "maarachahEivarim",
    ],
    options: [
      {
        id: "rabbiYossi",
        label: "רבי יוסי: שלש, גדולה, של קטורת ושל קיום האש",
        ref: "יומא ד:ו; יומא מה.; רמב״ם, תמידים ומוספין ב:ד",
      },
      {
        id: "rabbiMeir",
        label: "רבי מאיר: ארבע, ואחת לאיברים ופדרים שלא נתעכלו מבערב",
        ref: "יומא ד:ו; יומא מה.",
      },
      {
        id: "rabbiYehuda",
        label: "רבי יהודה: שתים, גדולה ושל קטורת",
        ref: "יומא ד:ו; יומא מה.",
      },
    ],
  },

  mizbeachAmah: {
    title: "האמה שבה נמדד המזבח",
    structures: ["mizbeach", "kevesh", "maarachah", "tapuach"],
    options: [
      {
        id: "rabbiMeir",
        label:
          "רבי מאיר: כל האמות בינוניות, חוץ מן הקרן, הסובב והיסוד שבאמה בת חמשה",
        ref: "כלים יז:י; רמב״ם, בית הבחירה ב:ה-ח",
      },
      {
        id: "rabbiYehuda",
        label: "רבי יהודה: אמת הבנין ששה טפחים, והמזבח בנין",
        ref: "כלים יז:י; ברטנורא, כלים יז:י",
      },
    ],
  },

  mishkanAltar: {
    title: "מידת מזבח הנחושת וקלעי החצר",
    structures: [
      "mishkanMizbeach",
      "mishkanKevesh",
      "mishkanCourt",
      "mishkanGate",
    ],
    options: [
      {
        id: "pshat",
        label: "כפשט הכתוב: חמש על חמש, ושלש אמות קומתו; הקלעים חמש",
        ref: "שמות כז:א; שמות כז:יח",
      },
      {
        id: "rabbiYossi",
        label:
          "רבי יוסי: גובהו עשר, ושלש משפת סובב ולמעלה; הקלעים חמש עשרה, חמש משפת מזבח ולמעלה",
        ref: "זבחים נט:; זבחים ס.; רש״י שמות כז:ה; מלבי״ם, שמות כז:טז",
      },
      {
        id: "rabbiYehuda",
        label: "רבי יהודה: מאמצעיתו היה מודד, עשר על עשר, ושלש קומתו",
        ref: "זבחים נט:; רש״י זבחים נט:",
      },
    ],
  },

  mishkanBoards: {
    title: "עובי הקרשים ומידת היריעות",
    structures: [
      "mishkanBoards",
      "mishkanBars",
      "mishkanCurtains",
      "mishkanTent",
    ],
    options: [
      {
        id: "rabbiNechemia",
        label:
          "רבי נחמיה: כשם שמלמטן עוביין אמה, כך מלמעלן; מתגלה אמה של קרשים",
        ref: "שבת צח:",
      },
      {
        id: "rabbiYehuda",
        label:
          "רבי יהודה: מלמטן עוביין אמה, ומלמעלן כלין והולכין עד כאצבע; מתגלה אמה של אדנים, ויריעות העזים מכסות אותה",
        ref: "שבת צח:",
      },
    ],
  },

  mishkanCovers: {
    title: "המכסים שעל האוהל",
    structures: ["mishkanCovers"],
    options: [
      {
        id: "two",
        label:
          "רבי יהודה בגמרא: שני מכסאות, אחד של עורות אילים מאדמים ואחד של עורות תחשים",
        ref: "שבת כח.",
      },
      {
        id: "one",
        label: "רבי נחמיה בגמרא: מכסה אחד היה, ודומה כמין תלא אילן, ססגונא",
        ref: "שבת כח.",
      },
      {
        id: "halves",
        label:
          "רש״י בשם רבי יהודה: מכסה אחד, חציו עורות אילים וחציו עורות תחשים",
        ref: "רש״י שמות כו:יד",
      },
    ],
  },

  thirdGateHeight: {
    title: "גובה השערים",
    structures: [
      "thirdOuterGateEast",
      "thirdOuterGate",
      "thirdInnerGateEast",
      "thirdInnerGate",
    ],
    options: [
      {
        id: "rashi",
        label: "רש״י: חמשים אמה גובה השער",
        ref: "רש״י יחזקאל מ:טו",
      },
      {
        id: "radak",
        label: "רד״ק: חמשים אמה הן מידת האורך; והגובה עשרים, כבבית שני",
        ref: "רד״ק יחזקאל מ:טו",
      },
    ],
  },

  thirdAltar: {
    title: "אמות המזבח",
    structures: ["thirdMizbeach", "thirdKevesh"],
    options: [
      {
        id: "tyt",
        label: "צורת בית המקדש: כל המידות באמה של ששה טפחים",
        ref: "צורת בית המקדש, לז",
      },
      {
        id: "rashi",
        label: "רש״י: היסוד והסובב והקרנות באמה בת חמשה",
        ref: "רש״י יחזקאל מג:יג",
      },
      {
        id: "malbim",
        label:
          "מלבי״ם: כניסת היסוד והסובב באמה בת חמשה, ובמקום חוט הסיקרא גבול בולט זרת",
        ref: "מלבי״ם, יחזקאל מג:יג",
      },
    ],
  },

  thirdBalcony: {
    title: "הרצפה והלשכות שעליה",
    structures: ["thirdBalcony", "thirdBalconyChambers"],
    options: [
      {
        id: "rashi",
        label: "רש״י: עלייה סביב בגובה השערים, ועליה שלשים לשכות",
        ref: "רש״י יחזקאל מ:יז; רש״י יחזקאל מ:יח",
      },
      {
        id: "malbim",
        label:
          "מלבי״ם: מרצפת אבנים גבוהה מקרקע החצר, ועשר לשכות בכל אחת משלש הרוחות, משולשות",
        ref: "מלבי״ם, יחזקאל מ:יז; מלבי״ם, יחזקאל מ:יח",
      },
    ],
  },

  thirdTable: {
    title: "המזבח עץ שלוש אמות גבוה",
    structures: ["thirdShulchan", "thirdMizbeachHazahav"],
    options: [
      {
        id: "rashi",
        label: "רש״י: זה השולחן, וקרוי מזבח שמכפר כמזבח",
        ref: "רש״י יחזקאל מא:כב",
      },
      {
        id: "malbim",
        label: "מלבי״ם: זה מזבח הקטורת, והעץ עתיד להצטפות זהב; והשולחן כשל משה",
        ref: "מלבי״ם, יחזקאל מא:כב; רד״ק, יחזקאל מא:כב",
      },
    ],
  },

  thirdMesibah: {
    title: "צורת המסיבה",
    structures: ["thirdMesibah"],
    options: [
      {
        id: "ramp",
        label: "מידות ורד״ק: מסיבה עולה מקרן לקרן לגגות התאים",
        ref: "מידות ד:ה; רד״ק, יחזקאל מא:ז",
      },
      {
        id: "rashi",
        label:
          "רש״י: בנין אבנים כמין עמוד, ומעלות עולות בו מן התחתון לאמצעי ומן האמצעי לעליון",
        ref: "רש״י יחזקאל מא:ז",
      },
    ],
  },

  ulamPalms: {
    title: "התמרים שבכתפות האולם",
    structures: ["thirdUlamShoulders"],
    options: [
      {
        id: "rashi",
        label: "רש״י: לשתי עברי הפתח",
        ref: "רש״י יחזקאל מא:כו",
      },
      {
        id: "malbim",
        label: "מלבי״ם: משני צידי כל חלון היו תמרים לנוי",
        ref: "מלבי״ם, יחזקאל מא:כו",
      },
      {
        id: "metzudat",
        label: "מצודת דוד: כותרות בצורת אילני תמר על המזוזות",
        ref: "מצודת דוד, יחזקאל מא:כו",
      },
    ],
  },

  thirdEastGateShut: {
    title: "השער הזה סגור יהיה",
    structures: ["thirdOuterGateEast"],
    options: [
      {
        id: "rashi",
        label: "רש״י: זה הפשפש הדרומי שבשער ההיכל, והשער פתוח",
        ref: "רש״י יחזקאל מד:ב; מידות ד:ב",
      },
      {
        id: "malbim",
        label:
          "מלבי״ם: שער המזרח של החצר החיצונה לא ייפתח בשום זמן, כי ה׳ אלהי ישראל בא בו",
        ref: "מלבי״ם, יחזקאל מד:ב",
      },
    ],
  },

  gezuztra: {
    title: "הכצוצרה",
    structures: ["gezuztra"],
    options: [
      {
        id: "fixed",
        label: "רמב״ם: העזרה מוקפת גזוזטרא",
        ref: "רמב״ם, בית הבחירה ה:ט",
      },
      {
        id: "rashi",
        label:
          "רש״י: זיזים בולטים מן הכתלים, ובכל שנה מסדרים עליהם לוחות לשמחת בית השואבה",
        ref: "רש״י סוכה נא:",
      },
    ],
  },

  mesibahForm: {
    title: "צורת המסיבה",
    structures: ["mesibah"],
    options: [
      {
        id: "tiferetYisrael",
        label: "תפארת ישראל: כעין כבש משופע לאורך כותל התאים מבחוץ",
        ref: "תפארת ישראל, מידות ד:ה",
      },
      {
        id: "bartenura",
        label: "ברטנורא: כמין מחילה ומערה",
        ref: "ברטנורא, מידות ד:ה",
      },
    ],
  },

  wicketWay: {
    title: "הדרך מן הפשפש",
    structures: ["taim", "heichal"],
    options: [
      {
        id: "tannaKamma",
        label: "תנא קמא: נכנס לתא, ומן התא להיכל",
        ref: "מידות ד:ב",
      },
      {
        id: "rabbiYehuda",
        label:
          "רבי יהודה: בתוך עוביו של כותל היה מהלך, עד שנמצא עומד בין שני השערים",
        ref: "מידות ד:ב",
      },
    ],
  },

  courtPillars: {
    title: "עמודי החצר",
    structures: ["mishkanCourt"],
    options: [
      {
        id: "baraita",
        label:
          "ברייתא דמלאכת המשכן: הקלע יוצא מן העמוד שתי אמות ומחצה מצד זה ושתי אמות ומחצה מצד זה, ובמקצועות אין עמוד",
        ref: "מלבי״ם, שמות כז:י",
      },
      {
        id: "rashi",
        label: "רש״י: עמוד עומד במקצוע דרומית מזרחית, וממנו חמש אמות בין עמוד לעמוד",
        ref: "רש״י שמות כז:יד",
      },
    ],
  },

  middleBar: {
    title: "הבריח התיכון",
    structures: ["mishkanBars"],
    options: [
      {
        id: "rashi",
        label: "רש״י: בריח אחד בתוך הקרשים, מבריח לשלוש הרוחות ובנס נכפף מאליו",
        ref: "רש״י שבת צח:; רש״י שמות כו:כח",
      },
      {
        id: "rashbam",
        label: "רשב״ם ואבן עזרא: שלשה בריחים תיכונים, בצפון בדרום ובמערב",
        ref: "רשב״ם, שמות כו:כו; אבן עזרא, שמות כו:יח",
      },
    ],
  },

  chamberOrder: {
    title: "מקום הלשכות שבעזרה",
    structures: [
      "lishkatHagazit",
      "lishkatHagolah",
      "lishkatHaetzimAzarah",
      "lishkatHamelach",
      "lishkatHaparvah",
      "lishkatHamadichin",
    ],
    options: [
      {
        id: "rambam",
        label:
          "רמב״ם: בצפון לשכת הגזית, הגולה והעץ; ובדרום לשכת המלח, הפרוה והמדיחין",
        ref: "רמב״ם, בית הבחירה ה:יז",
      },
      {
        id: "mishna",
        label:
          "נוסח המשנה שלפנינו: בצפון לשכת המלח, הפרוה והמדיחים; ובדרום לשכת העץ, הגולה והגזית",
        ref: "מידות ה:ג; מידות ה:ד",
      },
    ],
  },

  mokedTunnel: {
    title: "המסיבה שמבית המוקד",
    structures: ["mokedTunnel", "beitHamoked", "tadi"],
    options: [
      {
        id: "tannaKamma",
        label:
          "תנא קמא: במסבה ההולכת תחת הבירה, עד שהוא מגיע לבית הטבילה",
        ref: "מידות א:ט",
      },
      {
        id: "rabbiEliezerBenYaakov",
        label:
          "רבי אליעזר בן יעקב: במסבה ההולכת תחת החיל, יוצא והולך לו בטדי",
        ref: "מידות א:ט",
      },
    ],
  },

  kodeshDoorway: {
    title: "פתח קודש הקדשים",
    structures: ["thirdKodeshDoors", "thirdKodesh"],
    options: [
      {
        id: "rashi",
        label: "רש״י: שש אמות גובהו, והמחיצה עוביה שתי אמות",
        ref: "רש״י יחזקאל מא:ג",
      },
      {
        id: "radak",
        label:
          "רד״ק: שש אמות עוביו של פתח ורחבו שבע, ואילי הפתח שתי אמות מזה ומזה",
        ref: "רד״ק, יחזקאל מא:ג",
      },
    ],
  },

  thirdWalls: {
    title: "עובי חומות החצרות",
    structures: [
      "thirdOuterWall",
      "thirdInnerWall",
      "thirdOuterGate",
      "thirdOuterGateEast",
      "thirdInnerGate",
      "thirdInnerGateEast",
    ],
    options: [
      {
        id: "reed",
        label: "צורת בית המקדש: עובי החומה קנה, שש אמות",
        ref: "צורת בית המקדש, ח",
      },
      {
        id: "malbim",
        label:
          "מלבי״ם: עובי קיר החצר שלש עשרה אמה, שני ספים של שש ואמה באמצע; וכן אורך השער",
        ref: "מלבי״ם, יחזקאל מ:יא; מלבי״ם, יחזקאל מ:כח",
      },
    ],
  },

  gatePillars: {
    title: "האילים ששים אמה",
    structures: ["thirdGatePillars", "thirdOuterGate", "thirdOuterGateEast"],
    options: [
      {
        id: "rashi",
        label: "רש״י: אילנות עגולים של אבני גזית, עוביים שתי אמות וגובהם ששים",
        ref: "רש״י יחזקאל מ:יד",
      },
      {
        id: "malbim",
        label:
          "מלבי״ם: ששים אילים של אמה, ובין איל לאיל אמה, ממקום כלות התאים",
        ref: "מלבי״ם, יחזקאל מ:יד",
      },
    ],
  },

  thirdEastSteps: {
    title: "המעלות לשער המזרחי",
    structures: ["thirdOuterGateSteps", "thirdOuterGateEast", "thirdMount"],
    options: [
      {
        id: "rashi",
        label: "רש״י: שתים עשרה מעלות לשער המזרחי, כבבית שני",
        ref: "רש״י יחזקאל מ:ו",
      },
      {
        id: "malbim",
        label: "מלבי״ם: אף לשער המזרחי שבע מעלות, כבצפון ובדרום",
        ref: "מלבי״ם, יחזקאל מ:ו",
      },
    ],
  },

  thirdCellsForm: {
    title: "צורת הצלעות",
    structures: ["thirdCells", "thirdHeichal"],
    options: [
      {
        id: "rashi",
        label: "רש״י: חמש בצפון, חמש בדרום ואחת במערב, ושלש קומות זו על גב זו",
        ref: "רש״י יחזקאל מא:ו",
      },
      {
        id: "rambam",
        label:
          "כפירוש הרמב״ם במידות: חמשה חללים זה לצד זה, מהם בתוך עובי הכתלים",
        ref: "צורת בית המקדש, סד",
      },
      {
        id: "malbim",
        label: "מלבי״ם: כל צלע כפולה, אחת לפנים מחברתה",
        ref: "מלבי״ם, יחזקאל מא:ה",
      },
    ],
  },

  azarahGates: {
    title: "מספר שערי העזרה",
    structures: ["azarah", "gateApproaches", "soreg"],
    options: [
      {
        id: "tannaKamma",
        label: "תנא קמא: שבעה שערים, שלשה בצפון, שלשה בדרום ואחד במזרח",
        ref: "מידות א:ד",
      },
      {
        id: "abbaYossi",
        label:
          "אבא יוסי בן חנן: שלשה עשר שערים, ארבעה בדרום, ארבעה בצפון, ניקנור ושני פשפשיו במזרח ושנים במערב",
        ref: "מידות ב:ו",
      },
    ],
  },

  keruvimFaces: {
    title: "כיצד הכרובים עומדים",
    structures: ["firstKeruvim"],
    options: [
      {
        id: "house",
        label: "חד אמר: פניהם לבית",
        ref: "בבא בתרא צט.",
      },
      {
        id: "askew",
        label: "ולמאן דאמר פניהם לבית: מצודדים פניהם, כתלמיד הנפטר מרבו",
        ref: "בבא בתרא צט.",
      },
      {
        id: "eachOther",
        label:
          "וחד אמר: פניהם איש אל אחיו, בזמן שישראל עושין רצונו של מקום",
        ref: "בבא בתרא צט.",
      },
    ],
  },

  firstAllSet: {
    title: "השולחנות והמנורות שעשה שלמה",
    structures: [
      "firstShulchanMoshe",
      "firstMenorahMoshe",
      "firstShulchanot",
      "firstMenorot",
    ],
    options: [
      {
        id: "mosheOnly",
        label: "תנא קמא: אין מסדרין ומדליקין אלא בשל משה",
        ref: "מנחות צט.",
      },
      {
        id: "all",
        label: "רבי אלעזר בן שמוע: על כולם היו מסדרין, ובכולן היו מדליקין",
        ref: "מנחות צט.",
      },
    ],
  },

  parapet: {
    title: "המעקה וכלה עורב",
    structures: ["kalehOrev", "heichal"],
    options: [
      {
        id: "tannaKamma",
        label: "תנא קמא: שלש אמות מעקה, ואמה כלה עורב",
        ref: "מידות ד:ו",
      },
      {
        id: "rabbiYehuda",
        label: "רבי יהודה: ארבע אמות מעקה, וכלה עורב אינו מן המידה",
        ref: "מידות ד:ו",
      },
    ],
  },

  kalehOrevForm: {
    title: "צורת כלה עורב",
    structures: ["kalehOrev"],
    options: [
      {
        id: "rashi",
        label: "רש״י: טבלאות ברזל ובהן מסמרות",
        ref: "רש״י ערכין ו.; רש״י מנחות קז.",
      },
      {
        id: "rambam",
        label: "רמב״ם: טס של ברזל חד כסיף",
        ref: "רמב״ם, בית הבחירה ד:ג; ברטנורא, מידות ד:ו",
      },
    ],
  },

  ephodShape: {
    title: "צורת האפוד",
    structures: ["ephod"],
    options: [
      {
        id: "rambam",
        label:
          "רמב״ם: כרוחב גבו, מאצילי הידים ועד הרגלים, והחשב קשור על לבו תחת החושן",
        ref: "רמב״ם, כלי המקדש ט:ט-יא",
      },
      {
        id: "rashi",
        label:
          "רש״י: כמין סינר של נשים רוכבות סוסים, רחב מגבו ויותר, חוגר אותו כנגד לבו למטה מאציליו",
        ref: "רש״י שמות כח:ו",
      },
      {
        id: "raavad",
        label: "ראב״ד: החשב אינו אלא למטה מטיבורו",
        ref: "השגות הראב״ד, כלי המקדש ט:יא",
      },
    ],
  },

  meilCut: {
    title: "גזרת המעיל",
    structures: ["meil"],
    options: [
      {
        id: "rambam",
        label: "רמב״ם: אין לו בית יד, ונחלק לשתי כנפים מסוף הגרון עד למטה",
        ref: "רמב״ם, כלי המקדש ט:ג",
      },
      {
        id: "ramban",
        label: "רמב״ן: כסות מקיף את הגוף כולו, מחולק מלפניו עד למטה",
        ref: "רמב״ן, שמות כח:לא",
      },
      {
        id: "rashi",
        label: "רש״י: כמין חלוק, חלוק העליון",
        ref: "רש״י שמות כח:ד",
      },
    ],
  },

  meilBells: {
    title: "מקום הפעמונים",
    structures: ["meil"],
    options: [
      {
        id: "between",
        label: "רש״י ורמב״ם: בין שני רמונים פעמון אחד",
        ref: "רש״י שמות כח:לג; רמב״ם, כלי המקדש ט:ד",
      },
      {
        id: "inside",
        label: "רמב״ן: הפעמונים בתוך הרמונים",
        ref: "רמב״ן, שמות לט:כד",
      },
    ],
  },

  meilBellCount: {
    title: "מספר הפעמונים",
    structures: ["meil"],
    options: [
      {
        id: "tannaKamma",
        label: "תנא קמא: שבעים ושנים, שלשים וששה מכל צד",
        ref: "זבחים פח:; רמב״ם, כלי המקדש ט:ד",
      },
      {
        id: "rabbiDosa",
        label: "רבי דוסא משום רבי יהודה: שלשים וששה, שמונה עשר מכל צד",
        ref: "זבחים פח:",
      },
    ],
  },

  migbaatShape: {
    title: "צורת המגבעת",
    structures: ["migbaat"],
    options: [
      {
        id: "rambam",
        label: "רמב״ם: צונפין בה ככובע",
        ref: "רמב״ם, כלי המקדש ח:ב",
      },
      {
        id: "raavad",
        label: "ראב״ד: כעין הכובעין, חדין מלמעלה והן קצרין",
        ref: "השגות הראב״ד, כלי המקדש ח:ב",
      },
    ],
  },

  avnetHediot: {
    title: "אבנטו של כהן הדיוט",
    structures: ["avnet"],
    options: [
      {
        id: "rabbi",
        label: "רבי: של כלאים, כאבנטו של כהן גדול",
        ref: "יומא יב:; רמב״ם, כלי המקדש ח:א",
      },
      {
        id: "rabbiElazar",
        label: "רבי אלעזר ברבי שמעון: של בוץ",
        ref: "יומא יב:",
      },
    ],
  },
};

const STORAGE_KEY = "mikdash.opinions";

function load() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? {};
  } catch {
    return {};
  }
}

const chosen = load();
const listeners = new Set();

export function chosenOpinion(dispute) {
  const { options } = DISPUTES[dispute];
  const id = chosen[dispute];

  return options.some((option) => option.id === id) ? id : options[0].id;
}

export function chooseOpinion(dispute, option) {
  chosen[dispute] = option;

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(chosen));
  } catch {
    // Kept for this visit only.
  }

  for (const listener of listeners) listener(dispute, option);
}

export function onOpinionChange(listener) {
  listeners.add(listener);
}

// Builds `build(group, option)` once for each opinion of the dispute, each
// in its own group marked with it.
export function opinions(parent, dispute, build) {
  for (const { id } of DISPUTES[dispute].options) {
    const group = new THREE.Group();

    group.name = `${dispute}:${id}`;
    group.userData.opinion = { dispute, option: id };
    parent.add(group);
    build(group, id);
  }
}

// The opinion groups in a model, innermost first, so that each can be
// merged on its own before the one around it.
export function collectOpinions(root) {
  const found = [];

  root.traverse((object) => {
    const { opinion } = object.userData;

    if (!opinion) return;

    let depth = 0;

    for (let o = object.parent; o; o = o.parent) depth++;

    found.push({ group: object, parent: object.parent, depth, ...opinion });
  });

  return found.sort((a, b) => b.depth - a.depth);
}

// The disputes the model on view can show either way.
let shown = new Set();

export function setShownDisputes(disputes) {
  shown = disputes;
}

// Those that touch a catalog entry, for its info panel.
export function disputesOf(structureId) {
  return Object.keys(DISPUTES).filter(
    (id) => shown.has(id) && DISPUTES[id].structures.includes(structureId),
  );
}
