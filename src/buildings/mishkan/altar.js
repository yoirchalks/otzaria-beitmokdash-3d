import * as THREE from "three";
import { part } from "../../layout/placement.js";
import { createBasin } from "../kiyor/index.js";
import { createFire } from "../mizbeach/fire.js";
import { MISHKAN as M } from "./dimensions.js";
import { add, rod } from "./shapes.js";

// Zevachim 59b-60a. The Torah's words as they read: five by five, three
// high. R. Yossi: ten high, twice its length, the three counted from the
// sovev up; and the court's hangings fifteen, five above the altar's edge.
// Rashi, Shemot 27:5: then the ramp reaches to an amah from the southern
// hangings. Malbim (Shemot 27:16): for R. Yossi the screen stood in line
// with the hangings. R. Yehuda: it was measured from its middle, ten by
// ten, and three high. Reconstruction: for R. Yossi, the karkov three amot
// below the top.
const A = M.mizbeach;

export const ALTARS = {
  pshat: { altar: A, court: M.court },
  rabbiYossi: {
    altar: {
      ...A,
      height: 10,
      karkovY: 7,
      rampLength:
        M.court.width / 2 - 1 - A.side / 2 - A.karkovDepth - A.rampGap,
    },
    court: { ...M.court, height: 15, gateDistance: 0 },
  },
  rabbiYehuda: { altar: { ...A, side: 10 }, court: M.court },
};

// Shemot 27:4-5: a copper net around the altar, under the karkov and down to
// half its height, with four rings at its corners.
function createGrating(group, copper, A) {
  const half = A.side / 2;
  const bottom = A.height / 2;
  const top = A.karkovY - A.karkovHeight / 2;
  const face = half + 0.04;
  const wire = 0.04;

  for (const side of [-1, 1]) {
    // North and south faces, then east and west.
    for (let d = -half; d <= half + 0.001; d += A.gratingStep) {
      const vertical = new THREE.BoxGeometry(wire, top - bottom, wire);
      const y = (top + bottom) / 2;

      add(group, vertical, copper, d, y, side * face);
      add(group, vertical, copper, side * face, y, d);
    }

    for (let y = bottom; y < top; y += A.gratingStep) {
      const length = 2 * face + wire;

      add(
        group,
        new THREE.BoxGeometry(length, wire, wire),
        copper,
        0,
        y,
        side * face,
      );
      add(
        group,
        new THREE.BoxGeometry(wire, wire, length),
        copper,
        side * face,
        y,
        0,
      );
    }

    for (const x of [-1, 1]) {
      const ring = add(
        group,
        new THREE.TorusGeometry(0.16, 0.04, 8, 20),
        copper,
        x * (half - 0.3),
        bottom + 0.1,
        side * (face + 0.18),
      );

      ring.rotation.y = Math.PI / 2;
    }
  }
}

function createMizbeach(scene, materials, A) {
  const half = A.side / 2;
  const group = part(scene, "mishkanMizbeach");
  const copper = materials.copper;

  group.position.x = A.x;
  add(
    group,
    new THREE.BoxGeometry(A.side, A.height, A.side),
    copper,
    0,
    A.height / 2,
    0,
  );
  // The karkov, a band around it.
  add(
    group,
    new THREE.BoxGeometry(
      A.side + 2 * A.karkovDepth,
      A.karkovHeight,
      A.side + 2 * A.karkovDepth,
    ),
    copper,
    0,
    A.karkovY,
    0,
  );
  createGrating(group, copper, A);

  // Rashi, Shemot 27:5: its hollow was filled with earth at each camp.
  add(
    group,
    new THREE.BoxGeometry(A.side - 0.4, 0.04, A.side - 0.4),
    materials.terrain,
    0,
    A.height + 0.02,
    0,
  );

  for (const x of [-1, 1]) {
    for (const z of [-1, 1]) {
      add(
        group,
        new THREE.BoxGeometry(A.horn, A.horn, A.horn),
        copper,
        x * (half - A.horn / 2),
        A.height + A.horn / 2,
        z * (half - A.horn / 2),
      );
    }
  }

  // The pyre.
  for (let layer = 0; layer < 4; layer++) {
    for (let i = -2; i <= 2; i++) {
      const y = A.height + 0.14 + layer * 0.2;
      const offset = i * 0.4;
      const [from, to] =
        layer % 2
          ? [
              [offset, y, -1],
              [offset, y, 1],
            ]
          : [
              [-1, y, offset],
              [1, y, offset],
            ];

      rod(group, from, to, 0.1, materials.wood);
    }
  }

  createFire(group, { y: A.height + 0.5, spread: 0.8, height: 2.2 });
}

// Shemot 20:23: no steps, but a smooth ramp; on the south.
function createRamp(scene, materials, A) {
  const half = A.side / 2;
  const ramp = part(scene, "mishkanKevesh");
  const profile = new THREE.Shape();

  profile.moveTo(0, 0);
  profile.lineTo(A.rampLength, 0);
  profile.lineTo(0, A.height);
  profile.closePath();

  const geometry = new THREE.ExtrudeGeometry(profile, {
    depth: A.rampWidth,
    bevelEnabled: false,
  });

  // From the profile's plane to a slope descending southward.
  geometry.rotateY(Math.PI / 2);
  add(
    ramp,
    geometry,
    materials.acacia,
    A.x - A.rampWidth / 2,
    0,
    // Clear of the karkov, which stands out from the altar's side.
    -half - A.karkovDepth - A.rampGap,
  );
}

export function createAltar(scene, materials, A) {
  createMizbeach(scene, materials, A);
  createRamp(scene, materials, A);
}

export function createKiyor(scene, materials) {
  const kiyor = part(scene, "mishkanKiyor");

  kiyor.position.set(M.kiyor.x, 0, M.kiyor.z);
  createBasin(kiyor, materials, M.kiyor.spigots);
}
