import { setGateHours } from "../dailySchedule.js";
import { createStage } from "../events/stage.js";
import { citation } from "./citation.js";
import { createEventSound } from "./eventSound.js";

const SPEEDS = [0.5, 1, 2, 4];

// The model's frame to the scene's (see eras/index.js).
const toScene = ([x, y, z]) => [x, y, -z];

function element(tag, className, text) {
  const node = document.createElement(tag);

  if (className) node.className = className;
  if (text) node.textContent = text;

  return node;
}

function button(text, label) {
  const node = element("button", null, text);

  node.type = "button";
  if (label) {
    node.title = label;
    node.setAttribute("aria-label", label);
  }

  return node;
}

// A drop-down of the events the model on view can show (the service of a
// day or a festival), and a bar that plays the chosen one step by step:
// what is done, from which source, and what the model fills in. While an
// event plays its own people stand in for the model's, and the clock is
// set to each step's hour.
export function createEvents(
  container,
  panel,
  { dayNight, timeControls, tickers, audio },
  { viewModes, viewpoints },
) {
  const select = element("select", "view-modes__viewpoints view-modes__events");

  select.setAttribute("aria-label", "אירוע");
  panel.append(select);

  const bar = element("section", "event-bar");

  bar.hidden = true;
  bar.setAttribute("aria-live", "polite");

  const header = element("header", "event-bar__header");
  const name = element("h2", "event-bar__name");
  const count = element("span", "event-bar__count");
  const close = button("×", "סיום האירוע");

  close.className = "event-bar__close";
  header.append(name, count, close);

  const title = element("h3", "event-bar__title");
  const text = element("p", "event-bar__text");
  const sources = element("ul", "event-bar__sources");
  const reconstruction = element("p", "event-bar__reconstruction");
  const body = element("div", "event-bar__body");

  body.append(title, text, sources, reconstruction);

  const controls = element("div", "event-bar__controls");
  const prev = button("⏭", "השלב הקודם");
  const play = button("▶", "הפעל");
  const next = button("⏮", "השלב הבא");
  const progress = element("input");
  const speed = element("select");
  const camera = button("מצלמה", "המצלמה עוברת עם כל שלב");
  const sound = createEventSound(audio);

  progress.type = "range";
  progress.min = "0";
  progress.step = "0.1";
  progress.dir = "rtl";
  progress.setAttribute("aria-label", "התקדמות");
  speed.setAttribute("aria-label", "מהירות");
  speed.dir = "ltr";
  speed.append(...SPEEDS.map((value) => new Option(`${value}x`, value)));
  speed.value = "1";
  camera.className = "event-bar__camera";

  controls.append(prev, play, next, progress, speed, camera);
  audio.muteButton(controls).className = "event-bar__mute";
  bar.append(header, body, controls);
  container.append(bar);

  let events = [];
  let host = null;
  let people = null;
  let stage = null;
  let event = null;
  let t = 0;
  let playing = false;
  let rate = 1;
  let follow = true;
  let shownStep = -1;
  let saved = null;

  function fillSelect() {
    select.hidden = !events.length;

    const groups = new Map();

    for (const item of events) {
      const list = groups.get(item.group) ?? [];

      list.push(item);
      groups.set(item.group, list);
    }

    const placeholder = new Option("אירוע…", "");

    placeholder.disabled = true;
    select.replaceChildren(placeholder);

    for (const [label, list] of groups) {
      const parent = label ? element("optgroup") : select;

      if (label) {
        parent.label = label;
        select.append(parent);
      }

      parent.append(...list.map(({ id, label: text }) => new Option(text, id)));
    }

    select.value = "";
  }

  function stepAt(time) {
    const { steps } = stage;
    let i = 0;

    while (i < steps.length - 1 && steps[i + 1].start <= time) i++;

    return i;
  }

  function hoursAt(step, time) {
    if (!Array.isArray(step.hours)) return step.hours;

    const [from, to] = step.hours;
    const u = Math.min(Math.max((time - step.start) / step.seconds, 0), 1);

    return from + (to - from) * u;
  }

  function showStep(i) {
    const step = stage.steps[i];

    shownStep = i;
    count.textContent = `${i + 1} / ${stage.steps.length}`;
    title.textContent = step.title;
    text.textContent = step.text ?? "";
    sources.replaceChildren(
      ...(step.sources ?? []).map(([quote, refs]) => {
        const li = element("li");

        li.append(element("span", null, quote), citation(refs));

        return li;
      }),
    );
    reconstruction.hidden = !step.reconstruction?.length;
    reconstruction.textContent = step.reconstruction?.length
      ? `בשחזור: ${step.reconstruction.join("; ")}`
      : "";

    const shot = typeof step.view === "function" ? step.view() : step.view;

    if (follow && shot && viewModes.getMode() === "orbit") {
      viewpoints.flyTo({
        position: toScene(shot.position),
        target: toScene(shot.target),
      });
    }
  }

  function refreshPlay() {
    play.textContent = playing ? "❚❚" : "▶";
    play.setAttribute("aria-label", playing ? "השהה" : "הפעל");
    play.title = play.getAttribute("aria-label");
  }

  // Puts everything where it is at `time`.
  function seek(time, dt = 0, jump = true) {
    const before = t;

    t = Math.min(Math.max(time, 0), stage.end);
    sound.update(before, t, jump ? null : dt > 0);

    const i = stepAt(t);
    const hours = hoursAt(stage.steps[i], t);

    if (Math.abs(dayNight.getHours() - hours) > 1e-4) dayNight.setHours(hours);

    stage.update(t, dt, jump);
    if (i !== shownStep) showStep(i);
    progress.value = String(t);
  }

  function start(id) {
    stop();

    event = events.find((item) => item.id === id);
    if (!event || !host) return;

    // The model's own people make way first: the event's people are kept
    // out of the model's walls (see events/paths.js), not out of its people.
    if (people?.parent) {
      saved = { people: people.parent };
      people.removeFromParent();
    } else {
      saved = {};
    }

    stage = createStage(event, host);
    host.add(stage.group);
    sound.setCues(stage.sounds);
    saved.gates = setGateHours(event.gates);

    saved.hours = dayNight.getHours();
    saved.playing = dayNight.isPlaying();
    dayNight.setPlaying(false);
    timeControls.panel.hidden = true;

    name.textContent = event.label;
    progress.max = String(stage.end);
    shownStep = -1;
    bar.hidden = false;
    playing = true;
    refreshPlay();
    seek(0);
  }

  function stop() {
    if (!stage) return;

    stage.group.removeFromParent();
    sound.stop();
    if (saved.people) saved.people.add(people);
    saved.gates();

    dayNight.setHours(saved.hours);
    dayNight.setPlaying(saved.playing);
    timeControls.panel.hidden = false;
    bar.hidden = true;
    stage = null;
    event = null;
    playing = false;
  }

  select.addEventListener("change", () => {
    start(select.value);
    select.value = "";
    select.blur();
  });

  close.addEventListener("click", stop);

  play.addEventListener("click", () => {
    if (!stage) return;
    if (!playing && t >= stage.end) seek(0);

    playing = !playing;
    refreshPlay();
  });

  prev.addEventListener("click", () => {
    if (!stage) return;

    const i = stepAt(t);
    const back = t - stage.steps[i].start > 1.5 ? i : Math.max(i - 1, 0);

    shownStep = -1;
    seek(stage.steps[back].start);
  });

  next.addEventListener("click", () => {
    if (!stage) return;

    const i = stepAt(t);

    if (i < stage.steps.length - 1) seek(stage.steps[i + 1].start);
  });

  progress.addEventListener("input", () => {
    if (stage) seek(Number(progress.value));
  });

  speed.addEventListener("change", () => {
    rate = Number(speed.value);
    speed.blur();
  });

  camera.setAttribute("aria-pressed", "true");
  camera.addEventListener("click", () => {
    follow = !follow;
    camera.setAttribute("aria-pressed", String(follow));
    if (follow && stage) showStep(stepAt(t));
  });

  tickers.push((delta) => {
    if (!stage) return;

    const dt = playing ? delta * rate : 0;

    seek(t + dt, dt, false);

    if (playing && t >= stage.end) {
      playing = false;
      refreshPlay();
    }
  });

  refreshPlay();
  fillSelect();

  return {
    // The events of the model now on view, its group, and its own people
    // (who make way while an event plays).
    setEra({ events: list = [], group = null, people: crowd = null }) {
      stop();
      events = list;
      host = group;
      people = crowd;
      fillSelect();
    },
  };
}
