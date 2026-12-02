import * as THREE from "three";
import { HEICHAL as H } from "./dimensions.js";

const TILE = 256;
// Reconstruction: each figure fills a square of four amot.
const FIGURE_SIZE = 4;
const COLOURS = ["#2b3f8f", "#6b2357", "#a3242b", "#e9e2cf"];
const THREAD = "#d8b25a";
const OUTLINE = "#3a2a12";

// Woven in techelet, argaman, tola'at shani and shesh (Shemot 26:31). The
// ground is a reconstruction: fine stripes of the four colours.
function drawGround(ctx, width, height) {
  for (let y = 0; y < height; y += 4) {
    ctx.fillStyle = COLOURS[(y / 4) % COLOURS.length];
    ctx.fillRect(0, y, width, 4);
  }

  // A faint vertical weave.
  ctx.save();
  ctx.globalAlpha = 0.18;
  ctx.fillStyle = "#000";

  for (let x = 0; x < width; x += 2) ctx.fillRect(x, 0, 1, height);

  ctx.restore();
}

function finish(ctx) {
  ctx.fillStyle = THREAD;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = OUTLINE;
  ctx.stroke();
}

// A lion walking, in profile.
function drawLion(ctx) {
  // Tail, ending in a tuft.
  ctx.beginPath();
  ctx.moveTo(72, 132);
  ctx.quadraticCurveTo(30, 130, 42, 84);
  ctx.lineWidth = 9;
  ctx.strokeStyle = OUTLINE;
  ctx.stroke();
  ctx.lineWidth = 5;
  ctx.strokeStyle = THREAD;
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(44, 80, 9, 12, -0.3, 0, Math.PI * 2);
  finish(ctx);

  // Legs.
  for (const [x, lean] of [
    [78, -6],
    [98, 4],
    [150, -4],
    [170, 6],
  ]) {
    ctx.beginPath();
    ctx.moveTo(x, 145);
    ctx.lineTo(x + 16, 145);
    ctx.lineTo(x + 16 + lean, 200);
    ctx.lineTo(x + lean - 4, 206);
    ctx.lineTo(x + lean - 4, 198);
    ctx.closePath();
    finish(ctx);
  }

  // Body.
  ctx.beginPath();
  ctx.ellipse(125, 135, 62, 26, 0, 0, Math.PI * 2);
  finish(ctx);

  // Mane, a ring of points around the head.
  ctx.beginPath();

  for (let i = 0; i <= 24; i++) {
    const angle = (i / 24) * Math.PI * 2;
    const r = i % 2 === 0 ? 36 : 26;
    const x = 186 + Math.cos(angle) * r;
    const y = 108 + Math.sin(angle) * r;

    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }

  finish(ctx);

  // Head and muzzle.
  ctx.beginPath();
  ctx.arc(192, 108, 18, 0, Math.PI * 2);
  finish(ctx);
  ctx.beginPath();
  ctx.ellipse(210, 116, 10, 8, 0, 0, Math.PI * 2);
  finish(ctx);

  // Eye and ear.
  ctx.fillStyle = OUTLINE;
  ctx.beginPath();
  ctx.arc(198, 102, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(182, 92);
  ctx.lineTo(178, 80);
  ctx.lineTo(190, 88);
  ctx.closePath();
  finish(ctx);
}

// An eagle with its wings spread, seen from the front, head turned.
function drawEagle(ctx) {
  // Wings, each ending in a row of feathers.
  for (const side of [-1, 1]) {
    const x = (dx) => 128 + side * dx;

    ctx.beginPath();
    ctx.moveTo(x(12), 108);
    ctx.quadraticCurveTo(x(60), 70, x(112), 52);

    for (let i = 0; i < 6; i++) {
      const outer = 112 - i * 15;
      const y = 70 + i * 16;

      ctx.lineTo(x(outer - 4), y + 14);
      ctx.lineTo(x(outer - 12), y + 6);
    }

    ctx.lineTo(x(14), 150);
    ctx.closePath();
    finish(ctx);

    // Feather lines.
    ctx.beginPath();

    for (let i = 1; i < 5; i++) {
      ctx.moveTo(x(24), 112 + i * 7);
      ctx.lineTo(x(100 - i * 14), 66 + i * 16);
    }

    ctx.lineWidth = 2;
    ctx.strokeStyle = OUTLINE;
    ctx.stroke();
  }

  // Tail, a fan.
  ctx.beginPath();
  ctx.moveTo(114, 168);
  ctx.lineTo(142, 168);
  ctx.lineTo(160, 214);
  ctx.lineTo(128, 206);
  ctx.lineTo(96, 214);
  ctx.closePath();
  finish(ctx);

  // Talons.
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(128 + side * 8, 170);
    ctx.lineTo(128 + side * 20, 192);
    ctx.lineTo(128 + side * 10, 192);
    ctx.closePath();
    finish(ctx);
  }

  // Body.
  ctx.beginPath();
  ctx.ellipse(128, 132, 18, 42, 0, 0, Math.PI * 2);
  finish(ctx);

  // Head in profile, with a hooked beak.
  ctx.beginPath();
  ctx.arc(130, 80, 15, 0, Math.PI * 2);
  finish(ctx);
  ctx.beginPath();
  ctx.moveTo(142, 74);
  ctx.quadraticCurveTo(160, 76, 156, 92);
  ctx.lineTo(142, 86);
  ctx.closePath();
  finish(ctx);
  ctx.fillStyle = OUTLINE;
  ctx.beginPath();
  ctx.arc(136, 76, 3, 0, Math.PI * 2);
  ctx.fill();
}

