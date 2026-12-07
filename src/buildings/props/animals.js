import * as THREE from "three";
import { P } from "./materials.js";
import { add, box, place } from "./shapes.js";

const ball = new THREE.SphereGeometry(1, 10, 7);
const cone = new THREE.ConeGeometry(1, 1, 6);

export function dove(g, { material = P.dove }) {
  add(g, ball, material, [0, 0.2, 0], { scale: [0.13, 0.14, 0.24], rotation: [-0.35, 0, 0] });
  add(g, ball, material, [0, 0.4, 0.19], { scale: [0.085, 0.09, 0.095] });
  add(g, cone, P.saffron, [0, 0.39, 0.31], { scale: [0.025, 0.08, 0.025], rotation: [Math.PI / 2, 0, 0] });
  box(g, [0.14, 0.03, 0.28], [0, 0.13, -0.3], material);
  box(g, [0.1, 0.07, 0.04], [0, 0, 0], P.crimson);
}

// A ken: a pair of doves, in a cage open enough to see them.
export function dovePair(g, { material = P.dove }) {
  const [w, h, d] = [1, 0.75, 0.75];

  box(g, [w, 0.05, d], [0, 0, 0], P.wicker);
  box(g, [w, 0.05, d], [0, h, 0], P.wicker);

  for (const z of [-1, 1]) {
    for (let i = 0; i <= 5; i++) {
      box(g, [0.025, h, 0.025], [(i / 5 - 0.5) * (w - 0.03), 0, z * (d / 2 - 0.02)], P.wicker);
    }
  }

  place(g, dove, [-0.22, 0.05, 0], 0.4, { material });
  place(g, dove, [0.22, 0.05, 0], -0.4, { material });
}

export function lamb(g) {
  add(g, ball, P.wool, [0, 0.95, 0], { scale: [0.36, 0.38, 0.65] });
  add(g, ball, P.wool, [0, 1.3, 0.62], { scale: [0.19, 0.22, 0.28], rotation: [0.4, 0, 0] });

  for (const x of [-1, 1]) {
    box(g, [0.2, 0.06, 0.12], [x * 0.24, 1.36, 0.52], P.wool);

    for (const z of [-0.38, 0.38]) {
      box(g, [0.11, 0.75, 0.11], [x * 0.2, 0, z], P.wool);
    }
  }
}

export function manger(g) {
  box(g, [2.2, 0.5, 0.7], [0, 0.2, 0], P.wood);
  box(g, [2, 0.2, 0.5], [0, 0.65, 0], P.wicker);
}

// Four-legged, facing +Z: a body, a head and four legs. Sizes and colours
// are reconstruction.
function beast(g, { coat, length, height, girth, head, horns }) {
  const leg = height * 0.45;

  add(g, ball, coat, [0, leg + girth * 0.9, 0], { scale: [girth * 0.85, girth, length / 2] });
  add(g, ball, coat, [0, leg + girth * 1.5, length / 2 + head * 0.6], {
    scale: [head * 0.55, head * 0.6, head],
    rotation: [0.5, 0, 0],
  });

  for (const x of [-1, 1]) {
    for (const z of [-1, 1]) {
      box(g, [girth * 0.32, leg + girth * 0.4, girth * 0.32], [x * girth * 0.5, 0, z * length * 0.33], coat);
    }
  }

  if (horns) horns(g, leg + girth * 1.5 + head * 0.45, length / 2 + head * 0.3);
}

export function bull(g) {
  beast(g, {
    coat: P.hide,
    length: 3.4,
    height: 2.6,
    girth: 0.85,
    head: 0.7,
    horns: (h, y, z) => {
      for (const x of [-1, 1]) {
        add(h, cone, P.stone, [x * 0.45, y, z], { scale: [0.08, 0.5, 0.08], rotation: [0, 0, -x * 1.1] });
      }
    },
  });
}

export function ram(g) {
  beast(g, {
    coat: P.wool,
    length: 1.7,
    height: 1.6,
    girth: 0.48,
    head: 0.4,
    horns: (h, y, z) => {
      for (const x of [-1, 1]) {
        add(h, ball, P.stone, [x * 0.28, y, z - 0.1], { scale: [0.1, 0.18, 0.18] });
      }
    },
  });
}

export function goat(g) {
  beast(g, {
    coat: P.dark,
    length: 1.5,
    height: 1.6,
    girth: 0.4,
    head: 0.36,
    horns: (h, y, z) => {
      for (const x of [-1, 1]) {
        add(h, cone, P.stone, [x * 0.1, y + 0.2, z - 0.15], { scale: [0.04, 0.4, 0.04], rotation: [-0.5, 0, 0] });
      }
    },
  });
}
