import { SPEEDS } from "./dayNight.js";

// Small overlay to play/pause the day cycle, set its speed and scrub the
// time of day.
function formatTime(hours) {
  const totalMinutes = Math.floor(hours * 60) % (24 * 60);
  const h = String(Math.floor(totalMinutes / 60)).padStart(2, "0");
  const m = String(totalMinutes % 60).padStart(2, "0");
  return `${h}:${m}`;
}

export function createTimeControls(container, dayNight) {
  const panel = document.createElement("div");
  panel.className = "time-controls";

  const button = document.createElement("button");
  button.type = "button";

  const label = document.createElement("label");
  label.className = "time-controls__label";
  label.textContent = "שעה";

  const slider = document.createElement("input");
  slider.type = "range";
  slider.min = "0";
  slider.max = "24";
  slider.step = "0.05";
  slider.id = "time-of-day";
  slider.dir = "ltr";
  label.htmlFor = slider.id;

  const clock = document.createElement("output");
  clock.className = "time-controls__clock";
  clock.htmlFor = slider.id;

  const speed = document.createElement("select");
  speed.dir = "ltr";
  speed.title = "מהירות";
  speed.setAttribute("aria-label", "מהירות");
  speed.append(...SPEEDS.map((value) => new Option(`${value}x`, value)));
  speed.value = String(dayNight.getSpeed());

  panel.append(button, label, slider, clock, speed);
  container.appendChild(panel);

  let dragging = false;
  let shownTime = "";

  function refreshButton() {
    const playing = dayNight.isPlaying();
    button.textContent = playing ? "❚❚" : "▶";
    button.setAttribute("aria-label", playing ? "השהה" : "הפעל");
  }

  function refresh() {
    const hours = dayNight.getHours();
    if (!dragging) slider.value = String(hours);
    const time = formatTime(hours);
    if (time !== shownTime) {
      clock.textContent = time;
      shownTime = time;
    }
  }

  button.addEventListener("click", () => {
    dayNight.setPlaying(!dayNight.isPlaying());
    refreshButton();
  });

  speed.addEventListener("change", () => {
    dayNight.setSpeed(Number(speed.value));
    // Leave the arrow keys to walking.
    speed.blur();
  });

  slider.addEventListener("pointerdown", () => (dragging = true));
  window.addEventListener("pointerup", () => (dragging = false));
  slider.addEventListener("input", () => {
    dayNight.setHours(Number(slider.value));
    refresh();
  });

  refreshButton();
  refresh();

  return { panel, update: refresh };
}
