import * as THREE from "three";
import { TEMPLE_DIMENSIONS } from "../../constants.js";
import { ELEVATIONS } from "../../layout/elevations.js";
import { part } from "../../layout/placement.js";
import { POSITIONS } from "../../layout/positions.js";
import { opinions } from "../../opinions.js";
import { blockOf } from "../thirdTemple/boxes.js";
import { GATE, MOUNT_GATES } from "../templeMount/gates/dimensions.js";
import { waterMaterial } from "../firstTemple/yam.js";
import { AZARAH as A } from "./dimensions.js";

// Middot 1:9: one to whom a mishap befell went out "by the mesibah that goes
// under the bira" to the place of immersion; R. Eliezer ben Yaakov, "by the
// mesibah that goes under the hel, and he goes out by Tadi". Built in the
// Azarah's local frame. Reconstruction: all its course and measures. From
// the mouth at the foot of Beit HaMoked's stair (chambers.js) steps go down
// southward under the wall to below the mount; then the tanna kamma's runs
// west under the Azarah to a room with a pool, and R. Eliezer ben Yaakov's
// north under the hel and the mount, coming up inside the gate of Tadi.

const shell = 0.3;
const width = 1.2;
const high = 3;
const step = 0.5;

// Where it comes up, in the mount's frame: inside the gate of Tadi, short of
// the portico. The paving is left open over it (platform.js).
const tadi = MOUNT_GATES.find((gate) => gate.id === "tadi");
const exitNorth =
  GATE.half - GATE.wallThickness - TEMPLE_DIMENSIONS.porticoDepth - 6;
const exitLength = 4;

export const TADI_EXIT = [
  tadi.at - width / 2,
  tadi.at + width / 2,
  exitNorth - exitLength,
  exitNorth,
];

const moked = A.chambers.find((c) => c.id === "beitHamoked");
const x0 = A.east - moked.to;
const floor = A.floorLevelAt((moked.from + moked.to) / 2);

// The mount's surface in this frame, and the tunnel's floor below it.
const ground = ELEVATIONS.templeMount - ELEVATIONS.azarah;
const bottom = ground - 3.5;

// A passage whose inside is the box given, its ends open. `walls` leaves out
// the sides named: "a" the lower one across its length, "b" the upper.
function tube(parent, [xa, xb, ya, yb, za, zb], material, walls = "ab") {
  const alongX = xb - xa > zb - za;

  blockOf(parent, [xa, xb, ya - shell, ya, za, zb], material);
  blockOf(parent, [xa, xb, yb, yb + shell, za, zb], material);

  const sides = alongX
    ? [
        [xa, xb, ya, yb, za - shell, za],
        [xa, xb, ya, yb, zb, zb + shell],
      ]
    : [
        [xa - shell, xa, ya, yb, za, zb],
        [xb, xb + shell, ya, yb, za, zb],
      ];

  if (walls.includes("a")) blockOf(parent, sides[0], material);
  if (walls.includes("b")) blockOf(parent, sides[1], material);
}

