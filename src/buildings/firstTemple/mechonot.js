import * as THREE from "three";
import { part } from "../../layout/placement.js";
import { lion } from "../heichal/parochetArt.js";
import { drawLayers } from "../heichal/weaving.js";
import { createBasin } from "../kiyor/index.js";
import { add, rod } from "../mishkan/shapes.js";
import { keruv } from "./carvings.js";
import { KIYOR, LEVELS, MECHONOT as M } from "./dimensions.js";
import { waterMaterial } from "./yam.js";

const half = M.side / 2;
const LIGHT = "#e2a962";
const DARK = "#5f3a1a";

// The parochet's lion in shades of copper.
function inCopper(layers) {
  const shade = (colour) => {
    const c = new THREE.Color(colour);
    const t = c.r * 0.3 + c.g * 0.6 + c.b * 0.1;
    const copper = new THREE.Color(DARK).lerp(
      new THREE.Color(LIGHT),
      Math.min(1, t * 1.3),
    );

    return `#${copper.getHexString()}`;
  };

  return layers.map((layer) => {
    const copy = { ...layer };

    for (const key of ["fill", "stroke", "color"]) {
      if (layer[key]) copy[key] = shade(layer[key]);
    }

    if (layer.layers) copy.layers = inCopper(layer.layers);

    return copy;
  });
}

function ox(ctx) {
  ctx.fillStyle = ctx.strokeStyle = LIGHT;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.ellipse(480, 500, 300, 165, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(720, 400, 150, 130, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(860, 400, 115, 68, 0.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 62;

  for (const x of [270, 370, 610, 700]) {
    ctx.beginPath();
    ctx.moveTo(x, 560);
    ctx.lineTo(x, 850);
    ctx.stroke();
  }

  ctx.lineWidth = 26;
  ctx.beginPath();
  ctx.moveTo(810, 330);
  ctx.quadraticCurveTo(900, 290, 880, 180);
  ctx.moveTo(195, 440);
  ctx.quadraticCurveTo(110, 520, 140, 720);
  ctx.stroke();
}

// 7:28-29: lions, oxen and keruvim on the panels. Reconstruction: the drawing
// and their order.
function panelMaterial(copper) {
  const size = 384;
  const canvas = document.createElement("canvas");

  canvas.width = size * 3;
  canvas.height = size;

  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#8f5c2c";
  ctx.fillRect(0, 0, canvas.width, size);

  [
    () => drawLayers(ctx, inCopper(lion())),
    () => ox(ctx),
    () => keruv(ctx, 500, LIGHT, DARK),
  ].forEach((draw, i) => {
    ctx.save();
    ctx.translate(i * size + size * 0.1, size * 0.1);
    ctx.scale((size * 0.8) / 1000, (size * 0.8) / 1000);
    draw();
    ctx.restore();

    ctx.strokeStyle = LIGHT;
    ctx.lineWidth = 12;
    ctx.strokeRect(i * size + 6, 6, size - 12, size - 12);
  });

  const map = new THREE.CanvasTexture(canvas);

  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;

  const material = copper.clone();

  material.map = map;

  return material;
}

// 7:32-33; Rashi: like the wheels of the Merkavah, a wheel within a wheel.
function createWheel(parent, copper, x, z) {
  const r = M.wheel;
  const rim = new THREE.TorusGeometry(r - 0.07, 0.07, 8, 28);

  for (const turn of [0, Math.PI / 2]) {
    const wheel = new THREE.Group();

    wheel.position.set(x, r, z);
    wheel.rotation.y = turn;
    parent.add(wheel);
    add(wheel, rim, copper, 0, 0, 0);

    for (let i = 0; i < 4; i++) {
      const angle = (i * Math.PI) / 4;
      const end = [Math.cos(angle) * (r - 0.1), Math.sin(angle) * (r - 0.1), 0];

      rod(wheel, end.map((v) => -v), end, 0.035, copper);
    }
  }

  add(parent, new THREE.SphereGeometry(0.16, 12, 10), copper, x, r, z);
}

// Rashi 7:27-35: the body to the wheels' height, a round collar of half an
// amah on it, and the basin's stand an amah above that.
function createMechonah(parent, copper, panel) {
  const bodyTop = 2 * M.wheel;
  const body = half - 0.25;

  for (const x of [-half, half]) {
    for (const z of [-half, half]) createWheel(parent, copper, x, z);

    // The wheels' axles.
    rod(parent, [x, M.wheel, -half], [x, M.wheel, half], 0.08, copper);
    rod(parent, [-half, M.wheel, x], [half, M.wheel, x], 0.08, copper);
  }

  // The panels, one to each side, between the corners' wheels.
  const face = new THREE.PlaneGeometry(2 * body - 1, bodyTop - 0.45);

  add(
    parent,
    new THREE.BoxGeometry(2 * body, bodyTop - 0.35, 2 * body),
    copper,
    0,
    (bodyTop + 0.35) / 2,
    0,
  );

  for (let i = 0; i < 4; i++) {
    const angle = (i * Math.PI) / 2;

    add(
      parent,
      face,
      panel,
      Math.sin(angle) * (body + 0.01),
      (bodyTop + 0.35) / 2,
      Math.cos(angle) * (body + 0.01),
    ).rotation.y = angle;
  }

  add(
    parent,
    new THREE.CylinderGeometry(0.9, 0.9, 0.5, 32),
    copper,
    0,
    bodyTop + 0.25,
    0,
  );

  // The stand: square, with a shoulder at each corner to hold the basin.
  const stand = new THREE.CylinderGeometry(1.5, 1, 1, 4);

  stand.rotateY(Math.PI / 4);
  add(parent, stand, copper, 0, bodyTop + 1, 0);

  const basinY = bodyTop + 1.5;

  for (const x of [-1, 1]) {
    for (const z of [-1, 1]) {
      rod(
        parent,
        [x * 0.95, basinY - 0.2, z * 0.95],
        [x * 1.28, basinY + 0.6, z * 1.28],
        0.12,
        copper,
      );
    }
  }

  // 7:38: four amot across.
  const r = M.basinRadius;
  const d = M.basinHeight;

  add(
    parent,
    new THREE.LatheGeometry(
      [
        [0, 0],
        [0.9, 0],
        [1.7, d * 0.5],
        [r, d],
        [r - 0.1, d],
        [1.6, d * 0.5],
        [0.8, 0.1],
        [0, 0.1],
      ].map(([x, y]) => new THREE.Vector2(x, y)),
      40,
    ),
    copper,
    0,
    basinY,
    0,
  );

  const water = add(
    parent,
    new THREE.CircleGeometry(r - 0.2, 40),
    waterMaterial,
    0,
    basinY + d * 0.85,
    0,
  );

  water.rotation.x = -Math.PI / 2;
  water.castShadow = false;
}

export function createMechonot(scene, materials) {
  const mechonot = part(scene, "firstMechonot");
  const panel = panelMaterial(materials.copper);

  for (const z of M.z) {
    for (const side of [-1, 1]) {
      const mechonah = new THREE.Group();

      mechonah.position.set(M.x, LEVELS.inner, side * z);
      mechonot.add(mechonah);
      createMechonah(mechonah, materials.copper, panel);
    }
  }

  // Moshe's, with the two spigots it had then (Yoma 3:10).
  const kiyor = part(scene, "firstKiyor");

  kiyor.position.set(KIYOR.x, LEVELS.inner, KIYOR.z);
  createBasin(kiyor, materials, 2);
}
