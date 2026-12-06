import * as THREE from "three";
import { part } from "../../../layout/placement.js";
import { followDay, HOURS } from "../../../dailySchedule.js";
import { createLampFlames } from "../../mizbeach/fire.js";
import { ConvexGeometry } from "three/addons/geometries/ConvexGeometry.js";
import { opinions } from "../../../opinions.js";
import { ETZBA, KEILIM as K, TEFACH } from "./dimensions.js";

function mesh(parent, geometry, material, x, y, z) {
  const m = new THREE.Mesh(geometry, material);

  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);

  return m;
}

function box(parent, w, h, d, x, y, z, material) {
  return mesh(parent, new THREE.BoxGeometry(w, h, d), material, x, y, z);
}

// A group for one kli, placed at (x, z) on the floor. The Mishkan places
// the same keilim under its own ids.
function placed(scene, id, { x, z }) {
  const group = part(scene, id);

  group.position.set(x, 0, z);

  return group;
}

const flameMaterial = new THREE.MeshStandardMaterial({
  color: 0xffc46b,
  emissive: 0xffa53a,
  emissiveIntensity: 2.5,
  roughness: 1,
});

export function createShulchan(
  scene,
  materials,
  {
    id = "shulchan",
    at = K.at.shulchan,
    height = K.shulchan.height,
    material = materials.gold,
    bread: withBread = true,
    // Its length east-west, or north-south.
    direction = "eastWest",
    // Menachot 11:5: "rabbiMeir" or "rabbiYehuda" (see SHULCHAN_MEASURES).
    measure = "rabbiMeir",
    // Where the frankincense stands: on the stacks, or between them as
    // Abba Shaul says.
    levonah = "onStacks",
    // Menachot 94b: R. Chanina's loaf is an open box ("box"), R.
    // Yochanan's a dancing boat ("boat").
    loaf: loafShape = "box",
  } = {},
) {
  const s = {
    ...K.shulchan,
    height,
    ...(measure === "rabbiYehuda" && SHULCHAN_MEASURES.rabbiYehuda),
  };

  // Rabbi Yehuda's amah of five tefachim makes the table smaller, unless
  // a model gives its own height.
  if (measure === "rabbiYehuda" && height !== K.shulchan.height) {
    s.height = height;
  }
  const group = placed(scene, id, at);

  if (direction !== "eastWest") group.rotation.y = Math.PI / 2;
  const gold = materials.gold;
  const top = TEFACH / 2;
  const leg = TEFACH / 2;

  // Top, with its frame (misgeret) of a handbreadth below.
  box(group, s.length, top, s.width, 0, s.height - top / 2, 0, material);
  box(
    group,
    s.length - leg,
    TEFACH,
    s.width - leg,
    0,
    s.height - top - TEFACH / 2,
    0,
    material,
  );

  for (const dx of [-1, 1]) {
    for (const dz of [-1, 1]) {
      box(
        group,
        leg,
        s.height - top,
        leg,
        dx * (s.length / 2 - leg / 2),
        (s.height - top) / 2,
        dz * (s.width / 2 - leg / 2),
        material,
      );
    }
  }

  if (!withBread) return;

  // Two stacks of loaves along the table, each loaf lying across it in
  // the shape of an open box: a flat floor on the table with its ends
  // turned up into walls, the top corners of each wall folded inward over
  // the loaf as horns. Each loaf above the bottom rests on kanim laid on
  // the walls of the one below.
  const bread = new THREE.MeshStandardMaterial({
    color: 0xc89a5c,
    roughness: 0.9,
  });
  const floorLength = s.loafLength - 2 * s.loafTurnUp;
  const t = s.loafThickness;
  // The loaves above the bottom one rest on their kanim.
  const loafY = [s.height];

  for (let i = 1; i < s.loavesPerStack; i++) {
    loafY.push(loafY[i - 1] + s.loafTurnUp + s.kanehRadius);
  }

  const stackTop = loafY[s.loavesPerStack - 1] + s.loafTurnUp;
  const floor = new THREE.BoxGeometry(s.loafWidth, t, floorLength);
  const wall = new THREE.BoxGeometry(s.loafWidth, s.loafTurnUp, t);
  const horn = new THREE.BoxGeometry(t, t, s.hornHeight);
  const centre = s.stackGap / 2 + s.loafWidth / 2;

  // Rashi (Menachot 94b): R. Yochanan's loaf has no floor; wide at the top,
  // it narrows to a fingerbreadth at the bottom, and its two ends rise
  // sharp and slanting. Reconstruction: solid, with its ends at forty-five
  // degrees, the dough's length running along the keel and up both ends.
  const boat =
    loafShape === "boat" &&
    (() => {
      const slant = s.loafTurnUp;
      const keel = (s.loafLength - 2 * Math.SQRT2 * slant) / 2;
      const rim = keel + slant;
      const points = [];

      for (const z of [-1, 1]) {
        for (const x of [-1, 1]) {
          points.push(
            new THREE.Vector3((x * ETZBA) / 2, 0, z * keel),
            new THREE.Vector3((x * s.loafWidth) / 2, slant, z * rim),
          );
        }
      }

      return new ConvexGeometry(points);
    })();
  const sw = s.snifWidth;
  const snifZ = s.width / 2 + s.snifFromTable;
  const kaneh = new THREE.CylinderGeometry(
    s.kanehRadius,
    s.kanehRadius,
    loafShape === "boat" ? s.width - sw : 2 * snifZ,
    12,
    1,
    true,
    0,
    Math.PI,
  );

  // Lay it along Z with the curved half on top.
  kaneh.rotateX(Math.PI / 2);
  kaneh.rotateZ(Math.PI / 2);

  const kanehGold = gold.clone();

  kanehGold.side = THREE.DoubleSide;

  for (const dx of [-1, 1]) {
    for (let i = 0; i < s.loavesPerStack; i++) {
      const loaf = new THREE.Group();

      loaf.position.set(dx * centre, loafY[i], 0);
      group.add(loaf);

      if (boat) {
        mesh(loaf, boat, bread, 0, 0, 0);
        continue;
      }

      mesh(loaf, floor, bread, 0, t / 2, 0);

      for (const dz of [-1, 1]) {
        const z = dz * (floorLength / 2 - t / 2);

        mesh(loaf, wall, bread, 0, s.loafTurnUp / 2, z);

        for (const hx of [-1, 1]) {
          mesh(
            loaf,
            horn,
            bread,
            hx * (s.loafWidth / 2 - t / 2),
            s.loafTurnUp - t / 2,
            z - dz * (t / 2 + s.hornHeight / 2),
          );
        }
      }
    }

    // Kanim: half reeds lying along the loaves on the turned-up ends of
    // the loaf below, their open side down, ends held in the snifin.
    for (let i = 1; i < s.loavesPerStack; i++) {
      const count = s.kanimUnder[i];
      const step = s.loafWidth / (count + 1);

      for (let k = 0; k < count; k++) {
        mesh(
          group,
          kaneh,
          kanehGold,
          dx * centre - s.loafWidth / 2 + step * (k + 1),
          loafY[i - 1] + s.loafTurnUp,
          0,
        );
      }
    }

    // Snifin: two to each stack, north and south of the table, split at
    // the top.
    for (const dz of [-1, 1]) {
      const snif = new THREE.Group();

      // Menachot 94b, R. Abba bar Memel: for R. Yochanan the snifin stood on
      // the table, at its edges (reconstruction); for R. Chanina on the
      // ground.
      const base = boat ? s.height : 0;
      const z = boat ? s.width / 2 - sw / 2 : snifZ;

      snif.position.set(dx * centre, base, dz * z);
      group.add(snif);
      box(snif, sw, stackTop - base, sw, 0, (stackTop - base) / 2, 0, gold);

      for (const side of [-1, 1]) {
        box(
          snif,
          sw / 3,
          TEFACH,
          sw,
          (side * sw) / 3,
          stackTop - base + TEFACH / 2,
          0,
          gold,
        );
      }
    }

    // Vayikra 24:7: frankincense on each stack, in a gold bowl (bazach)
    // with one long handle, standing on the floor of the top loaf. The
    // handle reaches out over the open side, toward the end of the table.
    // Menachot 11:5, Abba Shaul: the two bowls stood in the gap between
    // the stacks, on the table, their handles toward its sides
    // (reconstruction). Shape is reconstruction.
    const between = levonah === "between";
    const bowlY = between ? s.height : loafY[s.loavesPerStack - 1] + t;
    const bowlHeight = TEFACH * 0.6;
    const bowlRadius = TEFACH;
    const handleLength = 4 * TEFACH;
    const bazach = new THREE.Group();

    if (between) {
      bazach.position.set(0, bowlY, (dx * s.width) / 4);
      bazach.rotation.y = (dx * Math.PI) / 2;
    } else {
      bazach.position.set(dx * centre, bowlY, 0);
    }

    group.add(bazach);
    mesh(
      bazach,
      new THREE.CylinderGeometry(bowlRadius, TEFACH * 0.7, bowlHeight, 16),
      gold,
      0,
      bowlHeight / 2,
      0,
    );

    const handle = mesh(
      bazach,
      new THREE.CylinderGeometry(TEFACH * 0.08, TEFACH * 0.12, handleLength, 8),
      gold,
      dx * (bowlRadius + handleLength / 2 - TEFACH * 0.1),
      bowlHeight * 0.8,
      0,
    );

    handle.rotation.z = Math.PI / 2;

    // The frankincense heaped in the bowl.
    mesh(
      bazach,
      new THREE.SphereGeometry(
        TEFACH * 0.8,
        16,
        8,
        0,
        Math.PI * 2,
        0,
        Math.PI / 2,
      ),
      new THREE.MeshStandardMaterial({ color: 0xeee6d2, roughness: 1 }),
      0,
      bowlHeight * 0.85,
      0,
    );
  }
}

