// Info panel entries for buildings on the Temple Mount (see catalog.js).
const COURTS_SOURCE = [
  "שלשה בתי דינין היו שם: אחד יושב על פתח הר הבית, ואחד יושב על פתח העזרה, ואחד יושב בלשכת הגזית",
  "סנהדרין יא:ב",
];
const HALF_CIRCLE = [
  "סנהדרין היתה כחצי גורן עגולה, כדי שיהו רואין זה את זה",
  "סנהדרין ד:ג",
];

export const MOUNT_CATALOG = {
  beitDinHarHabayit: {
    name: "בית הדין שעל פתח הר הבית",
    sources: [
      COURTS_SOURCE,
      ["בית דין של עשרים ושלשה", "סנהדרין פח:"],
      HALF_CIRCLE,
    ],
    reconstruction: [
      "מקומו בין יציאות מעברי חולדה, ששם עולים הבאים להר",
      "צורת הבניין כאולם עמודים פתוח",
    ],
  },

  beitDinAzarah: {
    name: "בית הדין שעל פתח העזרה",
    sources: [
      COURTS_SOURCE,
      ["בית דין של עשרים ושלשה", "סנהדרין פח:"],
      HALF_CIRCLE,
    ],
    reconstruction: [
      "מקומו מחוץ לפתח הסורג במזרח, בדרך אל עזרת נשים",
      "צורת הבניין כאולם עמודים פתוח",
    ],
  },
};
