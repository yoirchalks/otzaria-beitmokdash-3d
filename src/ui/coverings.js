// A button that takes a model's coverings off one layer at a time, from the
// outermost inward, and then puts them all back. Hidden for models without
// any. A layer taken off leaves the scene, so clicks and walking miss it.
export function createCoverings(panel, { lights }) {
  const button = document.createElement("button");

  button.type = "button";
  panel.append(button);

  let layers = [];

  const next = () => layers.find(({ group }) => group.parent);

  function refresh() {
    button.hidden = !layers.length;
    button.textContent = next()?.label ?? "החזרת הכיסויים";
  }

  button.addEventListener("click", () => {
    const layer = next();

    if (layer) layer.group.removeFromParent();
    else for (const { group, parent } of layers) parent.add(group);

    lights.sun.shadow.needsUpdate = true;
    refresh();
  });

  return {
    setLayers(list) {
      layers = list;
      refresh();
    },
  };
}
