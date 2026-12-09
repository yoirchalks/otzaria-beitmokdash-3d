import * as THREE from "three";
import { matte, metal, smooth } from "../props/materials.js";
import { add, box } from "../props/shapes.js";
import { mergeInPlace } from "../../scene/mergeStaticMeshes.js";

// A person, in amot, standing on y = 0 and facing +Z. The form, the
// proportions and the colours are reconstruction.
//
// The whole model is mirrored (see eras/index.js), so the wearer's right
// hand is on +X here.
export const RIGHT = 1;

export const C = {
  skin: matte(0xb98a66),
  hair: matte(0x2e2119),
  greyHair: matte(0xb7b2a8),
  linen: matte(0xf3efe4),
  tekhelet: matte(0x2f4f8f),
  argaman: matte(0x8a2846),
  shani: matte(0xb3261e),
  goldCloth: matte(0xc9a54c),
  gold: metal(0xd4af37),
  wool: matte(0xb9a27a),
  cloak: matte(0x75644f),
  rope: matte(0x5a4630),
  wood: matte(0x7a5634),
  silver: metal(0xd5d8dc),
  // Undyed and dyed wool and linen for the people's own clothes.
  cloths: [
    matte(0xb9a27a),
    matte(0x8c7a5b),
    matte(0xd8cdb4),
    matte(0x6e5a44),
    matte(0x9a8b6f),
    matte(0x7d6b8a),
    matte(0x8f5f4a),
    matte(0x5f6f5a),
  ],
  stone: (hex) => smooth(hex),
  flame: {
    color: new THREE.Color(0xffb347),
    material: new THREE.MeshBasicMaterial({ vertexColors: true }),
  },
  // A torch burns redder than the oil lamps, so it shows in their light.
  torchFlame: {
    color: new THREE.Color(0xff3a14),
    material: new THREE.MeshBasicMaterial({ vertexColors: true }),
  },
};

export const BODY = {
  shoulder: 2.85,
  shoulderX: 0.5,
  arm: 1.1,
  head: 3.3,
  waist: 2.0,
  hem: 0.25,
  depth: 0.62,
};

export const ball = new THREE.SphereGeometry(1, 12, 8);
export const tube = new THREE.CylinderGeometry(1, 1, 1, 10, 1, true);
export const rod = new THREE.CylinderGeometry(1, 1, 1, 8);
export const cone = new THREE.ConeGeometry(1, 1, 8);
export const ring = new THREE.TorusGeometry(1, 0.22, 6, 18);

// The outline of a long robe to the heels, from the hem to the neck.
export const ROBE = [
  [0.42, BODY.hem],
  [0.4, 0.8],
  [0.36, 1.6],
  [0.34, BODY.waist],
  [0.38, 2.3],
  [0.46, 2.7],
  [0.5, 2.88],
  [0.3, 3.0],
  [0.12, 3.04],
];

// The same outline grown by `by` and cut to start at `from`.
export function outline(profile, by, from = -Infinity) {
  return profile
    .filter(([, y]) => y >= from)
    .map(([r, y]) => [r + by, y]);
}

// A body of revolution, flattened front to back like a body. `phiStart`
// and `phiLength` (from +Z, turning toward +X) cut it to a panel.
export function robe(
  parent,
  profile,
  finish,
  { phiStart = 0, phiLength = Math.PI * 2 } = {},
) {
  const geometry = new THREE.LatheGeometry(
    profile.map(([r, y]) => new THREE.Vector2(r, y)),
    20,
    phiStart,
    phiLength,
  );

  return add(parent, geometry, finish, [0, 0, 0], {
    scale: [1, 1, BODY.depth],
  });
}

// A band around the body at height y, `height` high.
export function band(parent, radius, y, height, finish) {
  return add(parent, tube, finish, [0, y, 0], {
    scale: [radius, height, radius * BODY.depth],
  });
}

// The part of `part` that belongs to garment `id`: clicking it opens that
// garment's entry (see ui/infoPanel.js).
export function piece(part, id) {
  let group = part.children.find((child) => child.userData.structureId === id);

  if (!group) {
    group = new THREE.Group();
    group.userData.structureId = id;
    part.add(group);
  }

  return group;
}

