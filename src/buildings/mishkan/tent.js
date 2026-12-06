import * as THREE from "three";
import { createBlock } from "../../buildingBlocks.js";
import { part } from "../../layout/placement.js";
import { createFace } from "../heichal/weaving.js";
import { MISHKAN as M } from "./dimensions.js";
import { add, passable, peg, rod } from "./shapes.js";
import { opinions } from "../../opinions.js";

const B = M.boards;
const C = M.curtains;
const EAST = M.entranceX;
const WEST = EAST - M.length;
const halfWidth = M.width / 2;
const PAROCHET = EAST - M.parochetFromEntrance;
const FINGER = 1 / 24;

// Shabbat 98b: how thick the boards are at height `y`. R. Nechemia, an amah
// all the way up; R. Yehuda, an amah below and narrowing to a fingerbreadth
// at the top, the outer face sloping. Reconstruction: the slope starts above
// the sockets.
const THICKNESS = {
  rabbiNechemia: () => B.thickness,
  rabbiYehuda: (y) => {
    const up = Math.min(Math.max(y - B.socketHeight, 0), M.height);

    const height = M.height - B.socketHeight;

    return B.thickness - ((B.thickness - FINGER) * up) / height;
  },
};

// Shabbat 98b: the lower curtains hang nine amot at the sides and ten
// behind, the goat hair ten at the sides. For R. Yehuda they reach the
// sockets, and the goat hair covers them; for R. Nechemia, who counts the
// boards' amah of thickness, an amah of boards and the sockets are bare at
// the sides, and the sockets behind.
const HANGS = {
  rabbiNechemia: {
    linen: C.linenBottom,
    linenBack: C.linenBackBottom,
    goat: C.goatBottom,
  },
  rabbiYehuda: { linen: B.socketHeight, linenBack: 0, goat: 0 },
};

// How far the outer face at `y` stands out beyond the face at the top.
const flare = (t) => (y) => t(y) - t(M.height);

// Shemot 26:15-25: twenty boards on the north and south and eight on the
// west, each standing in two silver sockets. Their tenons are hidden in
// the sockets.
function createBoards(scene, materials, t) {
  const group = part(scene, "mishkanBoards");
  const bodyHeight = M.height - B.socketHeight;
  const outerSide = halfWidth + B.thickness;

  // `along` is the board's centre on its wall; `place` turns it into x, z.
  // `outward` is +1 or -1, the way out from the wall along its depth.
  const board = (along, place, turned, outward) => {
    const block = (width, height, offset, y, material, tapered) => {
      const [x, z] = place(along + offset);
      const geometry = turned
        ? new THREE.BoxGeometry(B.thickness, height, width - B.joint)
        : new THREE.BoxGeometry(width - B.joint, height, B.thickness);

      // Draw the outer face in to the thickness at each height.
      if (tapered) {
        const position = geometry.attributes.position;
        const axis = turned ? 0 : 2;

        for (let i = 0; i < position.count; i++) {
          if (position.getComponent(i, axis) * outward <= 0) continue;

          const thickness = t(y + position.getY(i));

          position.setComponent(
            i,
            axis,
            outward * (thickness - B.thickness / 2),
          );
        }

        geometry.computeVertexNormals();
      }

      add(group, geometry, material, x, y, z);
    };

    block(
      B.width,
      bodyHeight,
      0,
      B.socketHeight + bodyHeight / 2,
      materials.gold,
      true,
    );

    for (const side of [-1, 1]) {
      block(
        B.width / 2,
        B.socketHeight,
        (side * B.width) / 4,
        B.socketHeight / 2,
        materials.silver,
      );
    }
  };

  for (let i = 0; i < M.length / B.width; i++) {
    for (const side of [-1, 1]) {
      board(
        EAST - (i + 0.5) * B.width,
        (x) => [x, side * (halfWidth + B.thickness / 2)],
        false,
        side,
      );
    }
  }

  // The two corner boards close the thickness of the side walls (Rashi,
  // Shemot 26:23).
  for (let i = 0; i < (2 * outerSide) / B.width; i++) {
    board(
      -outerSide + (i + 0.5) * B.width,
      (z) => [WEST - B.thickness / 2, z],
      true,
      -1,
    );
  }
}

