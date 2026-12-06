import * as THREE from "three";
import { createRaycaster } from "../scene/raycasting.js";
import { CATALOG } from "../info/catalog.js";
import { PEOPLE_CATALOG } from "../info/people.js";
import { roomAt } from "./rooms.js";
import { detectionHref, openRef, refQuery } from "../otzaria.js";
import {
  chooseOpinion,
  chosenOpinion,
  DISPUTES,
  disputesOf,
} from "../opinions.js";

const CLICK_TOLERANCE = 5;

// Nearest structureId on the object or its ancestors.
function structureOf(object) {
  for (let o = object; o; o = o.parent) {
    const id = o.userData.structureId;

    if (id && CATALOG[id]) return id;
  }

  return null;
}

function element(tag, className, text) {
  const node = document.createElement(tag);

  if (className) node.className = className;
  if (text) node.textContent = text;

  return node;
}

// Click a structure to see what the sources say about it and what the
// model fills in. In the overview, click the structure; while walking with
// the mouse captured, click aims at the crosshair.
export function createInfoPanel(
  container,
  { scene, camera, renderer },
  viewModes,
) {
  const panel = element("aside", "info-panel");
  panel.hidden = true;
  panel.setAttribute("aria-live", "polite");

  const header = element("header", "info-panel__header");
  const title = element("h2", "info-panel__title");
  const close = element("button", "info-panel__close", "×");
  close.type = "button";
  close.setAttribute("aria-label", "סגירה");
  header.append(title, close);

  const body = element("div", "info-panel__body");
  panel.append(header, body);

  const hint = element(
    "div",
    "info-hint",
    "לחצו על מבנה כדי לראות מה נלמד מן המקורות",
  );

  container.append(panel, hint);

  close.addEventListener("click", hide);

  function section(heading, className, items, render) {
    if (!items.length) return;

    const wrapper = element("section", `info-panel__section ${className}`);
    const list = element("ul");

    wrapper.append(element("h3", null, heading));

    for (const item of items) {
      const li = element("li");
      render(li, item);
      list.append(li);
    }

    wrapper.append(list);
    body.append(wrapper);
  }

  // Each reference ("a; b") as a link into the library.
  function citation(refs) {
    const cite = element("cite");

    refs.split("; ").forEach((ref, i) => {
      if (i) cite.append("; ");

      const query = refQuery(ref);

      if (!query) {
        cite.append(ref);
        return;
      }

      const link = element("a", "info-panel__ref", ref);
      link.href = detectionHref(query);
      link.title = "פתיחה בספרייה";
      link.addEventListener("click", async (event) => {
        event.preventDefault();

        if (!(await openRef(query))) window.location.href = link.href;
      });
      cite.append(link);
    });

    return cite;
  }

  // The text, then its references.
  function sourceItem(li, [text, refs]) {
    li.append(element("span", null, text), citation(refs));
  }

  // A dispute the model can show either way: a button for each opinion,
  // the one shown pressed.
  function disputeSection(dispute) {
    const { title: heading, options } = DISPUTES[dispute];
    const shown = chosenOpinion(dispute);

    section(
      `הצגה לפי: ${heading}`,
      "info-panel__opinions",
      options,
      (li, { id, label, ref }) => {
        const button = element("button", "info-panel__opinion", label);

        button.type = "button";
        button.setAttribute("aria-pressed", String(id === shown));
        button.addEventListener("click", () => {
          if (id === chosenOpinion(dispute)) return;

          chooseOpinion(dispute, id);
          if (current) show(current);
        });

        li.append(button);
        if (ref) li.append(citation(ref));
      },
    );
  }

  let current = null;

  function show(picked) {
    const { id, name } = picked;
    const entry = CATALOG[id];

    current = picked;
    title.textContent = name ?? entry.name;
    body.replaceChildren();

    section("מן המקורות", "info-panel__sources", entry.sources, sourceItem);

    for (const dispute of disputesOf(id)) disputeSection(dispute);

    section(
      "חולקים",
      "info-panel__sources info-panel__cholkim",
      entry.cholkim ?? [],
      sourceItem,
    );

    section(
      "השלמה בשחזור",
      "info-panel__reconstruction",
      entry.reconstruction,
      (li, text) => {
        li.textContent = text;
      },
    );

    panel.hidden = false;
    hint.hidden = true;
  }

  function hide() {
    panel.hidden = true;
  }

  const raycaster = createRaycaster();
  const pointer = new THREE.Vector2();

  function pick(x, y) {
    pointer.set(x, y);
    raycaster.setFromCamera(pointer, camera);

    const hit = raycaster
      .intersectObjects(scene.children, true)
      .find(({ object }) => object.visible);

    if (!hit) return null;

    const id = structureOf(hit.object);

    // A person, or what he wears, before the room he stands in.
    if (id && PEOPLE_CATALOG[id]) return { id };

    const room = roomAt(scene, hit.point);

    if (room) return room;

    return id && { id };
  }

  const down = { x: 0, y: 0, locked: false };

  renderer.domElement.addEventListener("pointerdown", (event) => {
    down.x = event.clientX;
    down.y = event.clientY;
    down.locked = viewModes.isLocked();
  });

  renderer.domElement.addEventListener("pointerup", (event) => {
    if (event.button !== 0) return;

    let picked;

    if (viewModes.getMode() === "walk" && !viewModes.isDragLook()) {
      // The click that captures the mouse does not also identify.
      if (!down.locked) return;

      picked = pick(0, 0);
    } else {
      const moved = Math.hypot(event.clientX - down.x, event.clientY - down.y);

      if (moved > CLICK_TOLERANCE) return;

      const rect = renderer.domElement.getBoundingClientRect();

      picked = pick(
        ((event.clientX - rect.left) / rect.width) * 2 - 1,
        -((event.clientY - rect.top) / rect.height) * 2 + 1,
      );
    }

    if (picked) show(picked);
    else hide();
  });

  return { show, hide };
}
