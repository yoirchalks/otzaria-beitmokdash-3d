import * as THREE from "three";
import { createStoneTextures, randomGenerator } from "../../materials.js";
import { cutGems, gemMaterial, lozenge, octagon, shine } from "./gems.js";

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

function canvasOf(colour, size = SIZE) {
  const canvas = document.createElement("canvas");

  canvas.width = canvas.height = size;

  const ctx = canvas.getContext("2d");

  ctx.fillStyle = colour;
  ctx.fillRect(0, 0, size, size);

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

// A floor of great stones, with small ones set between their corners.
// Malbim, Yeshayahu 54:12: the stones of all the tribes are in the building.
// Reconstruction: their colours, and the pattern.
function gemFloor({ colours, between, joint, glow }) {
  const side = 512;
  const stones = colours.flatMap((colour, i) => {
    const x = (i % 4) * side;
    const y = Math.floor(i / 4) * side;

    return [
      {
        outline: octagon(x + side / 2, y + side / 2, side - 28, side - 28, 132),
        colour,
      },
      { outline: lozenge(x, y, 122), colour: between },
    ];
  });

  return gemMaterial(
    cutGems({
      width: 4 * side,
      height: 3 * side,
      joint,
      stones,
      tilt: 0.22,
      seed: 12,
    }),
    { tile: [24, 18], glow },
  );
}

// Rows of cut stones of one kind, each `size` amot.
function gemWall({ colour, joint, size, columns, rows, shift = 0, ...rest }) {
  const [w, h] = [1024 / columns, 1024 / rows];
  const random = randomGenerator(columns * 10 + rows);
  const stones = Array.from({ length: columns * rows }, (_, i) => {
    const row = Math.floor(i / columns);
    const deep = 0.8 + random() * 0.4;

    return {
      outline: octagon(
        ((i % columns) + 0.5 + (row % 2) * shift) * w,
        (row + 0.5) * h,
        w - 8,
        h - 8,
        Math.min(w, h) * 0.2,
      ),
      colour: colour.map((c) => c * deep),
    };
  });

  return gemMaterial(
    cutGems({ width: 1024, height: 1024, joint, stones, tilt: 0.45, seed: 8 }),
    { tile: [columns * size[0], rows * size[1]], ...rest },
  );
}

// The colours of mother-of-pearl turn with the angle of sight: rose, gold,
// green and lavender over the white.
const NACRE = /* glsl */ `
  #include <normal_fragment_maps>
  {
    float facing = saturate( dot( normalize( vViewPosition ), normal ) );
    float drift = dot( mapN.xy, vec2( 1.1, 0.8 ) );
    vec3 play = cos( 6.2832 * ( facing * 1.5 + drift + vec3( 0.0, 0.36, 0.68 ) ) );

    diffuseColor.rgb *= vec3( 0.9, 0.87, 0.88 ) + 0.13 * play;
    // A soft light from within, at the rim of each swell.
    totalEmissiveRadiance *= diffuseColor.rgb * ( 0.6 + 1.2 * pow( 1.0 - facing, 2.0 ) );
  }
`;

// One pearl, without a joint. Its face swells gently, as a flat one has no
// lustre.
function createPearl() {
  const size = 512;
  const ctx = canvasOf("rgb(128,128,255)", size);
  const pixels = ctx.getImageData(0, 0, size, size);
  const turn = (Math.PI * 2) / size;

  for (let i = 0; i < size * size; i++) {
    const x = (i % size) * turn;
    const y = Math.floor(i / size) * turn;
    // Slopes of a sum of waves, each whole over the tile.
    const a = Math.cos(2 * x + y + Math.sin(y)) * 0.13;
    const b = Math.cos(x - 3 * y + Math.sin(2 * x)) * 0.1;
    const c = Math.cos(4 * x + 3 * y) * 0.04;

    pixels.data[i * 4] = 128 + 127 * (a + b * 0.4 + c);
    pixels.data[i * 4 + 1] = 128 + 127 * (a * 0.5 - b + c);
    pixels.data[i * 4 + 2] = 250;
  }

  ctx.putImageData(pixels, 0, 0);

  const normalMap = texture(ctx.canvas);

  normalMap.colorSpace = THREE.NoColorSpace;

  const material = new THREE.MeshPhysicalMaterial({
    color: 0xfffaf3,
    normalMap,
    emissive: 0xffffff,
    emissiveIntensity: 0.16,
    metalness: 0.3,
    roughness: 0.32,
    clearcoat: 0.9,
    clearcoatRoughness: 0.14,
    clearcoatNormalMap: normalMap,
  });

  material.userData.tileWidth = material.userData.tileHeight = 40;
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <normal_fragment_maps>",
      NACRE,
    );
  };

  return shine(material, 2.2);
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
    sapphire: gemWall({
      colour: [8, 58, 215],
      joint: "#050d33",
      size: [4, 2],
      columns: 4,
      rows: 4,
      shift: 0.5,
      glow: 0.3,
      depth: 0.8,
      clearcoat: 1,
      clearcoatRoughness: 0,
    }),
    columnMarble: createColumnMarble(),

    azarahPaving: gemFloor({
      colours: [
        [190, 22, 40],
        [40, 160, 80],
        [235, 170, 40],
        [30, 165, 175],
        [30, 70, 200],
        [215, 230, 245],
        [225, 95, 30],
        [120, 135, 165],
        [135, 55, 185],
        [95, 190, 220],
        [55, 45, 75],
        [60, 125, 75],
      ],
      between: [245, 235, 215],
      joint: "#e9dfc9",
      glow: 0.08,
    }),
    courtPaving: gemFloor({
      colours: [
        [225, 180, 185],
        [185, 215, 190],
        [235, 215, 170],
        [180, 210, 225],
        [240, 232, 220],
        [205, 190, 225],
        [235, 200, 170],
        [195, 220, 215],
        [240, 225, 200],
        [190, 200, 225],
        [230, 190, 200],
        [210, 220, 185],
      ],
      between: [165, 130, 190],
      joint: "#e9dfc9",
      glow: 0.03,
    }),

    pearl: createPearl(),
    // "Burning like torches" (Rashi, Yeshayahu 54:12). Eight stones over a
    // gate's opening.
    ekdach: gemWall({
      colour: [225, 22, 18],
      joint: "#3d0503",
      size: [5 / 3, 2],
      columns: 2,
      rows: 2,
      glow: 0.6,
    }),
    kadkod: gemWall({
      colour: [70, 215, 160],
      joint: "#0d4a35",
      size: [1, 1.2],
      columns: 2,
      rows: 2,
      glow: 0.8,
      depth: 0.2,
      transparent: true,
      opacity: 0.88,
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
