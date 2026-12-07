// Woven cloth with figures, shared by the parochot and the Mishkan's curtains.
import * as THREE from "three";
import {
  THREAD,
  lion,
  eagle,
  rosette,
  fleuron,
  vineBand,
} from "./parochetArt.js";

// Texture density: pixels per amah.
const PX = 256;
// Reconstruction: a woven border an amah wide.
export const BORDER = 1;
// Reconstruction: threads per amah, in a two-over-two twill.
const THREADS = 128;

function seeded(seed) {
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

export function drawLayers(ctx, layers) {
  for (const layer of layers) {
    ctx.save();

    if (layer.opacity !== undefined) ctx.globalAlpha *= layer.opacity;

    if (layer.clip) {
      ctx.clip(new Path2D(layer.clip));
      drawLayers(ctx, layer.layers);
    } else if (layer.hatch) {
      ctx.clip(new Path2D(layer.hatch));
      ctx.strokeStyle = layer.color;
      ctx.lineWidth = layer.width;
      ctx.beginPath();

      for (let y = 0; y < 1100; y += layer.spacing) {
        ctx.moveTo(-50, y);
        ctx.lineTo(1100, y);
      }

      ctx.stroke();
    } else {
      const path = new Path2D(layer.d);

      if (layer.fill) {
        ctx.fillStyle = layer.fill;
        ctx.fill(path);
      }

      if (layer.stroke) {
        ctx.strokeStyle = layer.stroke;
        ctx.lineWidth = layer.width;
        ctx.lineJoin = "round";
        ctx.lineCap = layer.cap ?? "butt";
        ctx.stroke(path);
      }
    }

    ctx.restore();
  }
}

// Draw `layers` at (x, y), scaled, and again a tile away on every side,
// so ornament crossing an edge continues on the next tile.
function drawWrapped(ctx, layers, width, height) {
  for (const dx of [-width, 0, width]) {
    for (const dy of [-height, 0, height]) {
      ctx.save();
      ctx.translate(dx, dy);
      drawLayers(ctx, layers);
      ctx.restore();
    }
  }
}

// Thread by thread variation over the drawn design: each weft row and warp
// thread a little lighter or darker, and here and there a fleck of another
// of the four colours twisted into the thread.
function weaveFinish(ctx, width, height, seed) {
  const random = seeded(seed);
  const image = ctx.getImageData(0, 0, width, height);
  const data = image.data;
  const pitch = PX / THREADS;
  const rows = Array.from(
    { length: Math.ceil(height / pitch) },
    () => 1 + (random() - 0.5) * 0.08,
  );
  const columns = Array.from(
    { length: Math.ceil(width / pitch) },
    () => 1 + (random() - 0.5) * 0.04,
  );
  const flecks = [
    THREAD.argaman,
    THREAD.shani,
    THREAD.shesh,
    THREAD.techeletLight,
  ].map((hex) => new THREE.Color(hex));

  const across = Float32Array.from({ length: width }, (_, x) =>
    columns[Math.floor(x / pitch)],
  );

  for (let y = 0; y < height; y++) {
    const row = rows[Math.floor(y / pitch)];

    for (let x = 0, i = y * width * 4; x < width; x++, i += 4) {
      const k = row * across[x];

      data[i] = Math.min(255, data[i] * k);
      data[i + 1] = Math.min(255, data[i + 1] * k);
      data[i + 2] = Math.min(255, data[i + 2] * k);
    }
  }

  const cell = pitch * 2;

  for (let y = 0; y < height; y += cell) {
    for (let x = 0; x < width; x += cell) {
      if (random() > 0.05) continue;

      const fleck = flecks[Math.floor(random() * flecks.length)];

      for (let dy = 0; dy < cell && y + dy < height; dy++) {
        for (let dx = 0; dx < cell && x + dx < width; dx++) {
          const i = ((y + dy) * width + x + dx) * 4;

          data[i] = data[i] * 0.7 + fleck.r * 255 * 0.3;
          data[i + 1] = data[i + 1] * 0.7 + fleck.g * 255 * 0.3;
          data[i + 2] = data[i + 2] * 0.7 + fleck.b * 255 * 0.3;
        }
      }
    }
  }

  ctx.putImageData(image, 0, 0);
}

// Weaving the figures takes a while, so it waits until the model is open:
// until then the cloth shows its ground colour. One piece at a time, when
// the page is idle.
const unwoven = [];

function weaveLater(texture, weave) {
  unwoven.push(() => {
    weave();
    texture.needsUpdate = true;
  });

  if (unwoven.length === 1) whenIdle(weaveNext);
}

function whenIdle(task) {
  if (globalThis.requestIdleCallback) requestIdleCallback(task, { timeout: 500 });
  else setTimeout(task, 50);
}

function weaveNext() {
  unwoven.shift()();

  if (unwoven.length) whenIdle(weaveNext);
}

function colourTexture(canvas, repeatX, repeatY) {
  const texture = new THREE.CanvasTexture(canvas);

  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeatX, repeatY);
  texture.anisotropy = 8;

  return texture;
}