// A bar through a ring on each board it passes. Rashi, Shemot 26:29: the bar
// is bare wood, but on each board gold half-pipes run from the ring to both
// edges, so that it looks overlaid with gold.
function createBars(scene, materials, t) {
  const group = part(scene, "mishkanBars");
  const tube = new THREE.CylinderGeometry(
    B.barRadius * 1.3,
    B.barRadius * 1.3,
    B.width - 4 * B.joint,
    12,
  );
  const ring = new THREE.TorusGeometry(B.barRadius * 1.7, 0.035, 8, 20);

  // From one end of a wall to the other; `place` turns a distance along the
  // wall and a depth out from its outer face at height y into x, z.
  const wall = (start, end, place, turned) => {
    // An outer bar at height y through the rings, in two halves meeting in
    // the middle or whole.
    const outer = (parent, y, halves) => {
      const out = B.barRadius * 1.8;
      const middle = (start + end) / 2;
      const spans = halves
        ? [
            [start, middle - B.joint],
            [middle + B.joint, end],
          ]
        : [[start, end]];

      for (const [from, to] of spans) {
        const [x1, z1] = place(from, out, y);
        const [x2, z2] = place(to, out, y);

        rod(parent, [x1, y, z1], [x2, y, z2], B.barRadius, materials.acacia);
      }

      for (let d = start + B.width / 2; d < end; d += B.width) {
        const [x, z] = place(d, out, y);
        const pipe = add(parent, tube, materials.gold, x, y, z);
        const loop = add(parent, ring, materials.gold, x, y, z);

        if (turned) {
          pipe.rotation.x = Math.PI / 2;
        } else {
          pipe.rotation.z = Math.PI / 2;
          loop.rotation.y = Math.PI / 2;
        }
      }
    };

    // Rashi, Shemot 26:26: at a quarter of the height from each end. Each of
    // these is two bars, meeting in the middle.
    for (const y of [M.height / 4, (M.height * 3) / 4]) outer(group, y, true);

    // Shemot 26:28: Rashi, the middle bar runs inside the boards, and only
    // its ends show; the Rashbam and Ibn Ezra, a middle bar to each wall,
    // outside as the others.
    opinions(group, "middleBar", (shown, option) => {
      if (option === "rashbam") {
        outer(shown, M.height / 2, false);

        return;
      }

      const inside = -t(M.height / 2) / 2;
      const [x1, z1] = place(start - 0.04, inside, M.height / 2);
      const [x2, z2] = place(end + 0.04, inside, M.height / 2);

      rod(
        shown,
        [x1, M.height / 2, z1],
        [x2, M.height / 2, z2],
        B.barRadius,
        materials.acacia,
      );
    });
  };

  for (const side of [-1, 1]) {
    wall(
      WEST,
      EAST,
      (x, out, y) => [x, side * (halfWidth + t(y) + out)],
      false,
    );
  }

  const outerSide = halfWidth + B.thickness;

  wall(
    -outerSide,
    outerSide,
    (z, out, y) => [WEST - t(y) - out, z],
    true,
  );
}

// Rashi, Shemot 26:24: at the top, each board is joined to the next by a
// gold ring set into both, and so at the corners.
function createTopRings(scene, materials, t) {
  const outerSide = halfWidth + B.thickness;
  const group = part(scene, "mishkanBoards");
  const geometry = new THREE.TorusGeometry(0.12, 0.02, 6, 20);
  const ring = (x, z) => {
    add(group, geometry, materials.gold, x, M.height, z).rotation.x =
      Math.PI / 2;
  };

  for (const side of [-1, 1]) {
    const z = side * (halfWidth + t(M.height) / 2);

    // The last is at the corner, on the joint with the western boards.
    for (let x = EAST - B.width; x >= WEST; x -= B.width) ring(x, z);
  }

  for (let z = -outerSide + B.width; z < outerSide; z += B.width) {
    ring(WEST - t(M.height) / 2, z);
  }
}