// The Menorah, once for each opinion on its foot.
export function createMenorahs(scene, materials, options) {
  opinions(scene, "menorahFoot", (group, foot) => {
    createMenorah(group, materials, { ...options, foot });
  });
}

export function createMenorah(
  scene,
  materials,
  {
    id = "menorah",
    at = K.at.menorah,
    lit = true,
    stone: withStone = true,
    orientation = K.menorah.orientation,
    // "round" — a flaring foot (reconstruction); "rashi" — a box on three
    // legs (Rashi, Shemot 25:31).
    foot = "round",
  } = {},
) {
  const m = K.menorah;
  const group = placed(scene, id, at);
  const gold = materials.gold;
  const stem = 0.07;
  const baseHeight = 3 * TEFACH;
  const lampY = m.height;
  const arm = new THREE.Group();

  group.add(arm);

  // Lamps in a row east-west, or north-south.
  if (orientation !== "eastWest") arm.rotation.y = Math.PI / 2;

  // A solid round foot, flaring from the stem to a wide rim on the floor.
  // Shape is reconstruction.
  const footProfile = [
    [0, 0],
    [0.32, 0],
    [0.32, 0.04],
    [0.26, 0.08],
    [0.14, baseHeight * 0.55],
    [0.1, baseHeight - 0.04],
    [0.13, baseHeight - 0.02],
    [0.13, baseHeight],
    [0, baseHeight],
  ].map(([r, y]) => new THREE.Vector2(r, y));

  if (foot === "rashi") {
    // Rashi: "its thigh is the foot below, made like a box, and three legs
    // come out of it downward"; the legs and the flower take three
    // tefachim (Menachot 28b). Their sizes, and the legs set in a
    // triangle, are reconstruction.
    const legHeight = baseHeight / 2;
    const side = 0.36;
    const leg = 0.05;

    box(
      arm,
      side,
      baseHeight - legHeight,
      side,
      0,
      (baseHeight + legHeight) / 2,
      0,
      gold,
    );

    for (let i = 0; i < 3; i++) {
      const angle = (i * 2 * Math.PI) / 3;

      box(
        arm,
        leg,
        legHeight,
        leg,
        Math.cos(angle) * (side / 2 - leg),
        legHeight / 2,
        Math.sin(angle) * (side / 2 - leg),
        gold,
      );
    }
  } else {
    mesh(arm, new THREE.LatheGeometry(footProfile, 32), gold, 0, 0, 0);
  }

  // Central stem.
  mesh(
    arm,
    new THREE.CylinderGeometry(stem, stem, lampY - baseHeight, 12),
    gold,
    0,
    (lampY + baseHeight) / 2,
    0,
  );

  // Knobs (kaftorim) on the stem.
  const knob = new THREE.SphereGeometry(stem * 1.8, 12, 8);
  const branchStart = [0.5, 0.65, 0.8].map(
    (k) => baseHeight + (lampY - baseHeight) * k,
  );

  for (const y of branchStart) mesh(arm, knob, gold, 0, y - 0.06, 0);

  // Three branches on each side, reaching the height of the stem.
  const spacing = m.span / 6;
  const lampXs = [0];

  for (let i = 0; i < 3; i++) {
    const reach = spacing * (3 - i);
    const fromY = branchStart[i];

    for (const side of [-1, 1]) {
      const x = side * reach;

      lampXs.push(x);

      if (m.branchStyle === "round") {
        // A curve outward from the stem, then up to the lamp.
        const rise = lampY - fromY;
        const curve = new THREE.CatmullRomCurve3(
          Array.from({ length: 9 }, (_, j) => {
            const angle = (j / 8) * (Math.PI / 2);

            return new THREE.Vector3(
              x * Math.sin(angle),
              fromY + rise * (1 - Math.cos(angle)),
              0,
            );
          }),
        );

        mesh(
          arm,
          new THREE.TubeGeometry(curve, 24, stem * 0.8, 8),
          gold,
          0,
          0,
          0,
        );
      } else {
        // Straight, rising diagonally from the stem to the lamp.
        const dx = x;
        const dy = lampY - fromY;
        const length = Math.hypot(dx, dy);
        const branch = mesh(
          arm,
          new THREE.CylinderGeometry(stem * 0.8, stem * 0.8, length, 10),
          gold,
          dx / 2,
          fromY + dy / 2,
          0,
        );

        branch.rotation.z = -Math.atan2(dx, dy);
      }

      mesh(arm, knob, gold, x * 0.7, fromY + (lampY - fromY) * 0.7, 0);
    }
  }

  // Lamps, turned toward the middle one (Menachot 98b), with flames.
  const lamp = new THREE.CylinderGeometry(0.09, 0.05, 0.08, 12);

  for (const x of lampXs) mesh(arm, lamp, gold, x, lampY + 0.04, 0);

  // Tamid 6:1: by day the western lamp, second from the east, is left burning,
  // and the others are lit from it toward evening. For R. Elazar b. R. Shimon,
  // whose lamps run north-south, it is the middle one.
  if (lit) {
    const western = orientation === "eastWest" ? 2 * spacing : 0;
    const others = new THREE.Group();

    createLampFlames(arm, [western], lampY + 0.08);
    createLampFlames(
      others,
      lampXs.filter((x) => x !== western),
      lampY + 0.08,
    );
    followDay(others, (hours) => {
      others.visible = hours >= HOURS.menorah.lit || hours < HOURS.menorah.tended;
    });
    arm.add(others);
  }

  if (!withStone) return;

  // Tamid 3:9: the stone with three steps in front of it: on the north,
  // toward the middle of the house, or with the lamps north-south, on the
  // east, toward the entrance (reconstruction).
  const st = K.menorahStone;
  const stone = materials.carvedStone;
  const steps = new THREE.Group();

  steps.rotation.y = arm.rotation.y;
  group.add(steps);

  // Highest step nearest the Menorah, descending away from it.
  for (let i = 0; i < st.steps; i++) {
    const height = st.rise * (st.steps - i);

    box(
      steps,
      st.width,
      height,
      st.tread,
      0,
      height / 2,
      0.6 + st.tread * (i + 0.5),
      stone,
    );
  }
}