function canvasOf(width, height) {
  const canvas = document.createElement("canvas");

  canvas.width = width;
  canvas.height = height;

  return canvas;
}

// One tile of the field, a figure in the middle, a rosette at the
// corners and a small flower tone on tone between. Sizes are in amot.
export function fieldTexture(figure, seed, tileWidth, tileHeight) {
  const width = Math.round(PX * tileWidth);
  const height = Math.round(PX * tileHeight);
  const canvas = canvasOf(width, height);
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = THREAD.techelet;
  ctx.fillRect(0, 0, width, height);

  const texture = colourTexture(canvas, 1 / (width / PX), 1 / (height / PX));

  weaveLater(texture, () => {
    drawWrapped(
      ctx,
      [
        ...fleuron([0, height / 2], PX * 0.14),
        ...fleuron([width / 2, 0], PX * 0.14),
      ],
      width,
      height,
    );
    drawWrapped(ctx, rosette([0, 0], PX * 0.2), width, height);

    const scale = (Math.min(width, height) * 0.8) / 1000;

    ctx.save();
    ctx.translate(width / 2, height / 2);
    ctx.scale(scale, scale);
    ctx.translate(-500, -500);
    drawLayers(ctx, figure);
    ctx.restore();

    weaveFinish(ctx, width, height, seed);
  });

  return texture;
}

// The border: a running vine between guard stripes, two amot to a repeat.
export function borderTexture() {
  const length = 2 * PX;
  const height = BORDER * PX;
  const canvas = canvasOf(length, height);
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = THREAD.argaman;
  ctx.fillRect(0, 0, length, height);

  const texture = colourTexture(canvas, 1 / 2, 1 / BORDER);

  weaveLater(texture, () => {
    const stripes = [
      [THREAD.shaniDeep, 8],
      [THREAD.shesh, 5],
      [THREAD.argamanDeep, 4],
      [THREAD.shani, 6],
      [THREAD.argamanDeep, 4],
    ];
    let y = 0;

    for (const [colour, size] of stripes) {
      ctx.fillStyle = colour;
      ctx.fillRect(0, y, length, size);
      ctx.fillRect(0, height - y - size, length, size);
      y += size;
    }

    drawLayers(ctx, vineBand(length, height));
    weaveFinish(ctx, length, height, 7);
  });

  return texture;
}

// Plain ground, for the gathered edge.
export function groundTexture() {
  const canvas = canvasOf(PX, PX);
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = THREAD.techelet;
  ctx.fillRect(0, 0, PX, PX);

  const texture = colourTexture(canvas, 1, 1);

  weaveLater(texture, () => weaveFinish(ctx, PX, PX, 11));

  return texture;
}

