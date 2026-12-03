import * as THREE from "three";
import { createBlock } from "../../buildingBlocks.js";
import { HOURS } from "../../dailySchedule.js";
import { part } from "../../layout/placement.js";
import { createDoubleDoors } from "../doors.js";
import { AZARAH as A } from "./dimensions.js";

// Chambers across the north and south walls, in the Azarah's local frame
// (floor 0 at the Ezrat Yisrael, +Z north). A distance `u` is measured
// outward from the wall's inner face.

const sideSign = (side) => (side === "north" ? 1 : -1);
const zAt = (side, u) => sideSign(side) * (A.depth / 2 + u);

// A box between two outward distances.
function blockAcross(scene, side, x0, x1, u0, u1, y0, y1, material) {
  const z0 = zAt(side, u0);
  const z1 = zAt(side, u1);

  return createBlock(
    scene,
    x1 - x0,
    y1 - y0,
    Math.abs(z1 - z0),
    (x0 + x1) / 2,
    (y0 + y1) / 2,
    (z0 + z1) / 2,
    material,
  );
}

// A wall along X between outward distances u0 and u1, with an optional
// centred door.
function longWall(scene, side, x0, x1, u0, u1, floor, height, door, material) {
  if (!door) {
    blockAcross(scene, side, x0, x1, u0, u1, floor, floor + height, material);
    return;
  }

  const mid = (x0 + x1) / 2;
  const half = door.width / 2;

  blockAcross(
    scene,
    side,
    x0,
    mid - half,
    u0,
    u1,
    floor,
    floor + height,
    material,
  );
  blockAcross(
    scene,
    side,
    mid + half,
    x1,
    u0,
    u1,
    floor,
    floor + height,
    material,
  );
  blockAcross(
    scene,
    side,
    mid - half,
    mid + half,
    u0,
    u1,
    floor + door.height,
    floor + height,
    material,
  );
}

function createRoom(scene, materials, c) {
  const t = A.wallThickness;
  const w = A.chamberWall;
  const height = c.height ?? A.chamberHeight;
  const x0 = A.east - c.to;
  const x1 = A.east - c.from;
  const floor = A.floorLevelAt((c.from + c.to) / 2);
  const u0 = c.behind !== undefined ? t + c.behind : -c.inside;
  const u1 = c.behind !== undefined ? u0 + c.outside : t + c.outside;
  const stone = materials.stone;

  // Raised base under the part outside the Azarah wall.
  const baseFrom = Math.max(u0, t);

  blockAcross(
    scene,
    c.side,
    x0,
    x1,
    baseFrom,
    u1,
    -A.foundationHeight,
    floor,
    materials.concrete,
  );

  // Inner face (toward the Azarah) with its door, outer face, ends.
  const innerDoor = c.moked
    ? { width: A.gateWidth, height: A.gateHeight }
    : c.door
      ? A.chamberDoor
      : null;
  const outerDoor = c.moked ? { width: 6, height: 10 } : null;

  longWall(scene, c.side, x0, x1, u0, u0 + w, floor, height, innerDoor, stone);
  longWall(scene, c.side, x0, x1, u1 - w, u1, floor, height, outerDoor, stone);

  for (const x of [x0, x1 - w]) {
    blockAcross(
      scene,
      c.side,
      x,
      x + w,
      u0 + w,
      u1 - w,
      floor,
      floor + height,
      stone,
    );
  }

  // Roof.
  blockAcross(
    scene,
    c.side,
    x0,
    x1,
    u0,
    u1,
    floor + height,
    floor + height + 1,
    stone,
  );

  // Floor of the part inside the wall, over the courtyard paving.
  blockAcross(
    scene,
    c.side,
    x0 + w,
    x1 - w,
    u0 + w,
    Math.min(u1 - w, t),
    floor,
    floor + 0.05,
    materials.paving,
  );

  if (c.moked) {
    createMokedInterior(scene, materials, c, { x0, x1, u0, u1, floor, height });

    // Middot 1:7: two gates, to the Azarah and to the hel. Reconstruction:
    // they open outward, clear of the ledges inside.
    const sign = sideSign(c.side);
    const thickness = 0.4;

    for (const [door, u, out] of [
      [innerDoor, u0 + thickness / 2, -sign],
      [outerDoor, u1 - thickness / 2, sign],
    ]) {
      createDoubleDoors(scene, materials.gold, {
        x: (x0 + x1) / 2,
        y: floor,
        z: zAt(c.side, u),
        ...door,
        thickness,
        inward: [0, out],
        hours: HOURS.azarahGates,
      });
    }
  }
}

