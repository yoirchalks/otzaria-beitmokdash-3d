// Bridge to the Otzaria host. Otzaria injects window.Otzaria into the
// plugin's web view; calls are allowed only after plugin.boot has fired.
// Outside Otzaria (the dev server) there is no bridge and nothing here runs.
let booted = false;

if (window.Otzaria) {
  window.Otzaria.on("plugin.boot", () => {
    booted = true;
  });
}

const BOOKS = [
  "בראשית",
  "שמות",
  "ויקרא",
  "במדבר",
  "דברים",
  "מלכים",
  "ישעיהו",
  "ירמיהו",
  "יחזקאל",
  "דברי הימים",
];
const NOT_A_REF = new Set(["ממצא ארכיאולוגי"]);

// What to type into Otzaria's find-ref for a citation as the catalog
// writes it, or null when the citation is not a text:
//   "מידות ב:ד"               → "משנה מדות ב ד"
//   "פסחים יג:" / "שבת טו."   → "פסחים יג ב" / "שבת טו א"
//   "רמב״ם, בית הבחירה ו:ה"   → "רמב"ם הלכות בית הבחירה ו ה"
//   "שמות כה:כג", "רש״י שמות כו:א", "ברטנורא, שקלים ו:א" as they are
export function refQuery(ref) {
  if (NOT_A_REF.has(ref)) return null;

  let q = ref
    .replace(/״/g, '"')
    // The library's spelling; with the yud only commentaries match.
    .replace("מידות", "מדות")
    .replace(/-[^\s]+$/, "") // a range: its start
    .replace(/:$/, " ב")
    .replace(/\.$/, " א");

  if (q.startsWith('רמב"ם, ')) {
    q = q.replace('רמב"ם, ', 'רמב"ם הלכות ');
  } else if (!q.includes(",") && !q.startsWith('רש"י') && /:/.test(q)) {
    // Chapter:mishnah in a tractate is a Mishnah, not a daf.
    if (!BOOKS.some((book) => q.startsWith(`${book} `))) q = `משנה ${q}`;
  }

  return q.replace(/,/g, "").replace(/:/g, " ");
}

// otzaria:// link that hands the reference to Otzaria's find-ref dialog.
export function detectionHref(query) {
  return `otzaria://open/detection?q=${encodeURIComponent(query)}`;
}

// Open the book at the reference. False when not inside Otzaria or the
// reference did not resolve, so the caller can fall back to the dialog.
export async function openRef(query) {
  if (!window.Otzaria || !booted) return false;

  try {
    const res = await window.Otzaria.call("library.resolveRef", {
      ref: query,
      limit: 1,
    });
    const hit = res.success && res.data && res.data[0];

    if (!hit) return false;

    const opened = await window.Otzaria.call("reader.openBook", {
      ...(hit.id != null && { id: hit.id }),
      bookId: hit.bookId,
      index: hit.index,
      markSection: hit.isSourceLine,
    });

    return Boolean(opened.success && opened.data);
  } catch {
    return false;
  }
}

// Send feedback through Otzaria's own report form: the host asks the user to
// confirm, sends it to otzaria.org, which forwards it to the plugin's
// developer, or queues it until there is a connection. Resolves to "sent",
// "queued" or "cancelled"; null outside Otzaria; "failed" when the host
// refused or the server rejected it.
export async function sendReport(details, reportType, reporterEmail) {
  if (!window.Otzaria || !booted) return null;

  try {
    const res = await window.Otzaria.call("feedback.report", {
      details,
      reportType,
      ...(reporterEmail && { reporterEmail }),
    });
    return res.success ? res.data : "failed";
  } catch {
    return "failed";
  }
}

// Whether Otzaria's settings hold the user's reply address, which the host
// attaches to a report by itself (the address is not exposed to the plugin).
export async function hasReporterEmail() {
  if (!window.Otzaria || !booted) return false;

  try {
    const res = await window.Otzaria.call("feedback.hasReporterEmail", {});
    return Boolean(res.success && res.data);
  } catch {
    return false;
  }
}

// Open an http(s) link in the user's browser or mail app; the
// plugin's web view does not follow target="_blank" links by itself. Null
// when not inside Otzaria (let the link open normally), else whether the
// host opened it.
export async function openUrl(url) {
  if (!window.Otzaria || !booted) return null;

  try {
    const res = await window.Otzaria.call("app.openUrl", { url });
    return Boolean(res.success && res.data === true);
  } catch {
    return false;
  }
}
