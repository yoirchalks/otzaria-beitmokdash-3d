import * as THREE from "three";

// Seeded random generator.
// The textures remain identical on every launch.
export function randomGenerator(seed) {
  return function () {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function createCanvas(size = 1024) {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  return canvas;
}

function canvasTexture(canvas, isColor = true) {
  const texture = new THREE.CanvasTexture(canvas);

  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;

  texture.anisotropy = 8;

  if (isColor) {
    texture.colorSpace = THREE.SRGBColorSpace;
  }

  return texture;
}

// ============================================
// PROCEDURAL STONE TEXTURE
// ============================================

export function createStoneTextures({
  seed = 42,
  columns = 2,
  rows = 4,
  drafted = true,
  baseColor = [205, 190, 164],
  mortar = "#8e8170",
} = {}) {
  const size = 1024;
  const random = randomGenerator(seed);

  const colorCanvas = createCanvas(size);
  const bumpCanvas = createCanvas(size);

  const ctx = colorCanvas.getContext("2d");
  const bump = bumpCanvas.getContext("2d");

  const blockWidth = size / columns;
  const blockHeight = size / rows;

  ctx.fillStyle = mortar;
  ctx.fillRect(0, 0, size, size);

  bump.fillStyle = "#303030";
  bump.fillRect(0, 0, size, size);

  for (let row = 0; row < rows; row++) {
    const offset = drafted && row % 2 === 1 ? blockWidth / 2 : 0;

    for (let col = 0; col < columns; col++) {
      const originalX = col * blockWidth + offset;
      const y = row * blockHeight;

      const variation = (random() - 0.5) * 30;

      const [r, g, b] = baseColor.map((value) => Math.round(value + variation));

      const width = blockWidth - 5;
      const height = blockHeight - 5;

      // Draw wrapped copies to keep the texture seamless.
      for (const wrap of [-size, 0, size]) {
        const x = originalX + wrap;

        // Copies that fall outside the canvas leave nothing on it.
        if (x >= size || x + blockWidth <= 0) continue;

        ctx.save();
        bump.save();

        ctx.beginPath();
        ctx.rect(x + 2.5, y + 2.5, width, height);
        ctx.clip();

        bump.beginPath();
        bump.rect(x + 2.5, y + 2.5, width, height);
        bump.clip();

        // Main stone surface
        ctx.fillStyle = `rgb(${r},${g},${b})`;
        ctx.fillRect(x, y, blockWidth, blockHeight);

        bump.fillStyle = "#969696";
        bump.fillRect(x, y, blockWidth, blockHeight);

        // Herodian drafted margins
        if (drafted) {
          const margin = 19;

          ctx.fillStyle = `rgb(${r - 12},${g - 12},${b - 12})`;

          ctx.fillRect(x + 3, y + 3, width - 1, height - 1);

          ctx.fillStyle = `rgb(${r},${g},${b})`;

          ctx.fillRect(
            x + margin,
            y + margin,
            blockWidth - margin * 2,
            blockHeight - margin * 2,
          );

          bump.fillStyle = "#858585";
          bump.fillRect(x + 3, y + 3, width - 1, height - 1);

          bump.fillStyle = "#c0c0c0";
          bump.fillRect(
            x + margin,
            y + margin,
            blockWidth - margin * 2,
            blockHeight - margin * 2,
          );
        }

        // Natural cloudy mineral variations
        const localRandom = randomGenerator(seed + row * 197 + col * 73);

        for (let i = 0; i < 65; i++) {
          const px = x + localRandom() * blockWidth;
          const py = y + localRandom() * blockHeight;
          const radius = 10 + localRandom() * 65;

          const gradient = ctx.createRadialGradient(px, py, 0, px, py, radius);

          const shade = localRandom() > 0.5 ? 255 : 65;

          gradient.addColorStop(0, `rgba(${shade},${shade},${shade},0.09)`);

          gradient.addColorStop(1, `rgba(${shade},${shade},${shade},0)`);

          ctx.fillStyle = gradient;
          ctx.fillRect(px - radius, py - radius, radius * 2, radius * 2);
        }

        // Small pores and chisel marks. The colours are set once: setting
        // them on each of the hundreds of marks is slow.
        ctx.fillStyle = "rgba(55,45,30,0.12)";
        bump.fillStyle = "rgba(20,20,20,0.15)";

        for (let i = 0; i < 650; i++) {
          const px = x + localRandom() * blockWidth;
          const py = y + localRandom() * blockHeight;

          const w = 1 + localRandom() * 3;
          const h = 1 + localRandom() * 2;

          ctx.fillRect(px, py, w, h);
          bump.fillRect(px, py, w, h);
        }

        ctx.restore();
        bump.restore();
      }
    }
  }

  // Fine-grained limestone surface noise
  const pixels = ctx.getImageData(0, 0, size, size);

  for (let i = 0; i < pixels.data.length; i += 4) {
    const noise = (random() - 0.5) * 13;

    pixels.data[i] += noise;
    pixels.data[i + 1] += noise;
    pixels.data[i + 2] += noise;
  }

  ctx.putImageData(pixels, 0, 0);

  return {
    map: canvasTexture(colorCanvas),
    bumpMap: canvasTexture(bumpCanvas, false),
  };
}

// ============================================
// LIME CONCRETE TEXTURE
// ============================================

// Herodian-era lime concrete (opus caementicium): a grey-beige mass
// with visible aggregate, laid in horizontal lifts against timber
// formwork, which leaves faint lift lines and board seams.
function createConcreteTextures({
  seed = 7,
  lifts = 4,
  boards = 3,
  baseColor = [176, 168, 152],
} = {}) {
  const size = 1024;
  const random = randomGenerator(seed);

  const colorCanvas = createCanvas(size);
  const bumpCanvas = createCanvas(size);

  const ctx = colorCanvas.getContext("2d");
  const bump = bumpCanvas.getContext("2d");

  const [r, g, b] = baseColor;

  ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
  ctx.fillRect(0, 0, size, size);

  bump.fillStyle = "#808080";
  bump.fillRect(0, 0, size, size);

  // Broad tonal variation between pours.
  const liftHeight = size / lifts;

  for (let lift = 0; lift < lifts; lift++) {
    const shade = (random() - 0.5) * 18;

    ctx.fillStyle = `rgba(${shade > 0 ? 255 : 0}, ${shade > 0 ? 250 : 0}, ${
      shade > 0 ? 240 : 0
    }, ${Math.abs(shade) / 255})`;
    ctx.fillRect(0, lift * liftHeight, size, liftHeight);
  }

  // Soft blotches.
  for (let i = 0; i < 260; i++) {
    const x = random() * size;
    const y = random() * size;
    const radius = 20 + random() * 90;
    const dark = random() < 0.5;

    const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
    gradient.addColorStop(
      0,
      dark ? "rgba(90, 82, 70, 0.08)" : "rgba(235, 228, 214, 0.08)",
    );
    gradient.addColorStop(1, "rgba(0, 0, 0, 0)");

    ctx.fillStyle = gradient;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }

  // Exposed aggregate and air pockets.
  for (let i = 0; i < 9000; i++) {
    const x = random() * size;
    const y = random() * size;
    const radius = 0.6 + random() ** 3 * 4;
    const kind = random();

    if (kind < 0.55) {
      const tone = 120 + random() * 110;
      ctx.fillStyle = `rgba(${tone}, ${tone * 0.95}, ${tone * 0.88}, 0.55)`;
      bump.fillStyle = "rgba(180, 180, 180, 0.6)";
    } else if (kind < 0.9) {
      ctx.fillStyle = "rgba(240, 234, 222, 0.45)";
      bump.fillStyle = "rgba(160, 160, 160, 0.5)";
    } else {
      ctx.fillStyle = "rgba(70, 64, 56, 0.6)";
      bump.fillStyle = "rgba(30, 30, 30, 0.8)";
    }

    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();

    bump.beginPath();
    bump.arc(x, y, radius, 0, Math.PI * 2);
    bump.fill();
  }

  // Lift lines between pours.
  for (let lift = 0; lift <= lifts; lift++) {
    const y = lift * liftHeight;

    ctx.fillStyle = "rgba(95, 87, 74, 0.45)";
    ctx.fillRect(0, y - 2, size, 4);

    bump.fillStyle = "#3a3a3a";
    bump.fillRect(0, y - 2, size, 4);
  }

  // Formwork board seams, staggered per lift.
  const boardWidth = size / boards;

  for (let lift = 0; lift < lifts; lift++) {
    const offset = (lift % 2) * (boardWidth / 2);

    for (let board = 0; board <= boards; board++) {
      const x = (board * boardWidth + offset) % size;

      ctx.fillStyle = "rgba(110, 101, 88, 0.25)";
      ctx.fillRect(x - 1, lift * liftHeight, 2, liftHeight);

      bump.fillStyle = "#6a6a6a";
      bump.fillRect(x - 1, lift * liftHeight, 2, liftHeight);
    }
  }

  // Fine grain.
  const pixels = ctx.getImageData(0, 0, size, size);

  for (let i = 0; i < pixels.data.length; i += 4) {
    const noise = (random() - 0.5) * 14;

    pixels.data[i] += noise;
    pixels.data[i + 1] += noise;
    pixels.data[i + 2] += noise;
  }

  ctx.putImageData(pixels, 0, 0);

  return {
    map: canvasTexture(colorCanvas),
    bumpMap: canvasTexture(bumpCanvas, false),
  };
}

// ============================================
// BRONZE TEXTURE
// ============================================

function createBronzeTexture() {
  const size = 512;
  const canvas = createCanvas(size);
  const ctx = canvas.getContext("2d");
  const random = randomGenerator(76);

  ctx.fillStyle = "#b08a48";
  ctx.fillRect(0, 0, size, size);

  // Fine brushed-metal surface
  for (let i = 0; i < 20000; i++) {
    const x = random() * size;
    const y = random() * size;

    ctx.fillStyle =
      random() > 0.5 ? "rgba(255,220,140,0.09)" : "rgba(50,35,15,0.09)";

    ctx.fillRect(x, y, 1, 4 + random() * 30);
  }

  return canvasTexture(canvas);
}

function createRoofTexture() {
  const size = 512;
  const canvas = createCanvas(size);
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#754332";
  ctx.fillRect(0, 0, size, size);

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const x = col * 64;
      const y = row * 64;
      const gradient = ctx.createLinearGradient(x, y, x + 64, y);

      gradient.addColorStop(0, "#784432");
      gradient.addColorStop(0.25, "#b87755");
      gradient.addColorStop(0.5, "#c58a68");
      gradient.addColorStop(0.8, "#a66448");
      gradient.addColorStop(1, "#754332");

      ctx.fillStyle = gradient;
      ctx.fillRect(x + 1, y + 1, 62, 61);
    }
  }

  const texture = canvasTexture(canvas);
  texture.repeat.set(100, 5);

  return texture;
}