function texture(canvas, repeatX, repeatY) {
  const map = new THREE.CanvasTexture(canvas);

  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(repeatX, repeatY);
  map.anisotropy = 8;

  return map;
}

// One face of the curtain: the woven ground with a figure repeated on it.
function createFaceMaterial(drawFigure, width, height) {
  const canvas = document.createElement("canvas");

  canvas.width = TILE;
  canvas.height = TILE;

  const ctx = canvas.getContext("2d");

  drawGround(ctx, TILE, TILE);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  drawFigure(ctx);

  return new THREE.MeshStandardMaterial({
    map: texture(canvas, width / FIGURE_SIZE, height / FIGURE_SIZE),
    roughness: 0.95,
  });
}

function createPlainMaterial() {
  const canvas = document.createElement("canvas");

  canvas.width = 64;
  canvas.height = 256;
  drawGround(canvas.getContext("2d"), 64, 256);

  return new THREE.MeshStandardMaterial({
    map: texture(canvas, 4, 6),
    roughness: 0.95,
  });
}

// Yoma 5:1; Rambam, Beit HaBechirah 4:2: in the Second Temple there was no
// wall at the amah traksin, but two curtains an amah apart. The outer was
// held open at the south and the inner at the north: the Kohen Gadol went
// in at the south, walked north between them, and entered the Kodesh
// HaKodashim at the north. Shekalim 8:5: a handbreadth thick.
//
// Shemot 26:31: "ma'aseh choshev, keruvim". Yoma 72b: choshev is woven
// work, so a different figure on each face; Rashi (Shemot 26:1): a lion on
// one face and an eagle on the other.
export function createParochot(scene) {
  const thickness = 1 / 6;
  // Reconstruction: how wide each curtain is held open.
  const opening = 2;
  const width = H.interiorWidth - opening;
  const height = H.interiorHeight;

  const plain = createPlainMaterial();
  const lion = createFaceMaterial(drawLion, width, height);
  const eagle = createFaceMaterial(drawEagle, width, height);
  const geometry = new THREE.BoxGeometry(thickness, height, width);
  // Rolled-back edge at each opening.
  const roll = new THREE.CylinderGeometry(
    thickness * 0.9,
    thickness * 0.9,
    height,
    10,
  );

  // Reconstruction: the lion faces east (toward the Heichal) on both.
  // BoxGeometry faces: +x, -x, +y, -y, +z, -z.
  const faces = [lion, eagle, plain, plain, plain, plain];

  const curtains = [
    // Outer: on the Heichal side of the amah, open at the south (-z).
    { x: H.heichalWest + thickness / 2, openSide: -1 },
    // Inner: on the Kodesh HaKodashim side, open at the north (+z).
    { x: H.kodeshEast - thickness / 2, openSide: 1 },
  ];

  for (const { x, openSide } of curtains) {
    const curtain = new THREE.Mesh(geometry, faces);
    const edge = openSide * (H.interiorWidth / 2 - opening);

    curtain.position.set(x, height / 2, -openSide * (opening / 2));
    curtain.castShadow = true;
    curtain.receiveShadow = true;
    scene.add(curtain);

    const gathered = new THREE.Mesh(roll, plain);

    gathered.position.set(x, height / 2, edge);
    gathered.castShadow = true;
    scene.add(gathered);
  }
}
