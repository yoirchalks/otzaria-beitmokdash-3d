import { detectionHref, openRef, refQuery } from "../otzaria.js";

// Each reference ("a; b") as a link into the library.
export function citation(refs, className = "info-panel__ref") {
  const cite = document.createElement("cite");

  refs.split("; ").forEach((ref, i) => {
    if (i) cite.append("; ");

    const query = refQuery(ref);

    if (!query) {
      cite.append(ref);
      return;
    }

    const link = document.createElement("a");

    link.className = className;
    link.textContent = ref;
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