// A box of cloth with its pattern fixed to the curtains: they lie across the
// tent, each four amot of its length, starting from `origin` in the east.
// `move`, if given, gives how far each corner is shifted, [dx, dz], from
// where it stands, to slope the cloth down the boards.
function clothBox(
  group,
  material,
  [x1, x2],
  [y1, y2],
  [z1, z2],
  origin,
  move,
) {
  const outerSide = halfWidth + B.thickness;
  const geometry = new THREE.BoxGeometry(x2 - x1, y2 - y1, z2 - z1);
  const { position, normal, uv } = geometry.attributes;
  const { tileWidth, tileHeight } = material.userData;

  for (let i = 0; i < uv.count; i++) {
    const x = position.getX(i) + (x1 + x2) / 2;
    const y = position.getY(i) + (y1 + y2) / 2;
    const z = position.getZ(i) + (z1 + z2) / 2;
    let u = x - origin;
    let v = y - C.linenBottom;

    if (Math.abs(normal.getY(i)) > 0.5) {
      v = z + outerSide;
    } else if (Math.abs(normal.getX(i)) > 0.5) {
      // Behind and in front the curtains go on downward, lying on their side.
      u = x - origin + Math.sign(x - WEST / 2) * (M.height - y);
      v = z + outerSide;
    }

    uv.setXY(i, u / tileWidth, v / tileHeight);

    if (move) {
      const [dx, dz] = move(x, y, z);

      position.setX(i, position.getX(i) + dx);
      position.setZ(i, position.getZ(i) + dz);
    }
  }

  if (move) geometry.computeVertexNormals();

  add(
    group,
    geometry,
    material,
    (x1 + x2) / 2,
    (y1 + y2) / 2,
    (z1 + z2) / 2,
  );
}

// A layer of curtains over the roof, the two sides and the back, `offset`
// out from the innermost one.
// `out` is how far the boards' face stands out at a height beyond its top
// (see flare): the cloth slopes down with it.
function drape(
  group,
  material,
  { offset, thickness, east, sideBottom, backBottom, origin, out },
) {
  const top = THICKNESS_TOP(out);
  const side = halfWidth + top + C.clearance + offset;
  const back = WEST - top - C.clearance - offset;
  const roof = M.height + offset;
  const t = thickness;
  const box = (xs, ys, zs, move) =>
    clothBox(group, material, xs, ys, zs, origin, move);
  // Below the roof the sides lean out, and the back corners with them.
  const atSide = (x, y, z) => [
    x < back + t / 2 ? -out(y) : 0,
    Math.sign(z) * out(y),
  ];
  const atBack = (x, y, z) => [
    -out(y),
    Math.abs(z) > side - t / 2 ? Math.sign(z) * out(y) : 0,
  ];

  box([back - t, east], [roof, roof + t], [-side - t, side + t]);
  box([back - t, east], [sideBottom, roof], [side, side + t], atSide);
  box([back - t, east], [sideBottom, roof], [-side - t, -side], atSide);
  box([back - t, back], [backBottom, roof], [-side, side], atBack);

  return { side: side + t, back: back - t, top: roof + t };
}

// The boards' thickness at the top, from how far they flare below it.
const THICKNESS_TOP = (out) => B.thickness - out(B.socketHeight);

