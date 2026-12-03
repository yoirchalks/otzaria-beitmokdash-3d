import * as THREE from "three";
import { randomGenerator } from "../../materials.js";

// Cut gems. Every facet has a colour and a slope of its own, in a colour map
// and a normal map, so that each catches the light at a different moment.
const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));

function canvas(width, height, colour) {
  const element = document.createElement("canvas");

  element.width = width;
  element.height = height;

  const ctx = element.getContext("2d");

  ctx.fillStyle = colour;
  ctx.fillRect(0, 0, width, height);

  return ctx;
}

function toTexture(ctx, isColour) {
  const map = new THREE.CanvasTexture(ctx.canvas);

  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 8;
  if (isColour) map.colorSpace = THREE.SRGBColorSpace;

  return map;
}

// What the gems reflect: many small bright lights on a darker sky.
function createSparkle() {
  const ctx = canvas(1024, 512, "#000");
  const random = randomGenerator(77);
  const sky = ctx.createLinearGradient(0, 0, 0, 512);

  sky.addColorStop(0, "#7fa4d8");
  sky.addColorStop(0.45, "#e6d9c4");
  sky.addColorStop(0.55, "#7a6a55");
  sky.addColorStop(1, "#3a3028");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1024, 512);

  for (let i = 0; i < 90; i++) {
    ctx.fillStyle = i % 3 ? "#ffffff" : "#26344f";
    ctx.fillRect(
      random() * 1000,
      random() * 240,
      14 + random() * 40,
      10 + random() * 26,
    );
  }

  const map = toTexture(ctx, true);

  map.mapping = THREE.EquirectangularReflectionMapping;

  return map;
}

let reflections = null;

// Reflects the lights above, as bright as the hour of the day allows.
export function shine(material, strength) {
  reflections ??= createSparkle();
  material.envMap = reflections;
  material.onBeforeRender = (renderer, scene) => {
    material.envMapIntensity = scene.environmentIntensity * strength;
  };

  return material;
}

// An oblong with its corners cut off.
export function octagon(x, y, width, height, cut) {
  const [w, h] = [width / 2, height / 2];

  return [
    [x - w + cut, y - h],
    [x + w - cut, y - h],
    [x + w, y - h + cut],
    [x + w, y + h - cut],
    [x + w - cut, y + h],
    [x - w + cut, y + h],
    [x - w, y + h - cut],
    [x - w, y - h + cut],
  ];
}

export const lozenge = (x, y, r) => [
  [x, y - r],
  [x + r, y],
  [x, y + r],
  [x - r, y],
];

// `stones` are { outline, colour: [r, g, b] }, in pixels. Returns the maps.
export function cutGems({ width, height, joint, stones, tilt, seed }) {
  const colours = canvas(width, height, joint);
  const normals = canvas(width, height, "rgb(128,128,255)");
  const random = randomGenerator(seed);

  const facet = (points, colour, light, [nx, ny]) => {
    // Some facets flash white.
    const flash = random() > 0.88 ? 0.5 : 0;
    const fill = colour.map((c) => {
      const lit = c * light;

      return clamp(lit + (255 - lit) * flash);
    });
    const nz = Math.sqrt(Math.max(0.1, 1 - nx * nx - ny * ny));
    // The texture's v runs up, and the canvas's y down.
    const normal = [nx, -ny, nz].map((n) => clamp((n * 0.5 + 0.5) * 255));

    for (const [ctx, style] of [
      [colours, `rgb(${fill})`],
      [normals, `rgb(${normal})`],
    ]) {
      ctx.fillStyle = ctx.strokeStyle = style;
      ctx.lineWidth = 1;

      // Again past each edge, to keep it seamless.
      for (const dx of [-width, 0, width]) {
        for (const dy of [-height, 0, height]) {
          ctx.beginPath();
          points.forEach(([x, y]) => ctx.lineTo(x + dx, y + dy));
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
      }
    }
  };

  for (const { outline, colour } of stones) {
    const n = outline.length;
    const centre = [0, 1].map(
      (k) => outline.reduce((sum, p) => sum + p[k], 0) / n,
    );
    const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    const table = outline.map((p) => mix(centre, p, 0.58));

    for (let i = 0; i < n; i++) {
      const [p0, p1] = [outline[i], outline[(i + 1) % n]];
      const [q0, q1] = [table[i], table[(i + 1) % n]];
      const [m, k] = [mix(p0, p1, 0.5), mix(q0, q1, 0.5)];

      // The crown, sloping outward.
      for (const points of [
        [p0, m, q0],
        [m, q1, q0],
        [m, p1, q1],
      ]) {
        const dx = (points[0][0] + points[1][0] + points[2][0]) / 3 - centre[0];
        const dy = (points[0][1] + points[1][1] + points[2][1]) / 3 - centre[1];
        const length = Math.hypot(dx, dy) || 1;
        const slope = tilt * (0.7 + random() * 0.6);
        const [nx, ny] = [(dx / length) * slope, (dy / length) * slope];

        facet(
          points,
          colour,
          0.85 + random() * 0.35 - (dy / length) * 0.3,
          [nx, ny],
        );
      }

      // The table, with the fire of the facets beneath it.
      for (const [points, light] of [
        [[centre, q0, k], 0.6],
        [[centre, k, q1], 1.25],
      ]) {
        facet(points, colour, light + random() * 0.35, [
          (random() - 0.5) * tilt * 0.5,
          (random() - 0.5) * tilt * 0.5,
        ]);
      }
    }
  }

  return { map: toTexture(colours, true), normalMap: toTexture(normals, false) };
}

// A material of cut gems; `glow` is the light they give of themselves.
export function gemMaterial(maps, { tile, glow, metalness = 0.45, ...rest }) {
  const material = new THREE.MeshStandardMaterial({
    ...maps,
    emissive: 0xffffff,
    emissiveMap: maps.map,
    emissiveIntensity: glow,
    metalness,
    roughness: 0.1,
    ...rest,
  });

  [material.userData.tileWidth, material.userData.tileHeight] = tile;

  return shine(material, 3);
}