export function createMokedTunnel(scene, materials) {
  const stone = materials.carvedStone;
  const tunnel = part(scene, "mokedTunnel");

  // From the mouth, steps down southward under the wall, within the
  // foundations, to a landing below the mount.
  const xa = x0 + 0.2;
  const xb = xa + width;
  const top = floor - 5;
  const from = A.depth / 2 + 7;
  const count = Math.round((top - bottom) / step);
  const landing = from - count * step;

  for (let i = 0; i < count; i++) {
    const z = from - (i + 1) * step;
    const y = top - (i + 1) * step;

    blockOf(tunnel, [xa, xb, y - shell, y, z, z + step], stone);
  }

  blockOf(
    tunnel,
    [xa, xb, bottom - shell, bottom, landing - 3, landing],
    stone,
  );

  opinions(tunnel, "mokedTunnel", (group, option) => {
    if (option === "tannaKamma") {
      // West under the Azarah, to the place of immersion.
      const [r0, r1] = [x0 - 23, x0 - 15];
      const [s0, s1] = [landing - 7, landing + 1];

      tube(group, [r1, xb, bottom, bottom + high, landing - 3, landing], stone);
      tube(group, [r0, r1, bottom, bottom + 4, s0, s1], stone, "");
      blockOf(group, [r0 - shell, r0, bottom, bottom + 4, s0, s1], stone);
      blockOf(
        group,
        [r1, r1 + shell, bottom, bottom + 4, s0, landing - 3],
        stone,
      );
      blockOf(group, [r1, r1 + shell, bottom, bottom + 4, landing, s1], stone);

      for (const [za, zb] of [
        [s0 - shell, s0],
        [s1, s1 + shell],
      ]) {
        blockOf(group, [r0, r1, bottom, bottom + 4, za, zb], stone);
      }

      const water = new THREE.Mesh(
        new THREE.PlaneGeometry(4, s1 - s0 - 2),
        waterMaterial,
      );

      water.rotation.x = -Math.PI / 2;
      water.position.set(r0 + 3, bottom + 0.02, (s0 + s1) / 2);
      group.add(water);

      // The paving over the way out is whole.
      blockOf(
        group,
        [
          TADI_EXIT[0] - POSITIONS.azarah.x,
          TADI_EXIT[1] - POSITIONS.azarah.x,
          ground - TEMPLE_DIMENSIONS.templeMountFloorThickness,
          ground,
          TADI_EXIT[2] - POSITIONS.azarah.z,
          TADI_EXIT[3] - POSITIONS.azarah.z,
        ],
        materials.paving,
      );

      return;
    }

    // West a little, north under the hel and the mount, then east to Tadi.
    const gx = [
      TADI_EXIT[0] - POSITIONS.azarah.x,
      TADI_EXIT[1] - POSITIONS.azarah.x,
    ];
    const z1 = TADI_EXIT[3] - POSITIONS.azarah.z;
    const z0 = TADI_EXIT[2] - POSITIONS.azarah.z;
    const north = z0 - width;
    const west = [xa - 2.5, xa - 2.5 + width];

    const y = [bottom, bottom + high];

    tube(group, [west[1], xb, ...y, landing - 3, landing], stone);
    tube(group, [...west, ...y, landing - 3, north], stone, "a");
    blockOf(group, [west[1], west[1] + shell, ...y, landing, north], stone);
    tube(group, [west[0], gx[0], ...y, north, z0], stone, "b");
    blockOf(group, [west[1], gx[0], ...y, north - shell, north], stone);
    blockOf(group, [west[0] - shell, west[0], ...y, north, z0], stone);

    // The turn, and the steps up to the mount's surface.
    blockOf(group, [...gx, bottom - shell, bottom, north, z0], stone);
    blockOf(
      group,
      [...gx, bottom + high, bottom + high + shell, north, z0],
      stone,
    );
    blockOf(
      group,
      [gx[0], gx[1], bottom, bottom + high, north - shell, north],
      stone,
    );
    blockOf(
      group,
      [gx[1], gx[1] + shell, bottom, bottom + high, north, z0],
      stone,
    );

    const rise = ground - bottom;
    const steps = Math.round(rise / step);
    const tread = (z1 - z0) / steps;

    for (let i = 0; i < steps; i++) {
      const z = z0 + i * tread;

      blockOf(
        group,
        [...gx, bottom - shell, bottom + (i + 1) * step, z, z + tread],
        stone,
      );
    }

    for (const [xa2, xb2] of [
      [gx[0] - shell, gx[0]],
      [gx[1], gx[1] + shell],
    ]) {
      blockOf(group, [xa2, xb2, bottom, ground, z0, z1], stone);
    }

    // A low stone house over the head of the steps, open toward the gate.
    const roof = ground + 3;
    const wall = 0.5;

    blockOf(group, [gx[0] - wall, gx[0], ground, roof, z0, z1], stone);
    blockOf(group, [gx[1], gx[1] + wall, ground, roof, z0, z1], stone);
    blockOf(
      group,
      [gx[0] - wall, gx[1] + wall, ground, roof, z0 - wall, z0],
      stone,
    );
    blockOf(
      group,
      [gx[0] - wall, gx[1] + wall, roof, roof + 0.4, z0 - wall, z1],
      stone,
    );
  });
}
