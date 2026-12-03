import * as THREE from "three";
import { randomGenerator } from "../../materials.js";

// Cut gems, like coloured glass: a smooth polished face with bevelled edges,
// and under it the facets of the stone, which shift as one moves.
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

// What the gems reflect: a clear sky, with lights far brighter than it, so
// that they glint.
function createSparkle() {
  const [width, height] = [2048, 1024];
  const data = new Uint16Array(width * height * 4);
  const random = randomGenerator(77);
  const half = THREE.DataUtils.toHalfFloat;
  const fill = (x0, x1, y0, y1, colour) => {
    const pixel = [...colour, 1].map(half);

    for (let y = y0; y < y1; y++) {
      for (let x = x0; x < x1; x++) data.set(pixel, (y * width + x) * 4);
    }
  };
  const horizon = height / 2;

  // The first row is straight down.
  fill(0, width, 0, horizon, [0.2, 0.17, 0.13]);

  for (let y = horizon; y < height; y++) {
    const t = Math.sqrt((y - horizon) / horizon);

    fill(0, width, y, y + 1, [1.2 - t, 1.15 - 0.7 * t, 1.1 - 0.1 * t]);
  }

  for (let i = 0; i < 36; i++) {
    const x = Math.floor(random() * (width - 90));
    const y = Math.floor(horizon + 20 + random() * (horizon - 160));
    const w = Math.floor(20 + random() * 60);
    const h = Math.floor(16 + random() * 50);

    fill(x, x + w, y, y + h, [13, 12.5, 11.5]);
  }

  const map = new THREE.DataTexture(
    data,
    width,
    height,
    THREE.RGBAFormat,
    THREE.HalfFloatType,
    THREE.EquirectangularReflectionMapping,
  );

  map.magFilter = map.minFilter = THREE.LinearFilter;
  map.needsUpdate = true;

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

  const fill = (ctx, style, points) => {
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
  };

  const facet = (points, colour, light) => {
    // Some facets flash white.
    const flash = random() > 0.9 ? 0.45 : 0;
    const lit = colour.map((c) =>
      clamp(c * light + (255 - c * light) * flash),
    );

    fill(colours, `rgb(${lit})`, points);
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
      const away = [m[0] - centre[0], m[1] - centre[1]];
      const length = Math.hypot(...away);
      const [nx, ny] = away.map((d) => (d / length) * tilt);

      for (const points of [
        [p0, m, q0],
        [m, q1, q0],
        [m, p1, q1],
      ]) {
        facet(points, colour, 0.65 + random() * 0.5 - (ny / tilt) * 0.2);
      }

      facet([centre, q0, k], colour, 0.4 + random() * 0.35);
      facet([centre, k, q1], colour, 1.1 + random() * 0.5);

      // The polished face is flat, but for the bevel along its edge. The
      // texture's v runs up, and the canvas's y down.
      const normal = [nx, -ny, Math.sqrt(1 - tilt * tilt)].map((c) =>
        clamp((c * 0.5 + 0.5) * 255),
      );

      fill(normals, `rgb(${normal})`, [
        p0,
        p1,
        mix(centre, p1, 0.86),
        mix(centre, p0, 0.86),
      ]);
    }
  }

  return { map: toTexture(colours, true), normalMap: toTexture(normals, false) };
}

// Looks through the polished face, bending as in glass, to the facets lying
// `gemDepth` (in the texture's measure) beneath it. Each has its own fire.
const THROUGH_GLASS = /* glsl */ `
  #include <normal_fragment_maps>
  {
    vec3 toEye = normalize( vViewPosition );
    vec3 ray = refract( - toEye, normal, 1.0 / 1.6 );
    vec3 alongU = tbn[ 0 ] / max( length( tbn[ 0 ] ), 1e-5 );
    vec3 alongV = tbn[ 1 ] / max( length( tbn[ 1 ] ), 1e-5 );
    vec2 slant = vec2( dot( ray, alongU ), dot( ray, alongV ) );
    vec2 under = vMapUv + slant * gemDepth / max( - dot( ray, tbn[ 2 ] ), 0.4 );
    vec3 deep = textureGrad( map, under, dFdx( vMapUv ), dFdy( vMapUv ) ).rgb;
    float fire = sin( dot( deep, vec3( 31.0, 23.0, 17.0 ) ) + dot( slant, vec2( 9.0, 7.0 ) ) );

    // Only where the facets are large enough to be told apart.
    vec2 grain = fwidth( vMapUv );

    fire *= 1.0 - smoothstep( 0.01, 0.04, max( grain.x, grain.y ) );
    deep *= 1.0 + 0.45 * fire;
    diffuseColor.rgb = deep;
    totalEmissiveRadiance *= deep;
  }
`;

// A material of cut gems; `glow` is the light they give of themselves.
export function gemMaterial(maps, { tile, glow, depth = 0.5, ...rest }) {
  const material = new THREE.MeshPhysicalMaterial({
    ...maps,
    emissive: 0xffffff,
    emissiveIntensity: glow,
    roughness: 0.03,
    // Near a diamond's, for strong reflections.
    ior: 2.3,
    ...rest,
  });

  [material.userData.tileWidth, material.userData.tileHeight] = tile;

  material.onBeforeCompile = (shader) => {
    shader.uniforms.gemDepth = {
      value: new THREE.Vector2(depth / tile[0], depth / tile[1]),
    };
    shader.fragmentShader = `uniform vec2 gemDepth;\n${shader.fragmentShader}`.replace(
      "#include <normal_fragment_maps>",
      THROUGH_GLASS,
    );
  };

  return shine(material, 3);
}
