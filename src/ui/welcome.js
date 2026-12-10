import { version } from "../../manifest.json";
import { CHANGELOG, compareVersions } from "../changelog.js";

const HIDE_KEY = "mikdash.hideWelcome";
const VERSION_KEY = "mikdash.lastVersion";

const CONTENT = `
  <h2 class="welcome__title">ברוכים הבאים למקדש בתלת ממד</h2>
  <p>
    המחשה תלת ממדית של המשכן ושל שלושת בתי המקדש, הבנויה מתוך המקורות.
    בכל מקום שהמקורות שותקים הדגם משלים, וההשלמה מסומנת בנפרד ממה שנלמד מן המקורות.
  </p>

  <section>
    <h3>הדגמים</h3>
    <p>הלשוניות שבראש המסך עוברות בין הדגמים:</p>
    <ul>
      <li><strong>משכן</strong> – לפי ספר שמות ופירוש רש"י.</li>
      <li><strong>בית ראשון</strong> – לפי ספר מלכים ודברי הימים ופירוש רש"י.</li>
      <li><strong>בית שני</strong> – לפי מסכת מידות והרמב"ם בהלכות בית הבחירה, עם הר הבית כולו.</li>
      <li><strong>בית שלישי</strong> – לפי יחזקאל פרקים מ–מז ופירוש רש"י, כפי שסידרו התוספות יום טוב.</li>
    </ul>
  </section>

  <section>
    <h3>מבט על</h3>
    <ul>
      <li>גרירה בעכבר – סיבוב סביב המבנה.</li>
      <li>גלגלת – התקרבות והתרחקות.</li>
      <li>גרירה בלחצן הימני – הזזת המבט.</li>
      <li><kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> – תנועה, <kbd>Q</kbd> / <kbd>E</kbd> – למטה ולמעלה, <kbd>Shift</kbd> – תנועה מהירה.</li>
    </ul>
  </section>

  <section>
    <h3>הליכה</h3>
    <ul>
      <li>לחצו על <strong>הליכה</strong> בפינה העליונה כדי להסתובב ברגל בגובה העיניים. ההליכה מתחילה במקום שבמרכז המבט, ופונה לאותו כיוון.</li>
      <li>העכבר מסובב את המבט, <kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> או החיצים – הליכה, <kbd>Shift</kbd> – ריצה.</li>
      <li>עולים במדרגות ובכבשים, והקירות חוסמים את הדרך.</li>
      <li><kbd>Esc</kbd> משחרר את העכבר; לחיצה על המסך חוזרת להליכה. <strong>מבט על</strong> חוזר למבט מלמעלה.</li>
    </ul>
  </section>

  <section>
    <h3>נקודות מבט</h3>
    <p>
      התפריט <strong>נקודת מבט…</strong> מעביר את המצלמה למקומות קבועים,
      כמו המבט מהר הזיתים מערבה לאורך ציר המקדש.
    </p>
  </section>

  <section>
    <h3>מה אומרים המקורות</h3>
    <p>לחצו על כל מבנה או כלי כדי לפתוח חלונית מידע עליו (בזמן הליכה – כוונו את הנקודה שבמרכז ולחצו):</p>
    <ul>
      <li><strong>מן המקורות</strong> – מה שנאמר עליו במפורש. לחיצה על מראה מקום פותחת את הספר באוצריא.</li>
      <li><strong>הצגה לפי</strong> – במקום שיש מחלוקת אפשר לבחור שיטה, והדגם משתנה לפיה. הבחירה נשמרת.</li>
      <li><strong>חולקים</strong> – שיטות אחרות שהדגם אינו מציג.</li>
      <li><strong>השלמה בשחזור</strong> – מה שהדגם הוסיף במקום שהמקורות אינם מפרטים.</li>
    </ul>
  </section>

  <section>
    <h3>עוד</h3>
    <ul>
      <li>הכפתור לפירוק הכיסויים מסיר את יריעות המשכן בזו אחר זו, עד הקרשים והבריחים.</li>
      <li>בפינה התחתונה – שעון היום: גררו את השעה או הפעילו את מהלך היום ובחרו מהירות. בבית שני השערים נפתחים עם שחר וננעלים לעת ערב, והמנורה מודלקת בין הערביים.</li>
      <li>פתיחת השער הגדול של ההיכל נשמעת; הכפתור 🔊 משתיק.</li>
      <li>הכפתור <strong>?</strong> מציג או מסתיר את תזכורת המקשים, והכפתור <strong>מדריך</strong> פותח את ההסבר הזה שוב, והכפתור <strong>יומן שינויים</strong> מציג מה נוסף בכל גרסה.</li>
    </ul>
  </section>
`;