// ============================================
// MATERIAL DEFINITIONS
// ============================================

export function createMaterials() {
  const wallTextures = createStoneTextures({
    seed: 42,
    columns: 2,
    rows: 4,
    drafted: true,
    baseColor: [215, 201, 178],
  });

  const carvedStone = new THREE.MeshStandardMaterial({
    color: 0xd8c8a9,
    roughness: 0.74,
    metalness: 0,
  });

  const pavingTextures = createStoneTextures({
    seed: 123,
    columns: 4,
    rows: 4,
    drafted: false,
    baseColor: [190, 180, 163],
    mortar: "#898174",
  });

  const stone = new THREE.MeshStandardMaterial({
    ...wallTextures,
    roughness: 0.88,
    bumpScale: 0.12,
  });

  // Physical texture dimensions in amot
  stone.userData.tileWidth = 16;
  stone.userData.tileHeight = 8;

  const paving = new THREE.MeshStandardMaterial({
    ...pavingTextures,
    roughness: 0.78,
    bumpScale: 0.045,
  });

  paving.userData.tileWidth = 36;
  paving.userData.tileHeight = 36;

  const concrete = new THREE.MeshStandardMaterial({
    ...createConcreteTextures(),
    roughness: 0.95,
    bumpScale: 0.08,

    // Foundations share their top face with the floors laid on them;
    // push the concrete back in depth so the floor always wins.
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 4,
  });

  // Four 1.5-amah lifts per tile.
  concrete.userData.tileWidth = 12;
  concrete.userData.tileHeight = 6;

  // Middot 3:4: the Mizbeach was built of unhewn stones and whitewashed
  // twice a year.
  const whitewash = new THREE.MeshStandardMaterial({
    ...createStoneTextures({
      seed: 7,
      columns: 5,
      rows: 5,
      drafted: false,
      baseColor: [238, 234, 225],
      mortar: "#d9d3c6",
    }),
    roughness: 0.95,
    bumpScale: 0.05,
  });

  whitewash.userData.tileWidth = 8;
  whitewash.userData.tileHeight = 8;

  const copper = new THREE.MeshStandardMaterial({
    map: createBronzeTexture(),
    color: 0xffffff,
    metalness: 0.85,
    roughness: 0.32,
    envMapIntensity: 1.3,
  });

  copper.userData.tileWidth = 5;
  copper.userData.tileHeight = 12;

  const gold = new THREE.MeshStandardMaterial({
    color: 0xe5bd55,
    metalness: 1,
    roughness: 0.23,
    envMapIntensity: 1.5,
  });

  const iron = new THREE.MeshStandardMaterial({
    color: 0x55565a,
    metalness: 0.7,
    roughness: 0.5,
  });

  const wood = new THREE.MeshStandardMaterial({
    color: 0x65432a,
    roughness: 0.9,
  });

  const roof = new THREE.MeshStandardMaterial({
    map: createRoofTexture(),
    roughness: 0.85,
  });

  const terrain = new THREE.MeshStandardMaterial({
    color: 0xb6a58b,
    roughness: 1,
  });

  return {
    stone,
    paving,
    concrete,
    whitewash,
    copper,
    gold,
    iron,
    wood,
    carvedStone,
    roof,
    terrain,
  };
}
