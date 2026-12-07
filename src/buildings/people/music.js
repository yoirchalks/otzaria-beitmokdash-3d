import * as THREE from "three";
import { harp, lyre } from "../props/instruments.js";
import { P } from "../props/materials.js";
import { add, place } from "../props/shapes.js";
import { C, cone, piece, rod, RIGHT } from "./figure.js";

// The instruments of the song in their players' hands, large enough to be
// told apart from across the court. How each is held, and its size, are
// reconstruction (see info/people.js).

// Raises an arm forward by `lift` and draws it in toward the body by `inward`.
function reach(figure, side, lift, inward) {
  const arm = figure.arms[side];
  const toBody = side === "right" ? -RIGHT : RIGHT;

  arm.rotation.x = -lift;
  arm.rotation.z = toBody * inward;
}

// What is held is its own entry, so a click on it opens it.
const own = (figure, id) => piece(figure.body, id);

// A kinor, held up before the chest and played with both hands.
export function playKinor(figure) {
  const kinor = place(own(figure, "kinor"), lyre, [0, 1.55, 0.62]);

  kinor.scale.setScalar(0.8);
  kinor.rotation.x = 0.25;
  reach(figure, "left", 0.75, 0.35);
  reach(figure, "right", 0.95, 0.5);
}

// A nevel, larger, its foot at the waist and its neck above the head,
// turned a little so the player is seen beside it.
export function playNevel(figure) {
  const nevel = place(own(figure, "nevel"), harp, [0.15, 1.35, 0.7], 0.6);

  nevel.scale.setScalar(0.95);
  reach(figure, "left", 0.7, 0.2);
  reach(figure, "right", 0.85, 0.45);
}

const cymbal = new THREE.LatheGeometry(
  [[0, 0.1], [0.1, 0.1], [0.14, 0.03], [0.42, 0]].map(
    ([r, y]) => new THREE.Vector2(r, y),
  ),
  24,
);

// A cymbal in each hand, held out before him, their hollows facing.
export function playTziltzal(figure) {
  for (const side of ["left", "right"]) {
    const arm = figure.arms[side];
    const outward = side === "right" ? RIGHT : -RIGHT;

    arm.rotation.x = -1.35;
    arm.rotation.z = outward * 0.3;
    add(piece(arm, "tziltzal"), cymbal, P.brass, [0, -1.22, 0], {
      rotation: [0, 0, -outward * (Math.PI / 2)],
    });
  }
}

// A silver trumpet raised to the mouth, the bell high before him, the
// other hand steadying it.
export function playChatzotzrah(figure) {
  const arm = figure.arms.right;
  const hand = piece(arm, "chatzotzrot");

  arm.rotation.x = -1.95;
  arm.rotation.z = -RIGHT * 0.3;
  add(hand, rod, C.silver, [0, -0.9, 0], { scale: [0.04, 1.6, 0.04] });
  add(hand, cone, C.silver, [0, -1.8, 0], { scale: [0.26, 0.4, 0.26] });
  reach(figure, "left", 1.75, 0.45);
}
