const STORAGE_KEY = "mikdash.hideWelcome";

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
      <li>הכפתור <strong>?</strong> מציג או מסתיר את תזכורת המקשים, והכפתור <strong>מדריך</strong> פותח את ההסבר הזה שוב.</li>
    </ul>
  </section>
`;

// An introduction shown on opening, until "don't show again" is ticked.
// The guide button in the view panel opens it again.
export function createWelcome(container, panel) {
  const dialog = document.createElement("dialog");
  dialog.className = "welcome";
  dialog.setAttribute("aria-labelledby", "welcome-title");

  const body = document.createElement("div");
  body.className = "welcome__body";
  body.innerHTML = CONTENT;
  body.querySelector("h2").id = "welcome-title";

  const footer = document.createElement("footer");
  footer.className = "welcome__footer";

  const hideLabel = document.createElement("label");
  const hide = document.createElement("input");
  hide.type = "checkbox";
  hideLabel.append(hide, " אל תציג שוב");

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
  panel.append(guideButton);

  function hidden() {
    try {
      return localStorage.getItem(STORAGE_KEY) === "true";
    } catch {
      return false;
    }
  }

  function open() {
    hide.checked = hidden();
    dialog.showModal();
    body.scrollTop = 0;
    start.focus();
  }

  start.addEventListener("click", () => dialog.close());
  guideButton.addEventListener("click", open);

  // Saved however the dialog closes, Esc included.
  dialog.addEventListener("close", () => {
    try {
      localStorage.setItem(STORAGE_KEY, String(hide.checked));
    } catch {
      // Kept for this visit only.
    }
  });

  // Keep keys typed in the dialog from moving the camera.
  for (const type of ["keydown", "keyup"]) {
    dialog.addEventListener(type, (event) => event.stopPropagation());
  }

  if (!hidden()) open();
}