export function createMizbeachHazahav(
  scene,
  materials,
  { id = "mizbeachHazahav", at = K.at.mizbeachHazahav, size = {} } = {},
) {
  const a = { ...K.mizbeachHazahav, ...size };
  const group = placed(scene, id, at);
  const gold = materials.gold;

  box(group, a.side, a.height, a.side, 0, a.height / 2, 0, gold);

  // Shemot 30:3: a crown (zer) around the top.
  box(group, a.side + 0.08, 0.08, a.side + 0.08, 0, a.height - 0.12, 0, gold);

  for (const dx of [-1, 1]) {
    for (const dz of [-1, 1]) {
      box(
        group,
        a.horn,
        a.horn,
        a.horn,
        dx * (a.side / 2 - a.horn / 2),
        a.height + a.horn / 2,
        dz * (a.side / 2 - a.horn / 2),
        gold,
      );
    }
  }

  // Coals and incense on top.
  box(
    group,
    a.side * 0.6,
    0.03,
    a.side * 0.6,
    0,
    a.height + 0.015,
    0,
    flameMaterial,
  );
}

export function createEvenShetiyah(
  scene,
  { id = "evenShetiyah", at = K.at.evenShetiyah } = {},
) {
  const e = K.evenShetiyah;
  const group = placed(scene, id, at);
  const rock = new THREE.MeshStandardMaterial({
    color: 0x9d9284,
    roughness: 1,
    flatShading: true,
  });

  // An irregular low rock.
  const geometry = new THREE.CylinderGeometry(1, 1.05, e.height, 9, 1);
  geometry.scale(e.length / 2, 1, e.width / 2);

  const position = geometry.attributes.position;

  for (let i = 0; i < position.count; i++) {
    const wobble = 1 + Math.sin(i * 12.9898) * 0.08;

    position.setX(i, position.getX(i) * wobble);
    position.setZ(i, position.getZ(i) * wobble);
  }

  geometry.computeVertexNormals();
  mesh(group, geometry, rock, 0, e.height / 2, 0);
}

