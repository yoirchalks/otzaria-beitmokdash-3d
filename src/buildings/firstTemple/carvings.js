import { createCarvedGold, keruvBody, palm } from "../thirdTemple/carvings.js";

// 6:18, 6:29; Rashi: keruvim, palms, and cords of flowers. Reconstruction: the
// drawing, and the keruvim without features.
export function keruv(ctx, x, colour, line) {
  keruvBody(ctx, x, colour, line);
  ctx.beginPath();
  ctx.arc(x, 316, 62, 0, Math.PI * 2);
  ctx.fill();
}

function flower(ctx, x, y, colour, line) {
  ctx.fillStyle = colour;

  for (let i = 0; i < 6; i++) {
    const angle = (i * Math.PI) / 3;

    ctx.beginPath();
    ctx.ellipse(
      x + Math.cos(angle) * 24,
      y + Math.sin(angle) * 24,
      22,
      12,
      angle,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }

  ctx.fillStyle = line;
  ctx.beginPath();
  ctx.arc(x, y, 9, 0, Math.PI * 2);
  ctx.fill();
}

function figures(ctx, colour, line) {
  palm(ctx, 768, colour);
  keruv(ctx, 256, colour, line);

  // The cord, hanging from flower to flower.
  ctx.strokeStyle = colour;
  ctx.lineWidth = 9;

  for (let x = 0; x < 1024; x += 128) {
    ctx.beginPath();
    ctx.moveTo(x, 75);
    ctx.quadraticCurveTo(x + 64, 165, x + 128, 75);
    ctx.stroke();
  }

  for (let x = 0; x <= 1024; x += 128) flower(ctx, x, 75, colour, line);
}

export const createCarvings = () => createCarvedGold(figures);
