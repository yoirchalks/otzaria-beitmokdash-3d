import * as THREE from "three";
import { P } from "./materials.js";
import { add, box, place } from "./shapes.js";

export function table(
  g,
  { width = 2.4, depth = 1.2, height = 1.5, material = P.wood },
) {
  box(g, [width, 0.14, depth], [0, height - 0.14, 0], material);

  for (const x of [-1, 1]) {
    for (const z of [-1, 1]) {
      box(
        g,
        [0.14, height - 0.14, 0.14],
        [x * (width / 2 - 0.15), 0, z * (depth / 2 - 0.15)],
        material,
      );
    }
  }
}

// Boards at equal heights, the first on the floor. `height` includes the top
// board, over the last level.
export function shelves(g, { width = 3, depth = 0.8, height = 4, levels = 3 }) {
  for (const x of [-1, 1]) {
    box(g, [0.1, height, depth], [x * (width / 2 - 0.05), 0, 0], P.wood);
  }

  for (let i = 0; i <= levels; i++) {
    const y = (i * (height - 0.1)) / levels;

    box(g, [width - 0.2, 0.1, depth], [0, y, 0], P.wood);
  }
}

export function chest(g) {
  box(g, [1.4, 0.8, 0.8], [0, 0, 0], P.wood);
  box(g, [1.5, 0.15, 0.9], [0, 0.8, 0], P.wood);
  for (const x of [-0.45, 0.45]) {
    box(g, [0.1, 0.97, 0.94], [x, 0, 0], P.brass);
  }
}

export function bench(g, { width = 2 }) {
  box(g, [width, 0.12, 0.6], [0, 0.75, 0], P.wood);
  for (const x of [-1, 1]) {
    box(g, [0.15, 0.75, 0.5], [x * (width / 2 - 0.2), 0, 0], P.wood);
  }
}

const rod = new THREE.CylinderGeometry(0.1, 0.1, 1, 10);

// A scroll open at its middle.
export function scroll(g) {
  box(g, [0.7, 0.02, 0.7], [0, 0, 0], P.linen);
  for (const x of [-0.38, 0.38]) {
    add(g, rod, P.linen, [x, 0.1, 0], { rotation: [Math.PI / 2, 0, 0], scale: [1, 0.7, 1] });
    add(g, rod, P.wood, [x, 0.1, 0], { rotation: [Math.PI / 2, 0, 0], scale: [0.35, 1, 0.35] });
  }
}

// A scribe's desk: a scroll and an inkwell.
export function desk(g, { height = 1.5 }) {
  place(g, table, [0, 0, 0], 0, { width: 1.8, depth: 1.1, height });
  place(g, scroll, [-0.15, height, 0]);
  add(g, rod, P.dark, [0.7, height + 0.1, -0.2], { scale: [0.8, 0.2, 0.8] });
}

export function scrollShelves(g) {
  place(g, shelves, [0, 0, 0], 0, { width: 2, height: 4, levels: 4 });

  for (let level = 0; level < 4; level++) {
    for (let i = -3; i <= 3; i++) {
      add(g, rod, P.linen, [i * 0.24, level * 0.975 + 0.2, 0], {
        rotation: [Math.PI / 2, 0, 0],
        scale: [1, 0.75, 1],
      });
    }
  }
}

const outline = (points, depth) =>
  new THREE.ExtrudeGeometry(
    new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y))),
    { depth, bevelEnabled: false },
  );

// A tunic with its sleeves, hanging from y = 0.
const tunic = outline(
  [
    [-0.15, 0], [0.15, 0], [0.75, -0.55], [0.6, -0.8], [0.35, -0.6],
    [0.5, -2.5], [-0.5, -2.5], [-0.35, -0.6], [-0.6, -0.8], [-0.75, -0.55],
  ],
  0.1,
);

function frame(g, width, height) {
  for (const x of [-1, 1]) {
    box(g, [0.12, height, 0.12], [(x * width) / 2, 0, 0], P.wood);
    box(g, [0.12, 0.12, 0.9], [(x * width) / 2, 0, 0], P.wood);
  }
  box(g, [width + 0.3, 0.1, 0.1], [0, height, 0], P.wood);
}

// White linen tunics, with the kohanim's sash if `sash`.
export function garments(g, { count = 3, sash = true }) {
  const height = 3.2;

  frame(g, count * 1.2, height);

  for (let i = 0; i < count; i++) {
    const x = (i - (count - 1) / 2) * 1.2;

    place(
      g,
      (one) => {
        add(one, tunic, P.linen, [0, 0, -0.05]);

        if (!sash) return;

        box(one, [0.86, 0.16, 0.16], [0, -1.15, 0], P.crimson);
        box(one, [0.14, 1, 0.05], [0.12, -2.1, 0.08], P.blue);
      },
      [x, height, 0],
      0.35,
    );
  }
}

// Folded garments on shelves.
export function foldedGarments(g) {
  place(g, shelves, [0, 0, 0], 0, { width: 2.6, height: 3.6, levels: 3 });

  for (let level = 0; level < 3; level++) {
    for (const x of [-0.75, 0, 0.75]) {
      const y = level * 1.167 + 0.1;

      box(g, [0.6, 0.5, 0.6], [x, y, 0], P.linen);
      box(g, [0.62, 0.1, 0.62], [x, y + 0.2, 0], level === 1 ? P.crimson : P.linen);
    }
  }
}

const hide = outline(
  [
    [-0.3, 0.1], [0.3, 0.1], [0.95, -0.15], [0.9, -0.5], [0.6, -0.55],
    [0.65, -1.5], [1, -1.8], [0.85, -2.1], [0.4, -1.95], [0, -2.2],
    [-0.4, -1.95], [-0.85, -2.1], [-1, -1.8], [-0.65, -1.5], [-0.6, -0.55],
    [-0.9, -0.5], [-0.95, -0.15],
  ],
  0.05,
);

export function hides(g, { count = 2 }) {
  frame(g, count * 2.1, 2.8);

  for (let i = 0; i < count; i++) {
    add(g, hide, i % 2 ? P.wool : P.hide, [(i - (count - 1) / 2) * 2.1, 2.8, 0.06]);
  }
}

export function hideStack(g) {
  for (let i = 0; i < 4; i++) {
    add(g, hide, i % 2 ? P.wool : P.hide, [0, 0.06 + i * 0.1, 1], {
      rotation: [Math.PI / 2, 0, i * 0.06],
      scale: [0.9, 0.9, 1],
    });
  }
}

export function bed(g) {
  box(g, [3.8, 0.7, 1.7], [0, 0, 0], P.wood);
  box(g, [3.6, 0.25, 1.6], [0, 0.7, 0], P.linen);
  box(g, [0.7, 0.2, 1.3], [-1.4, 0.95, 0], P.blue);
}

// A mat to sleep on, with clothes folded for a pillow.
export function mat(g) {
  box(g, [1.4, 0.08, 3.6], [0, 0, 0], P.wicker);
  box(g, [0.9, 0.25, 0.5], [0, 0.08, -1.4], P.linen);
}

// A linen sheet hung as a screen.
export function sheet(g, { width, height }) {
  for (const x of [-1, 1]) {
    box(g, [0.15, height, 0.15], [(x * width) / 2, 0, 0], P.wood);
  }
  box(g, [width, 0.1, 0.1], [0, height - 0.1, 0], P.wood);
  box(g, [width - 0.3, height - 0.5, 0.05], [0, 0.4, 0], P.linen);
}
