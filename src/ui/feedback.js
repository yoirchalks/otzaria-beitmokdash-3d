import { version } from "../../manifest.json";
import { openUrl } from "../otzaria.js";

// The address is set at build time in .env (VITE_FEEDBACK_EMAIL=...); without
// it the email button is left out and GitHub and copying remain.
const EMAIL = import.meta.env.VITE_FEEDBACK_EMAIL ?? "";
const ISSUES = "https://github.com/yoirchalks/otzaria-beitmokdash-3d/issues/new";
// Gmail's web compose page: an https address Otzaria's app.openUrl accepts.
const GMAIL = "https://mail.google.com/mail/?view=cm&fs=1";

const KINDS = [
  { id: "message", label: "הודעה" },
  { id: "suggestion", label: "הצעה" },
  { id: "bug", label: "תקלה" },
];

// The plugin has no network access, so feedback leaves through a link the
// user's own mail app or browser opens (inside Otzaria, through
// app.openUrl): a prefilled email, or a prefilled GitHub issue. Copying the
// text is the fallback when neither opens.
export function createFeedback(container, panel) {
  const dialog = document.createElement("dialog");
  dialog.className = "welcome feedback";
  dialog.setAttribute("aria-labelledby", "feedback-title");

  const body = document.createElement("div");
  body.className = "welcome__body";
  body.innerHTML = `
    <h2 class="welcome__title" id="feedback-title">שליחת משוב</h2>
    <p>
      הודעה, הצעה לשיפור, טעות במקורות או תקלה – אשמח לשמוע.
      הגרסה והדגם המוצג מצורפים אוטומטית.
    </p>
  `;

  const kinds = document.createElement("fieldset");
  kinds.className = "feedback__kinds";
  const legend = document.createElement("legend");
  legend.textContent = "סוג";
  kinds.append(legend);

  for (const [i, kind] of KINDS.entries()) {
    const label = document.createElement("label");
    const radio = document.createElement("input");

    radio.type = "radio";
    radio.name = "feedback-kind";
    radio.value = kind.id;
    radio.checked = i === 0;
    label.append(radio, ` ${kind.label}`);
    kinds.append(label);
  }

  const text = document.createElement("textarea");
  text.className = "feedback__text";
  text.rows = 7;
  text.placeholder = "מה תרצו לכתוב?";
  text.setAttribute("aria-label", "תוכן המשוב");

  const status = document.createElement("p");
  status.className = "feedback__status";
  status.setAttribute("aria-live", "polite");

  body.append(kinds, text, status);

  const footer = document.createElement("footer");
  footer.className = "welcome__footer feedback__footer";

  const mail = document.createElement("a");
  mail.className = "welcome__start";
  mail.textContent = "שליחה במייל";

  const github = document.createElement("a");
  github.className = EMAIL ? "feedback__secondary" : "welcome__start";
  github.textContent = "פתיחה ב-GitHub";

  const copy = document.createElement("button");
  copy.type = "button";
  copy.className = "feedback__secondary";
  copy.textContent = "העתקה";

  const close = document.createElement("button");
  close.type = "button";
  close.className = "feedback__secondary";
  close.textContent = "סגירה";

  const links = EMAIL ? [mail, github] : [github];

  for (const link of links) {
    link.target = "_blank";
    link.rel = "noopener";
  }

  footer.append(...links, copy, close);
  dialog.append(body, footer);
  container.append(dialog);

  const button = document.createElement("button");
  button.type = "button";
  button.textContent = "משוב";
  panel.append(button);

  const where = EMAIL ? `אל ${EMAIL}` : "בעמוד ה-GitHub של התוסף";

  function kind() {
    const id = kinds.querySelector("input:checked").value;
    return KINDS.find((k) => k.id === id);
  }

  function era() {
    return (
      document.querySelector('.era-tabs [aria-pressed="true"]')?.textContent ??
      ""
    );
  }

  function compose() {
    const message = text.value.trim();
    const firstLine = message.split("\n")[0].slice(0, 60);
    const subject = `מקדש בתלת ממד – ${kind().label}: ${firstLine}`;
    const details = [`גרסה: ${version}`, `דגם: ${era()}`];

    if (kind().id === "bug") details.push(`דפדפן: ${navigator.userAgent}`);

    return { message, subject, full: `${message}\n\n---\n${details.join("\n")}` };
  }

  function update() {
    const { message, subject, full } = compose();
    const empty = String(!message);

    mail.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(full)}`;
    github.href = `${ISSUES}?title=${encodeURIComponent(subject)}&body=${encodeURIComponent(full)}`;

    for (const control of [...links, copy]) {
      control.setAttribute("aria-disabled", empty);
    }
  }

  for (const link of links) {
    link.addEventListener("click", async (event) => {
      if (link.getAttribute("aria-disabled") === "true") {
        event.preventDefault();
        text.focus();
        return;
      }
      const fallback = `לחצו „העתקה” ושלחו את הטקסט ${where}.`;

      if (!window.Otzaria) {
        status.textContent = `אם לא נפתח דבר, ${fallback}`;
        return;
      }
      // Inside Otzaria the link only opens through the host, and its
      // app.openUrl takes http/https alone, so a mailto link cannot open:
      // the email button opens Gmail's web compose instead, and copies the
      // message too for those who use another mail app.
      event.preventDefault();
      if (link === mail) {
        const { subject, full } = compose();
        const gmail = `${GMAIL}&to=${encodeURIComponent(EMAIL)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(full)}`;
        const opened = await openUrl(gmail);
        const copied = await copyText(`במייל אל ${EMAIL}`);

        if (opened && copied) {
          status.textContent = `נפתח Gmail. ההודעה גם הועתקה – אם אתם משתמשים בתוכנת דואר אחרת, הדביקו ושלחו אותה אל ${EMAIL}.`;
        }
        return;
      }

      const opened = await openUrl(link.href);
      status.textContent = opened ? "" : `הקישור לא נפתח. ${fallback}`;
    });
  }

  async function copyText(to = where) {
    const { subject, full } = compose();
    try {
      await navigator.clipboard.writeText(`${subject}\n\n${full}`);
      status.textContent = `הועתק. הדביקו ושלחו אותו ${to}.`;
      return true;
    } catch {
      text.select();
      status.textContent = `ההעתקה נכשלה; סמנו את הטקסט ושלחו אותו ${to}.`;
      return false;
    }
  }

  copy.addEventListener("click", () => {
    if (copy.getAttribute("aria-disabled") === "true") return text.focus();
    copyText();
  });

  text.addEventListener("input", update);
  kinds.addEventListener("change", update);
  close.addEventListener("click", () => dialog.close());

  button.addEventListener("click", () => {
    status.textContent = "";
    update();
    dialog.showModal();
    text.focus();
  });

  // Keep keys typed in the dialog from moving the camera.
  for (const type of ["keydown", "keyup"]) {
    dialog.addEventListener(type, (event) => event.stopPropagation());
  }
}
