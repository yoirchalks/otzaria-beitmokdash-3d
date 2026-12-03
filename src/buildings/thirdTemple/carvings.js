import * as THREE from "three";

// 41:18-20: keruvim and palms carved on the walls, a palm between every two
// keruvim. Each keruv has two faces: a man's towards the palm on one side and
// a lion's towards the palm on the other. Reconstruction: the drawing.
const SIZE = 1024;
const AMOT = 8;

export function palm(ctx, x, colour) {
  ctx.strokeStyle = colour;
  ctx.fillStyle = colour;
  ctx.lineCap = "round";

  // The trunk, in rings.
  for (let i = 0; i < 18; i++) {
    const y = 960 - i * 30;
    const half = 26 - i * 0.5;

    ctx.beginPath();
    ctx.ellipse(x, y, half, 13, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  for (let i = 0; i < 11; i++) {
    const angle = -Math.PI * (0.02 + 0.096 * i);
    const tipX = x + Math.cos(angle) * 215;
    const tipY = 420 + Math.sin(angle) * 215 + Math.abs(Math.cos(angle)) * 110;

    ctx.lineWidth = 20;
    ctx.beginPath();
    ctx.moveTo(x, 420);
    ctx.quadraticCurveTo(
      x + Math.cos(angle) * 150,
      420 + Math.sin(angle) * 250,
      tipX,
      tipY,
    );
    ctx.stroke();
  }
}

// A keruv without its face.
export function keruvBody(ctx, x, colour, line) {
  ctx.fillStyle = colour;

  // Wings, folded down at the sides.
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(x + side * 30, 400);
    ctx.quadraticCurveTo(x + side * 230, 250, x + side * 205, 560);
    ctx.quadraticCurveTo(x + side * 190, 760, x + side * 90, 900);
    ctx.quadraticCurveTo(x + side * 110, 600, x + side * 30, 480);
    ctx.fill();

    ctx.strokeStyle = line;
    ctx.lineWidth = 6;

    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(x + side * (70 + i * 30), 420 + i * 12);
      ctx.quadraticCurveTo(
        x + side * (130 + i * 22),
        560,
        x + side * (100 + i * 18),
        800 - i * 40,
      );
      ctx.stroke();
    }
  }

  // The robe.
  ctx.beginPath();
  ctx.moveTo(x - 42, 390);
  ctx.lineTo(x + 42, 390);
  ctx.lineTo(x + 82, 960);
  ctx.lineTo(x - 82, 960);
  ctx.fill();
}

function keruv(ctx, x, colour, line) {
  keruvBody(ctx, x, colour, line);

  // A lion's profile to the left, with its mane.
  ctx.beginPath();
  ctx.arc(x - 24, 320, 66, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(x - 92, 336, 38, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = line;

  for (let i = 0; i < 7; i++) {
    const angle = Math.PI * (0.55 + i * 0.15);

    ctx.beginPath();
    ctx.moveTo(x - 24 + Math.cos(angle) * 38, 320 + Math.sin(angle) * 38);
    ctx.lineTo(x - 24 + Math.cos(angle) * 62, 320 + Math.sin(angle) * 62);
    ctx.stroke();
  }

  // A man's profile to the right.
  ctx.beginPath();
  ctx.ellipse(x + 40, 316, 44, 58, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 78, 300);
  ctx.lineTo(x + 102, 334);
  ctx.lineTo(x + 78, 340);
  ctx.fill();
}

function yechezkelFigures(ctx, colour, line) {
  palm(ctx, SIZE * 0.75, colour);
  keruv(ctx, SIZE * 0.25, colour, line);
}

function draw(figures, background, colour, line, isColour) {
  const canvas = document.createElement("canvas");

  canvas.width = canvas.height = SIZE;

  const ctx = canvas.getContext("2d");

  ctx.fillStyle = background;
  ctx.fillRect(0, 0, SIZE, SIZE);
  figures(ctx, colour, line);

  // Bands between the rows.
  ctx.fillStyle = colour;
  ctx.fillRect(0, 0, SIZE, 14);
  ctx.fillRect(0, SIZE - 14, SIZE, 14);

  const texture = new THREE.CanvasTexture(canvas);

  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = 8;
  if (isColour) texture.colorSpace = THREE.SRGBColorSpace;

  return texture;
}

// `figures` draws one tile, 1024 to a side. The First Temple has its own.
export function createCarvedGold(figures = yechezkelFigures) {
  const material = new THREE.MeshStandardMaterial({
    map: draw(figures, "#c99a3a", "#f0cd6c", "#a87a26", true),
    bumpMap: draw(figures, "#303030", "#e0e0e0", "#707070", false),
    bumpScale: 2,
    metalness: 0.95,
    roughness: 0.3,
    envMapIntensity: 1.5,
  });

  material.userData.tileWidth = material.userData.tileHeight = AMOT;

  return material;
}
