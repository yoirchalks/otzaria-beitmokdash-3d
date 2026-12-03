import * as THREE from "three";
import { THREAD, eagle, lion } from "../heichal/parochetArt.js";
import {
  borderTexture,
  cloth,
  fieldTexture,
  weaveMaps,
} from "../heichal/weaving.js";

// Pixels per texture tile.
const SIZE = 512;

function seeded(seed) {
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

// A matte material from a drawn tile, `tile` amot wide and high. `draw` must
// keep to the tile's edges or wrap around them.
function drawn(tile, background, draw, roughness = 0.95) {
  const canvas = document.createElement("canvas");

  canvas.width = canvas.height = SIZE;

  const ctx = canvas.getContext("2d");

  ctx.fillStyle = background;
  ctx.fillRect(0, 0, SIZE, SIZE);
  draw(ctx);

  const map = new THREE.CanvasTexture(canvas);

  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 8;

  const material = new THREE.MeshStandardMaterial({ map, roughness });

  material.userData.tileWidth = tile;
  material.userData.tileHeight = tile;

  return material;
}

// Rashi, Shemot 27:9: plaited like a ship's sails, full of holes, not woven.
function drawPlait(ctx) {
  const cell = SIZE / 32;

  for (let row = 0; row < 32; row++) {
    for (let col = 0; col < 32; col++) {
      const x = col * cell;
      const y = row * cell;

      ctx.fillStyle = (row + col) % 2 ? "#f4efe2" : "#e2dac8";
      ctx.fillRect(x, y, cell, cell);
      ctx.fillStyle = "#a89c84";
      ctx.fillRect(x + cell * 0.38, y + cell * 0.38, cell / 4, cell / 4);
    }
  }
}

// Spun goat hair: dark strands down the cloth.
function drawHair(ctx) {
  const random = seeded(19);

  for (let i = 0; i < 9000; i++) {
    const tone = 40 + random() * 70;

    ctx.fillStyle = `rgba(${tone}, ${tone * 0.85}, ${tone * 0.7}, 0.35)`;
    ctx.fillRect(random() * SIZE, random() * SIZE, 1.5, 20 + random() * 60);
  }

  // The seam between one curtain and the next.
  ctx.fillStyle = "#261c14";
  ctx.fillRect(0, 0, 3, SIZE);
  ctx.fillRect(SIZE - 3, 0, 3, SIZE);
}

// Skins sewn together, each in a colour of its own.
function drawSkins(colours, seed) {
  return (ctx) => {
    const random = seeded(seed);
    const cell = SIZE / 4;

    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 4; col++) {
        const x = col * cell;
        const y = row * cell;

        ctx.fillStyle = colours[Math.floor(random() * colours.length)];
        ctx.fillRect(x, y, cell, cell);

        for (let i = 0; i < 140; i++) {
          ctx.fillStyle = colours[Math.floor(random() * colours.length)];
          ctx.globalAlpha = 0.35;
          ctx.fillRect(
            x + random() * (cell - 8),
            y + random() * (cell - 12),
            3 + random() * 5,
            4 + random() * 8,
          );
        }

        ctx.globalAlpha = 1;
        ctx.strokeStyle = "#3a2419";
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, cell, cell);
      }
    }
  };
}

// The shared materials, with those only the Mishkan uses.
export function createMishkanMaterials(materials) {
  const weave = weaveMaps();
  const woven = (figure, seed, width, height) => {
    const material = cloth(fieldTexture(figure, seed, width, height), weave);

    // UVs in amot, which the woven textures expect.
    material.userData.tileWidth = material.userData.tileHeight = 1;

    return material;
  };

  return {
    ...materials,

    // A lion and an eagle to every four amot, the width of a curtain.
    lionCloth: woven(lion(), 3, 4, 4),
    eagleCloth: woven(eagle(), 5, 4, 4),
    // Smaller, for the five-amah-high screen of the court.
    gateCloth: woven(lion(), 9, 3, 3),
    border: cloth(borderTexture(), weave),

    plaitedLinen: drawn(2, "#ece5d4", drawPlait),
    goatHair: drawn(4, "#4a3b2e", drawHair),
    ramSkin: drawn(8, "#8e2f22", drawSkins(["#8e2f22", "#9c3728", "#7f281d"], 3)),
    // Shabbat 28a: of many colours.
    tachash: drawn(
      8,
      "#5c6f8a",
      drawSkins(["#4c6a8c", "#a5763a", "#7a4a6d", "#55764f", "#b79a5a"], 8),
    ),

    silver: new THREE.MeshStandardMaterial({
      color: 0xd5d8dc,
      metalness: 0.95,
      roughness: 0.3,
    }),
    acacia: new THREE.MeshStandardMaterial({ color: 0x9a6b3f, roughness: 0.8 }),
    techelet: new THREE.MeshStandardMaterial({
      color: THREAD.techelet,
      roughness: 0.9,
    }),
    cord: new THREE.MeshStandardMaterial({ color: 0xc9b68e, roughness: 1 }),
  };
}