function read(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Kept for this visit only.
  }
}

// A list of changes for each version, under its heading.
function changes(entries) {
  const fragment = document.createDocumentFragment();

  for (const { version, items } of entries) {
    const heading = document.createElement("h3");
    const list = document.createElement("ul");

    heading.textContent = `גרסה ${version}`;
    for (const text of items) {
      const li = document.createElement("li");

      li.textContent = text;
      list.append(li);
    }

    fragment.append(heading, list);
  }

  return fragment;
}

// On opening: what is new since the version last opened, then the
// introduction, until "don't show again" is ticked. The guide button in the
// view panel opens the introduction again, with every version's changes
// folded; the changelog button, and the link under "what's new", open every
// version's changes alone.
export function createWelcome(container, panel) {
  const dialog = document.createElement("dialog");
  dialog.className = "welcome";
  dialog.setAttribute("aria-labelledby", "welcome-title");

  const body = document.createElement("div");
  body.className = "welcome__body";

  const footer = document.createElement("footer");
  footer.className = "welcome__footer";

  const hideLabel = document.createElement("label");
  const hide = document.createElement("input");
  hide.type = "checkbox";
  hideLabel.append(hide, " אל תציג שוב את המדריך");

  const start = document.createElement("button");
  start.type = "button";
  start.className = "welcome__start";
  start.textContent = "כניסה";

  footer.append(hideLabel, start);
  dialog.append(body, footer);
  container.append(dialog);

  const guideButton = document.createElement("button");
  guideButton.type = "button";
  guideButton.textContent = "מדריך";
  const logButton = document.createElement("button");
  logButton.type = "button";
  logButton.textContent = "יומן שינויים";
  panel.append(guideButton, logButton);

  let showingGuide = false;

  // `news`: versions to list as new; `guide`: the introduction too;
  // `history`: every version, folded, after the introduction;
  // `log`: every version, open, alone.
  function open({ news = [], guide = false, history = false, log = false }) {
    // Keep a "don't show again" ticked before moving to the changelog.
    if (showingGuide && dialog.open) write(HIDE_KEY, String(hide.checked));
    showingGuide = guide;
    body.replaceChildren();

    if (news.length) {
      const section = document.createElement("section");
      const title = document.createElement("h2");

      section.className = "welcome__news";
      title.className = "welcome__title";
      title.textContent = "מה חדש";
      const all = document.createElement("button");
      all.type = "button";
      all.className = "welcome__link";
      all.textContent = "לכל הגרסאות";
      all.addEventListener("click", () => open({ log: true }));

      section.append(title, changes(news), all);
      body.append(section);
    }

    if (log) {
      const title = document.createElement("h2");

      title.className = "welcome__title";
      title.textContent = "יומן שינויים";
      body.append(title, changes(CHANGELOG));
    }

    if (guide) body.insertAdjacentHTML("beforeend", CONTENT);

    if (history) {
      const details = document.createElement("details");
      const summary = document.createElement("summary");

      details.className = "welcome__history";
      summary.textContent = "מה נוסף בכל גרסה";
      details.append(summary, changes(CHANGELOG));
      body.append(details);
    }

    body.querySelector("h2").id = "welcome-title";
    hide.checked = read(HIDE_KEY) === "true";
    hideLabel.hidden = !guide;

    if (!dialog.open) dialog.showModal();
    body.scrollTop = 0;
    start.focus();
  }

  start.addEventListener("click", () => dialog.close());
  guideButton.addEventListener("click", () =>
    open({ guide: true, history: true }),
  );
  logButton.addEventListener("click", () => open({ log: true }));

  // Saved however the dialog closes, Esc included.
  dialog.addEventListener("close", () => {
    if (showingGuide) write(HIDE_KEY, String(hide.checked));
    write(VERSION_KEY, version);
  });

  // Keep keys typed in the dialog from moving the camera.
  for (const type of ["keydown", "keyup"]) {
    dialog.addEventListener(type, (event) => event.stopPropagation());
  }

  // Someone who has not opened this version before sees what it adds:
  // everything since the version they last opened. Versions before this
  // one did not record it; a setting they saved shows they had 3.9.3, the
  // last of them released. Someone new starts with the guide alone.
  const earlier = ["mikdash.showHelp", "mikdash.opinions", "mikdash.muted"];
  const returning = earlier.some((key) => read(key));
  const seen = read(VERSION_KEY) ?? (returning ? "3.9.3" : version);
  const news = CHANGELOG.filter(
    (entry) =>
      compareVersions(entry.version, seen) > 0 &&
      compareVersions(entry.version, version) <= 0,
  );
  const guide = read(HIDE_KEY) !== "true";

  if (news.length || guide) open({ news, guide });
}