// Fifty clasps along the joint of the two sets of curtains, each through a
// loop on either edge (Shemot 26:4-6, 26:10-11).
function createClasps(group, { x, length, offset, clasp, loop, out }) {
  const side = halfWidth + THICKNESS_TOP(out) + C.clearance + offset;
  const spacing = length / C.clasps;
  const torus = new THREE.TorusGeometry(0.07, 0.035, 6, 12);

  for (let i = 0; i < C.clasps; i++) {
    const along = -length / 2 + (i + 0.5) * spacing;
    const drop = Math.abs(along) - side;
    const y = M.height + offset - Math.max(drop, 0);
    const z = drop > 0 ? Math.sign(along) * (side + out(y)) : along;

    rod(group, [x - 0.13, y, z], [x + 0.13, y, z], 0.055, clasp);

    for (const dx of [-0.2, 0.2]) {
      const mesh = add(group, torus, loop, x + dx, y, z);

      // Flat in the cloth.
      if (drop <= 0) mesh.rotation.x = Math.PI / 2;
    }
  }
}

// Woven, with the lion inward and the eagle outward.
function createLowerCurtains(scene, materials, t, hangs) {
  const group = part(scene, "mishkanCurtains");
  const out = flare(t);
  const layer = {
    thickness: C.thickness / 2,
    east: EAST,
    sideBottom: hangs.linen,
    backBottom: hangs.linenBack,
    origin: EAST,
    out,
  };

  drape(group, materials.lionCloth, { ...layer, offset: 0 });
  drape(group, materials.eagleCloth, { ...layer, offset: layer.thickness });
  // Shabbat 99a: from within, the clasps looked like stars in the sky.
  createClasps(group, {
    x: PAROCHET,
    length: C.linenLength,
    offset: layer.thickness,
    clasp: materials.gold,
    loop: materials.techelet,
    out,
  });
}

function createTentCover(scene, materials, thickness, hangs) {
  const group = part(scene, "mishkanTent");
  const out = flare(thickness);
  const t = C.thickness;
  const goat = materials.goatHair;
  // Past the pillars and the screen.
  const front = EAST + M.pillars.socketSide + 0.2;
  // The first curtain's edge, were the fold laid out flat.
  const origin = front + C.frontFold;
  const { side, back, top } = drape(group, goat, {
    offset: t,
    thickness: t,
    east: front,
    sideBottom: hangs.goat,
    backBottom: 0,
    origin,
    out,
  });

  // The fold over the front (Shemot 26:9).
  clothBox(
    group,
    goat,
    [front, front + t],
    [top - C.frontFold, top],
    [-side, side],
    origin,
  );

  // Six curtains are joined in the east and five in the west.
  createClasps(group, {
    x: origin - 6 * C.curtainWidth,
    length: C.goatLength,
    offset: 1.5 * t,
    clasp: materials.copper,
    loop: goat,
    out,
  });

  for (let x = back + 2; x < front; x += 4) {
    for (const sign of [-1, 1]) {
      peg(
        group,
        materials,
        [x, hangs.goat, sign * (side + out(hangs.goat))],
        [0, sign],
        1.2,
      );
    }
  }

  const outerSide = halfWidth + B.thickness;

  for (let z = -outerSide + 2; z < outerSide; z += 4) {
    peg(group, materials, [back - out(0.3), 0.3, z], [-1, 0], 0.8);
  }
}

// Over the roof alone, thirty by ten (Rashi, Shemot 26:14).
function createCovers(scene, materials) {
  const t = C.thickness;
  const top = M.height + 2 * t;
  const covers = part(scene, "mishkanCovers");
  const middle = (EAST + WEST) / 2;
  const sheet = (group, y, length, x, skin, inset = 0) =>
    createBlock(
      group,
      length - 2 * inset,
      t,
      M.width - 2 * inset,
      x,
      top + y * t,
      0,
      skin,
    );

  // Shabbat 28a: R. Yehuda, two covers, of rams' skins dyed red and of
  // tachash; R. Nechemia, one, of many colours like a tela ilan. Rashi
  // (Shemot 26:14) has the names the other way, and for R. Yehuda one
  // cover, half of rams' skins and half of tachash. Reconstruction: the
  // upper cover set in a little, and the halves east and west.
  opinions(covers, "mishkanCovers", (group, option) => {
    const lay = (...args) => sheet(group, ...args);

    if (option === "two") {
      lay(0.5, M.length, middle, materials.ramSkin);
      lay(1.5, M.length, middle, materials.tachash, C.coverInset);
    } else if (option === "one") {
      lay(0.5, M.length, middle, materials.tachash);
    } else {
      lay(0.5, M.length / 2, (EAST + middle) / 2, materials.ramSkin);
      lay(0.5, M.length / 2, (WEST + middle) / 2, materials.tachash);
    }
  });
}