// The thread structure, shared by every surface: a normal map and an
// ambient-occlusion map of a two-over-two twill, an eighth of an amah to
// a tile.
export function weaveMaps() {
  const threadPx = 4;
  const threads = THREADS / 8;
  const size = threads * threadPx;
  const height = new Float32Array(size * size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = Math.floor(x / threadPx);
      const j = Math.floor(y / threadPx);
      const fx = ((x % threadPx) + 0.5) / threadPx;
      const fy = ((y % threadPx) + 0.5) / threadPx;
      const step = (i + j) & 3;
      let h;

      if (step < 2) {
        // Warp on top, floating over two weft threads.
        h =
          0.65 * Math.sin(Math.PI * fx) +
          0.35 * Math.sin((Math.PI * (step + fy)) / 2);
      } else {
        h =
          0.65 * Math.sin(Math.PI * fy) +
          0.35 * Math.sin((Math.PI * (step - 2 + fx)) / 2);
      }

      height[y * size + x] = h;
    }
  }

  const at = (x, y) => height[((y + size) % size) * size + ((x + size) % size)];
  const normalCanvas = canvasOf(size, size);
  const aoCanvas = canvasOf(size, size);
  const normal = normalCanvas.getContext("2d").createImageData(size, size);
  const ao = aoCanvas.getContext("2d").createImageData(size, size);
  const strength = 2.2;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      // Canvas y runs down; the texture's v runs up.
      const n = new THREE.Vector3(
        -(at(x + 1, y) - at(x - 1, y)) * strength,
        (at(x, y + 1) - at(x, y - 1)) * strength,
        1,
      ).normalize();
      const i = (y * size + x) * 4;
      const occlusion = 255 * (0.5 + 0.5 * at(x, y));

      normal.data[i] = (n.x * 0.5 + 0.5) * 255;
      normal.data[i + 1] = (n.y * 0.5 + 0.5) * 255;
      normal.data[i + 2] = (n.z * 0.5 + 0.5) * 255;
      normal.data[i + 3] = 255;
      ao.data[i] = ao.data[i + 1] = ao.data[i + 2] = occlusion;
      ao.data[i + 3] = 255;
    }
  }

  normalCanvas.getContext("2d").putImageData(normal, 0, 0);
  aoCanvas.getContext("2d").putImageData(ao, 0, 0);

  const maps = [normalCanvas, aoCanvas].map((canvas) => {
    const texture = new THREE.CanvasTexture(canvas);

    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    // Surface UVs are in amot.
    texture.repeat.set(8, 8);
    texture.anisotropy = 8;

    return texture;
  });

  return { normalMap: maps[0], aoMap: maps[1] };
}

// Wool and linen: matte, with a soft sheen at grazing angles.
export function cloth(map, weave) {
  return new THREE.MeshPhysicalMaterial({
    map,
    ...weave,
    normalScale: new THREE.Vector2(0.7, 0.7),
    aoMapIntensity: 0.9,
    roughness: 0.78,
    specularIntensity: 0.35,
    sheen: 0.6,
    sheenRoughness: 0.5,
    sheenColor: 0xffffff,
    sheenColorMap: map,
  });
}

// A flat strip with its UVs in amot, `length` along u, and `detail` segments to
// the amah for cloth that is to be bent.
function strip(length, width, detail) {
  const geometry = new THREE.PlaneGeometry(
    length,
    width,
    Math.max(1, Math.round(length * detail)),
    Math.max(1, Math.round(width * detail)),
  );
  const uv = geometry.attributes.uv;

  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, uv.getX(i) * length, uv.getY(i) * width);
  }

  return geometry;
}

function add(group, geometry, material, x, y, rotation = 0) {
  const mesh = new THREE.Mesh(geometry, material);

  mesh.position.set(x, y, 0);
  mesh.rotation.z = rotation;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
}

// One face of a curtain, `width` by `height`: the field of figures inside
// the woven border. Built facing +z; u runs to the viewer's right.
export function createFace(field, border, width, height, detail = 0) {
  const group = new THREE.Group();
  const inner = height - 2 * BORDER;

  add(group, strip(width - 2 * BORDER, inner, detail), field, 0, 0);
  add(group, strip(width, BORDER, detail), border, 0, -(height - BORDER) / 2);
  add(group, strip(width, BORDER, detail), border, 0, (height - BORDER) / 2);

  for (const side of [-1, 1]) {
    add(
      group,
      strip(inner, BORDER, detail),
      border,
      (side * (width - BORDER)) / 2,
      0,
      Math.PI / 2,
    );
  }

  return group;
}
