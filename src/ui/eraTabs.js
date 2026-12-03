const ERAS = [
  { id: "mishkan", label: "משכן" },
  { id: "first", label: "בית ראשון" },
  { id: "second", label: "בית שני" },
  { id: "third", label: "בית שלישי" },
];

// The only era with a model so far; the others show a placeholder.
const MODELLED = "second";

// Tabs above the viewport to choose between the Mishkan and the three Temples.
export function createEraTabs(viewport, { keyboard }, viewModes) {
  const bar = document.createElement("nav");
  bar.className = "era-tabs";
  bar.setAttribute("aria-label", "משכן ובתי המקדש");

  const placeholder = document.createElement("main");
  placeholder.className = "era-placeholder";
  placeholder.setAttribute("aria-live", "polite");
  placeholder.hidden = true;

  const buttons = ERAS.map((era) => {
    const button = document.createElement("button");

    button.type = "button";
    button.textContent = era.label;
    button.addEventListener("click", () => select(era));
    bar.append(button);

    return button;
  });

  function select(era) {
    const modelled = era.id === MODELLED;

    ERAS.forEach(({ id }, i) => {
      buttons[i].setAttribute("aria-pressed", String(id === era.id));
    });

    // Leave walk mode, and keep the hidden scene from reacting to keys.
    if (!modelled) viewModes.setMode("orbit");
    if (viewModes.getMode() === "orbit") keyboard.setEnabled(modelled);

    viewport.hidden = !modelled;
    placeholder.hidden = modelled;
    placeholder.textContent = modelled ? "" : `${era.label} – הדגם עדיין לא נבנה`;
  }

  viewport.before(bar);
  viewport.after(placeholder);
  select(ERAS.find(({ id }) => id === MODELLED));
}