// Pillars across the width, and a hanging of ten by ten on their east side.
function createHanging(
  group,
  materials,
  { x, count, socket, eastCloth, westCloth },
) {
  const P = M.pillars;
  const t = C.clothThickness;
  const pillarX = x - t - P.socketSide / 2;
  const spacing = M.width / count;

  for (let i = 0; i < count; i++) {
    const z = -halfWidth + (i + 0.5) * spacing;

    add(
      group,
      new THREE.BoxGeometry(P.socketSide, P.socketHeight, P.socketSide),
      socket,
      pillarX,
      P.socketHeight / 2,
      z,
    );
    add(
      group,
      new THREE.CylinderGeometry(P.radius, P.radius, M.height - 0.05, 20),
      materials.gold,
      pillarX,
      (M.height - 0.05) / 2,
      z,
    );
    // The hook that carries the pole.
    rod(
      group,
      [pillarX, M.height - 0.3, z],
      [x, M.height - 0.2, z],
      0.05,
      materials.gold,
    );
  }

  // Rashi, Shemot 26:32: the top of the cloth is rolled on a pole.
  rod(
    group,
    [x, M.height - 0.2, -halfWidth + 0.02],
    [x, M.height - 0.2, halfWidth - 0.02],
    0.1,
    materials.gold,
  );

  const hanging = new THREE.Group();

  for (const [facing, field] of [
    [1, eastCloth],
    [-1, westCloth],
  ]) {
    const face = createFace(field, materials.border, M.width, M.height);

    face.position.set(x + (facing * t) / 2, M.height / 2, 0);
    face.rotation.y = (facing * Math.PI) / 2;
    hanging.add(face);
  }

  passable(hanging);
  group.add(hanging);
}

// Returns the coverings from the outermost inward, each a group that can be
// taken off (see ui/coverings.js).
export function createTent(scene, materials) {
  const outer = new THREE.Group();
  const lower = new THREE.Group();

  scene.add(outer, lower);
  // The boards and all that lies on them, by each opinion on their
  // thickness (see THICKNESS).
  opinions(scene, "mishkanBoards", (group, option) => {
    createBoards(group, materials, THICKNESS[option]);
    createTopRings(group, materials, THICKNESS[option]);
    createBars(group, materials, THICKNESS[option]);
  });
  opinions(lower, "mishkanBoards", (group, option) => {
    createLowerCurtains(group, materials, THICKNESS[option], HANGS[option]);
  });
  opinions(outer, "mishkanBoards", (group, option) => {
    createTentCover(group, materials, THICKNESS[option], HANGS[option]);
  });
  createCovers(outer, materials);

  // Woven, so a different figure on each face (Yoma 72b).
  createHanging(part(scene, "mishkanParochet"), materials, {
    x: PAROCHET,
    count: M.pillars.parochet,
    socket: materials.silver,
    eastCloth: materials.lionCloth,
    westCloth: materials.eagleCloth,
  });

  // Embroidered, so the same figure on both.
  createHanging(part(scene, "mishkanScreen"), materials, {
    x: EAST + M.pillars.socketSide + C.clothThickness,
    count: M.pillars.screen,
    socket: materials.copper,
    eastCloth: materials.lionCloth,
    westCloth: materials.lionCloth,
  });

  return [
    { label: "הסרת המכסים ויריעות העזים", group: outer },
    { label: "הסרת יריעות המשכן", group: lower },
  ];
}