// The body: torso and head, arms on the shoulders and feet, each a group
// that moves when the person walks. `id` is what a click on the person's
// skin opens.
export function createFigure(id, { beard = true } = {}) {
  const root = new THREE.Group();
  root.userData.structureId = id;

  const body = new THREE.Group();
  root.add(body);

  const arms = [-1, 1].map((side) => {
    const arm = new THREE.Group();

    arm.position.set(side * BODY.shoulderX, BODY.shoulder, 0);
    arm.rotation.z = side * 0.08;
    body.add(arm);

    const hand = piece(arm, id);
    add(hand, ball, C.skin, [0, -BODY.arm - 0.06, 0], {
      scale: [0.08, 0.1, 0.07],
    });

    return arm;
  });

  const feet = [-1, 1].map((side) => {
    const foot = new THREE.Group();

    foot.position.set(side * 0.16, 0, 0);
    root.add(foot);

    // Zevachim 24a: nothing between the kohen and the floor; Berachot
    // 9:5: none goes up to the Temple Mount in his shoes.
    const skin = piece(foot, id);
    box(skin, [0.2, 0.1, 0.48], [0, 0, 0.08], C.skin);
    add(skin, rod, C.skin, [0, 0.25, 0], { scale: [0.075, 0.35, 0.075] });

    return foot;
  });

  const self = piece(body, id);

  add(self, rod, C.skin, [0, 3.05, 0], { scale: [0.1, 0.2, 0.1] });
  add(self, ball, C.skin, [0, BODY.head, 0], { scale: [0.215, 0.25, 0.235] });
  add(self, ball, C.skin, [0, BODY.head - 0.02, 0.22], {
    scale: [0.04, 0.06, 0.05],
  });
  // Hair and beard.
  add(self, ball, C.hair, [0, BODY.head + 0.03, -0.03], {
    scale: [0.225, 0.25, 0.24],
  });
  if (beard) {
    add(self, ball, C.hair, [0, BODY.head - 0.17, 0.1], {
      scale: [0.17, 0.2, 0.14],
    });
  }

  const figure = {
    id,
    root,
    body,
    arms: { left: arms[RIGHT > 0 ? 0 : 1], right: arms[RIGHT > 0 ? 1 : 0] },
    feet,
    // What is in the hand, held up (a torch) or down (a staff).
    holding: null,
  };

  root.userData.figure = figure;

  return figure;
}

// A sleeve on each arm, `length` down from the shoulder.
export function sleeves(figure, id, finish, { radius = 0.12, length = 1.04 } = {}) {
  for (const arm of [figure.arms.left, figure.arms.right]) {
    add(piece(arm, id), tube, finish, [0, -length / 2, 0], {
      scale: [radius, length, radius],
    });
    add(piece(arm, id), ball, finish, [0, 0, 0], {
      scale: [radius, radius, radius],
    });
  }
}

// Something held in the right hand: a torch raised before him, or a staff.
export function hold(figure, kind) {
  const arm = figure.arms.right;
  const hand = new THREE.Group();

  hand.position.set(0, -BODY.arm - 0.05, 0);
  arm.add(hand);

  const own = piece(hand, figure.id);

  if (kind === "torch") {
    arm.rotation.x = -1.1;
    add(own, rod, C.wood, [0, 0, 0.45], {
      rotation: [Math.PI / 2, 0, 0],
      scale: [0.05, 1.3, 0.05],
    });
    add(own, ball, C.rope, [0, 0, 1.12], { scale: [0.1, 0.1, 0.14] });
    add(own, cone, C.torchFlame, [0, 0, 1.45], {
      rotation: [Math.PI / 2, 0, 0],
      scale: [0.16, 0.65, 0.16],
    });
  } else if (kind === "trumpet") {
    // Bamidbar 10:2: of silver. Held forward from the mouth; its size is
    // reconstruction.
    arm.rotation.x = -1.9;
    arm.rotation.z = -RIGHT * 0.35;
    add(own, rod, C.silver, [0, 0.15, 0], { scale: [0.035, 1.3, 0.035] });
    add(own, cone, C.silver, [0, -0.6, 0], { scale: [0.14, 0.25, 0.14] });
  } else {
    add(own, rod, C.wood, [0, 0.4, 0.05], { scale: [0.045, 3.6, 0.045] });
  }

  figure.holding = kind;
}

// The joined geometry of each set of meshes already seen. People dressed
// alike, and the parts of them that are alike, share one, so that a crowd
// is not joined again person by person.
const joined = new Map();

function joinedGeometry(meshes) {
  const key = meshes
    .map(({ geometry, matrix }) => `${geometry.id}:${matrix.elements.join()}`)
    .join("|");

  let geometry = joined.get(key);

  if (!geometry) {
    geometry = mergeInPlace(
      meshes.map((mesh) => mesh.geometry),
      meshes.map((mesh) => mesh.matrix),
    );
    // Kept when one person is merged away, as others still use it.
    geometry.userData.shared = true;
    joined.set(key, geometry);
  }

  return geometry;
}

// Joins each garment's meshes into one per material, so that a person
// draws in a few calls. The groups and their ids stay.
export function finishFigure(figure) {
  figure.root.traverse((object) => {
    const meshes = object.children.filter((child) => child.isMesh);

    if (meshes.length < 2) return;

    const byMaterial = new Map();

    for (const mesh of meshes) {
      mesh.updateMatrix();

      const list = byMaterial.get(mesh.material) ?? [];

      list.push(mesh);
      byMaterial.set(mesh.material, list);
      object.remove(mesh);
    }

    for (const [material, list] of byMaterial) {
      const merged = new THREE.Mesh(joinedGeometry(list), material);

      merged.castShadow = true;
      merged.receiveShadow = true;
      object.add(merged);
    }
  });

  // Walk mode passes through people.
  figure.root.traverse((object) => {
    if (object.isMesh) object.userData.passable = true;
  });

  return figure;
}
