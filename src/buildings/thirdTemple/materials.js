import * as THREE from "three";
import { createStoneTextures, randomGenerator } from "../../materials.js";

// The Third Temple's own materials, over the shared ones. What each is taken
// from is in info/thirdTemple.js. Inside the courts everything is of stone or
// metal: the cedar and the gold overlay are only within the House (TYT 21).
const SIZE = 1024;

function texture(canvas) {
  const map = new THREE.CanvasTexture(canvas);

  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 8;
  map.colorSpace = THREE.SRGBColorSpace;

  return map;
}

function canvasOf(colour) {
  const canvas = document.createElement("canvas");

  canvas.width = canvas.height = SIZE;

  const ctx = canvas.getContext("2d");

  ctx.fillStyle = colour;
  ctx.fillRect(0, 0, SIZE, SIZE);

  return ctx;
}

// Wandering veins, drawn again past each edge to keep the texture seamless.
function drawVeins(ctx, colour, count, seed) {
  const random = randomGenerator(seed);

  ctx.strokeStyle = colour;

  for (let i = 0; i < count; i++) {
    const points = [[random() * SIZE, random() * SIZE]];
    const angle = 0.5 + random() * 0.7;

    for (let k = 0; k < 9; k++) {
      const [x, y] = points[k];
      const turn = angle + (random() - 0.5) * 1.5;

      points.push([x + Math.cos(turn) * 50, y + Math.sin(turn) * 50]);
    }

    ctx.lineWidth = 0.8 + random() * 2.4;

    for (const dx of [-SIZE, 0, SIZE]) {
      for (const dy of [-SIZE, 0, SIZE]) {
        ctx.beginPath();
        points.forEach(([x, y]) => ctx.lineTo(x + dx, y + dy));
        ctx.stroke();
      }
    }
  }
}

// Courses of cut stone, veined.
function ashlar({ seed, baseColor, mortar, vein, veins, roughness }) {
  const textures = createStoneTextures({ seed, baseColor, mortar });

  drawVeins(textures.map.image.getContext("2d"), vein, veins, seed);

  const material = new THREE.MeshStandardMaterial({
    ...textures,
    roughness,
    bumpScale: 0.08,
  });

  material.userData.tileWidth = 16;
  material.userData.tileHeight = 8;

  return material;
}

// Square slabs, each with a lozenge of another stone set in it.
function inlaid({ field, border, stones, roughness }) {
  const ctx = canvasOf(field);
  const random = randomGenerator(31);
  const side = SIZE / 4;

  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      const x = (col + 0.5) * side;
      const y = (row + 0.5) * side;
      const lozenge = (half, colour) => {
        ctx.fillStyle = colour;
        ctx.beginPath();
        ctx.moveTo(x, y - half);
        ctx.lineTo(x + half, y);
        ctx.lineTo(x, y + half);
        ctx.lineTo(x - half, y);
        ctx.fill();
      };

      ctx.fillStyle = `rgba(255,255,255,${random() * 0.12})`;
      ctx.fillRect(x - side / 2, y - side / 2, side, side);
      ctx.strokeStyle = border;
      ctx.lineWidth = 12;
      ctx.strokeRect(x - side / 2 + 14, y - side / 2 + 14, side - 28, side - 28);

      lozenge(92, border);
      lozenge(82, stones[(row + col) % 4]);
      lozenge(36, field);
      lozenge(28, stones[(row + col + 2) % 4]);

      // The joints.
      ctx.strokeStyle = "rgba(70,60,45,0.5)";
      ctx.lineWidth = 3;
      ctx.strokeRect(x - side / 2, y - side / 2, side, side);
    }
  }

  drawVeins(ctx, "rgba(255,255,255,0.14)", 60, 9);

  const material = new THREE.MeshStandardMaterial({
    map: texture(ctx.canvas),
    roughness,
  });

  material.userData.tileWidth = material.userData.tileHeight = 32;

  return material;
}

function createColumnMarble() {
  const ctx = canvasOf("#5f8573");

  drawVeins(ctx, "rgba(225,238,228,0.4)", 90, 17);
  drawVeins(ctx, "rgba(25,55,42,0.4)", 90, 18);

  const map = texture(ctx.canvas);

  map.repeat.set(1, 4);

  return new THREE.MeshStandardMaterial({ map, roughness: 0.3 });
}

function createCedar() {
  const ctx = canvasOf("#8f5230");
  const random = randomGenerator(5);

  for (let i = 0; i < 700; i++) {
    ctx.fillStyle =
      random() > 0.5 ? "rgba(60,25,10,0.16)" : "rgba(225,155,100,0.13)";
    ctx.fillRect(0, random() * SIZE, SIZE, 1 + random() * 5);
  }

  return new THREE.MeshStandardMaterial({
    map: texture(ctx.canvas),
    roughness: 0.7,
  });
}

export function createPalette(materials) {
  return {
    ...materials,
    wood: createCedar(),

    marble: ashlar({
      seed: 61,
      baseColor: [232, 227, 218],
      mortar: "#bdb5a6",
      vein: "rgba(120,125,140,0.28)",
      veins: 45,
      roughness: 0.5,
    }),
    rose: ashlar({
      seed: 62,
      baseColor: [208, 166, 146],
      mortar: "#94705f",
      vein: "rgba(250,232,220,0.3)",
      veins: 45,
      roughness: 0.6,
    }),
    sapphire: ashlar({
      seed: 63,
      baseColor: [42, 72, 138],
      mortar: "#1b2c58",
      vein: "rgba(222,190,110,0.4)",
      veins: 30,
      roughness: 0.3,
    }),
    columnMarble: createColumnMarble(),

    azarahPaving: inlaid({
      field: "#dccfb4",
      border: "#b08a4a",
      stones: ["#2d4f8f", "#2f7a5c", "#9c3b2e", "#7a4a86"],
      roughness: 0.35,
    }),
    courtPaving: inlaid({
      field: "#d8ccb5",
      border: "#c0ae8c",
      stones: ["#8fa3ad", "#c2a08c", "#9fae95", "#c4b07e"],
      roughness: 0.55,
    }),

    pearl: new THREE.MeshPhysicalMaterial({
      color: 0xf3ebe2,
      roughness: 0.22,
      clearcoat: 0.7,
      clearcoatRoughness: 0.2,
      iridescence: 0.8,
      iridescenceIOR: 1.5,
      envMapIntensity: 1.3,
    }),
    // "Burning like torches" (Rashi, Yeshayahu 54:12).
    ekdach: new THREE.MeshStandardMaterial({
      color: 0xa32014,
      emissive: 0x6a1206,
      emissiveIntensity: 0.6,
      roughness: 0.18,
      envMapIntensity: 1.4,
    }),
    kadkod: new THREE.MeshStandardMaterial({
      color: 0x63c7a4,
      emissive: 0x2c8d6c,
      emissiveIntensity: 0.6,
      roughness: 0.1,
      transparent: true,
      opacity: 0.8,
    }),

    meadow: new THREE.MeshStandardMaterial({ color: 0x9aa863, roughness: 1 }),
    hills: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }),
    water: new THREE.MeshStandardMaterial({
      color: 0x2f86a3,
      roughness: 0.1,
      metalness: 0.15,
      // It lies just over the floors.
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -4,
    }),
  };
}