// Middot 1:6: Beit HaMoked was domed, a great house surrounded by stone
// ledges (on which the elders of the priestly family slept), with four
// chambers opening into it like small rooms off a hall: two in the kodesh
// and two in the chol, with the ends of beams (pispasin) dividing between
// them. Sizes are reconstruction.
function createMokedInterior(
  scene,
  materials,
  c,
  { x0, x1, u0, u1, floor, height },
) {
  const w = A.chamberWall;
  const stone = materials.stone;
  const room = 6;
  const roomHeight = 10;
  const t = A.wallThickness;

  // Stone ledges along the long walls.
  for (const [a, b] of [
    [u0 + w, u0 + w + 1],
    [u1 - w - 1, u1 - w],
  ]) {
    blockAcross(
      scene,
      c.side,
      x0 + w + room,
      x1 - w - room,
      a,
      b,
      floor,
      floor + 1,
      materials.carvedStone,
    );
  }

  // Four corner rooms: partitions toward the hall.
  for (const [xa, xb] of [
    [x0 + w, x0 + w + room],
    [x1 - w - room, x1 - w],
  ]) {
    const xWall = xa === x0 + w ? xb : xa - w;

    for (const [ua, ub] of [
      [u0 + w, u0 + w + room],
      [u1 - w - room, u1 - w],
    ]) {
      const uWall = ua === u0 + w ? ub : ua - w;

      // Side wall, and a front wall with a doorway into the hall.
      blockAcross(
        scene,
        c.side,
        xWall,
        xWall + w,
        ua,
        ub,
        floor,
        floor + roomHeight,
        stone,
      );
      longWall(
        scene,
        c.side,
        xa,
        xb,
        uWall,
        uWall + w,
        floor,
        roomHeight,
        { width: 2, height: 5 },
        stone,
      );
    }
  }

  // Pispasin: beam ends along the line of the Azarah wall, between kodesh
  // and chol.
  for (let i = 0; i < 5; i++) {
    const x = x0 + w + room + 1 + i * ((x1 - x0 - 2 * (w + room) - 2) / 4);

    blockAcross(
      scene,
      c.side,
      x - 0.3,
      x + 0.3,
      t / 2 - 0.3,
      t / 2 + 0.3,
      floor + roomHeight + 2,
      floor + roomHeight + 2.6,
      materials.wood,
    );
  }

  // Dome over the hall.
  const radiusX = (x1 - x0) / 2 - w;
  const radiusZ = Math.abs(u1 - u0) / 2 - w;
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(1, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2),
    stone,
  );

  dome.scale.set(radiusX, Math.min(radiusX, radiusZ) * 0.6, radiusZ);
  dome.position.set(
    (x0 + x1) / 2,
    floor + height + 1,
    zAt(c.side, (u0 + u1) / 2),
  );
  dome.castShadow = true;
  dome.receiveShadow = true;
  scene.add(dome);
}

// An upper room on the wall over a gate, carried on the wall and on
// columns at its outer corners (Middot 1:5: "like an exedra, with an
// upper room built over it").
function createUpperRoom(scene, materials, r) {
  const gates = r.side === "north" ? A.northGates : A.southGates;
  const gate = gates.find((g) => g.name === r.gate);
  const x = A.east - gate.fromEast;
  const x0 = x - r.length / 2;
  const x1 = x + r.length / 2;
  const t = A.wallThickness;
  const u0 = -r.inside;
  const u1 = t + r.outside;
  const bottom = A.wallHeight;
  const top = bottom + r.height;
  const stone = materials.stone;
  const w = A.chamberWall;

  // Floor slab, walls and roof.
  blockAcross(scene, r.side, x0, x1, u0, u1, bottom - 1, bottom, stone);
  longWall(
    scene,
    r.side,
    x0,
    x1,
    u0,
    u0 + w,
    bottom,
    r.height,
    { width: 3, height: 5 },
    stone,
  );
  longWall(
    scene,
    r.side,
    x0,
    x1,
    u1 - w,
    u1,
    bottom,
    r.height,
    { width: 3, height: 5 },
    stone,
  );

  for (const xa of [x0, x1 - w]) {
    blockAcross(scene, r.side, xa, xa + w, u0 + w, u1 - w, bottom, top, stone);
  }

  blockAcross(scene, r.side, x0, x1, u0, u1, top, top + 1, stone);

  // Columns under the overhanging corners.
  const floorInside = A.floorLevelAt(gate.fromEast);

  for (const xa of [x0 + 0.6, x1 - 0.6]) {
    for (const [u, from] of [
      [u0 + 0.6, floorInside],
      [u1 - 0.6, -A.foundationHeight],
    ]) {
      const column = new THREE.Mesh(
        new THREE.CylinderGeometry(0.5, 0.55, bottom - 1 - from, 12),
        materials.carvedStone,
      );

      column.position.set(xa, (bottom - 1 + from) / 2, zAt(r.side, u));
      column.castShadow = true;
      column.receiveShadow = true;
      scene.add(column);
    }
  }
}

export function createAzarahChambers(scene, materials) {
  for (const c of A.chambers) createRoom(part(scene, c.id), materials, c);
  for (const r of A.upperRooms)
    createUpperRoom(part(scene, r.id), materials, r);
}
