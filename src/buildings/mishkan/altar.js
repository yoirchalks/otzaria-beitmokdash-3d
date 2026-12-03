import * as THREE from "three";
import { part } from "../../layout/placement.js";
import { flameMaterial } from "../heichal/keilim/index.js";
import { createBasin } from "../kiyor/index.js";
import { MISHKAN as M } from "./dimensions.js";
import { add, rod } from "./shapes.js";

const A = M.mizbeach;
const half = A.side / 2;

// Shemot 27:4-5: a copper net around the altar, under the karkov and down to
// half its height, with four rings at its corners.
function createGrating(group, copper) {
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

function createMizbeach(scene, materials) {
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
  createGrating(group, copper);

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

  for (let i = 0; i < 7; i++) {
    const height = 0.7 + (i % 3) * 0.25;
    const flame = add(
      group,
      new THREE.ConeGeometry(0.2, height, 8),
      flameMaterial,
      Math.cos(i * 2.4) * (i % 4) * 0.22,
      A.height + 0.8 + height / 2,
      Math.sin(i * 2.4) * (i % 4) * 0.22,
    );

    flame.castShadow = false;
  }
}

// Shemot 20:23: no steps, but a smooth ramp; on the south.
function createRamp(scene, materials) {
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

export function createAltarAndKiyor(scene, materials) {
  createMizbeach(scene, materials);
  createRamp(scene, materials);

  const kiyor = part(scene, "mishkanKiyor");

  kiyor.position.set(M.kiyor.x, 0, M.kiyor.z);
  createBasin(kiyor, materials, M.kiyor.spigots);
}