// Menachot 11:5: Rabbi Meir's table is twelve tefachim by six, the loaves
// folded up two tefachim at each end with two tefachim of air between the
// stacks (KEILIM.shulchan). Rabbi Yehuda measures the table in amot of five
// tefachim (Menachot 97a), ten by five and seven and a half high; the
// loaves fold up two and a half and fill its length with no gap.
const SHULCHAN_MEASURES = {
  rabbiYehuda: {
    length: 10 * TEFACH,
    width: 5 * TEFACH,
    height: 7.5 * TEFACH,
    loafTurnUp: 2.5 * TEFACH,
    stackGap: 0,
  },
};

// The opinions on the measure of the Shulchan (Menachot 11:5): [measure,
// where the frankincense stands].
export const SHULCHAN_OPINIONS = {
  rabbiMeir: ["rabbiMeir", "onStacks"],
  abbaShaul: ["rabbiMeir", "between"],
  rabbiYehuda: ["rabbiYehuda", "onStacks"],
};

// Menachot 98b: Rabbi lays them east-west, R. Elazar b. R. Shimon
// north-south. The Rambam (Beit HaBechirah 3:12) lays the Shulchan along the
// house and the Menorah's lamps across it. [Shulchan, Menorah] for each.
export const DIRECTIONS = {
  rebbi: ["eastWest", "eastWest"],
  rabbiElazar: ["northSouth", "northSouth"],
  rambam: ["eastWest", "northSouth"],
};

export function createHeichalKeilim(scene, materials) {
  opinions(scene, "keilimDirection", (group, option) => {
    const [shulchan, menorah] = DIRECTIONS[option];

    opinions(group, "shulchanMeasure", (table, measureOption) => {
      const [measure, levonah] = SHULCHAN_OPINIONS[measureOption];

      opinions(table, "loafShape", (shape, loaf) => {
        createShulchan(shape, materials, {
          direction: shulchan,
          measure,
          levonah,
          loaf,
        });
      });
    });
    createMenorahs(group, materials, { orientation: menorah });
  });

  createMizbeachHazahav(scene, materials);
  createEvenShetiyah(scene);
}
