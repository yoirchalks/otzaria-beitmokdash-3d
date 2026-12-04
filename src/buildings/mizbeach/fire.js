import * as THREE from "three";

// The burning fire of a Mizbeach with the pillar of smoke over it, and the
// flames of lamps. All are animated in their shaders, on quads that turn to
// face the camera.

// Avot 5:5; Yoma 21a: no wind moved the smoke of the ma'arakhah from its
// place, so it rises straight up. Its height is reconstruction.
const SMOKE_HEIGHT = 600;
const SMOKE_PUFFS = 280;
// Seconds for a puff to rise all the way.
const SMOKE_RISE = 60;

const NOISE = /* glsl */ `
  float hash( vec2 p ) {
    return fract( sin( dot( p, vec2( 127.1, 311.7 ) ) ) * 43758.5453 );
  }

  float noise( vec2 p ) {
    vec2 i = floor( p );
    vec2 f = fract( p );
    f = f * f * ( 3.0 - 2.0 * f );
    return mix(
      mix( hash( i ), hash( i + vec2( 1.0, 0.0 ) ), f.x ),
      mix( hash( i + vec2( 0.0, 1.0 ) ), hash( i + vec2( 1.0, 1.0 ) ), f.x ),
      f.y
    );
  }

  float fbm( vec2 p ) {
    return 0.6 * noise( p ) + 0.3 * noise( p * 2.1 + 5.0 ) + 0.1 * noise( p * 4.3 );
  }
`;

const flameVertex = /* glsl */ `
  attribute vec3 base;
  attribute vec3 shape; // width, height, seed
  attribute vec3 lean;
  varying vec2 vPoint;
  varying float vSeed;
  #include <fog_pars_vertex>

  void main() {
    vPoint = vec2( position.x * 2.0, position.y + 0.5 );
    vSeed = shape.z;

    vec3 right = vec3( viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0] );
    vec3 cameraUp = vec3( viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1] );
    // Upright, but tilted a little so as not to vanish when seen from above.
    vec3 up = normalize(
      vec3( 0.0, 1.0, 0.0 ) + 0.5 * cameraUp + mat3( modelMatrix ) * lean
    );

    vec4 world = modelMatrix * vec4( base, 1.0 );
    world.xyz += right * position.x * shape.x + up * vPoint.y * shape.y;

    vec4 mvPosition = viewMatrix * world;
    gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
  }
`;

const flameFragment = /* glsl */ `
  uniform float time;
  uniform float wildness;
  varying vec2 vPoint;
  varying float vSeed;
  #include <fog_pars_fragment>
  ${NOISE}

  void main() {
    float y = vPoint.y;
    float t = time * ( 1.5 + 0.5 * fract( vSeed * 7.3 ) );
    vec2 drift = vec2( vSeed * 31.0, vSeed * 17.0 - t );

    // Tongues that sway more the higher they are, and leap and fall.
    float sway = fbm( vec2( vPoint.x, y * 1.6 ) + drift ) - 0.5;
    float x = vPoint.x + sway * y * 1.1 * wildness;
    float top = 1.0 - 0.25 * wildness * noise( vec2( t * 1.3, vSeed * 53.0 ) );
    float h = y / top;
    float width = 0.6 * sqrt( smoothstep( 0.0, 0.2, y + 0.04 ) )
      * pow( max( 1.0 - h, 0.0 ), 0.75 );
    float lick = fbm( vec2( x * 2.5, y * 3.0 ) + drift * 1.4 );
    float depth = width - abs( x ) - 0.25 * wildness * lick * h;

    float alpha = smoothstep( 0.0, 0.14, depth );
    if ( alpha < 0.01 ) discard;

    float heat = clamp( depth * 2.4 + 0.35 * ( 1.0 - h ), 0.0, 1.0 );
    vec3 color = mix( vec3( 0.8, 0.07, 0.01 ), vec3( 1.0, 0.3, 0.02 ), smoothstep( 0.0, 0.4, heat ) );
    color = mix( color, vec3( 1.0, 0.8, 0.3 ), smoothstep( 0.35, 0.95, heat ) );

    gl_FragColor = vec4( color, alpha * 0.9 );
    #include <colorspace_fragment>
    #include <fog_fragment>
  }
`;

const smokeVertex = /* glsl */ `
  uniform float time;
  uniform float radius;
  attribute vec2 puff; // place in the cycle, seed
  varying vec2 vPoint;
  varying float vSeed;
  varying float vAge;
  varying float vHeight;
  #include <fog_pars_vertex>

  void main() {
    vPoint = position.xy * 2.0;
    vSeed = puff.y;
    vAge = fract( puff.x + time / ${SMOKE_RISE.toFixed(1)} );
    vHeight = ${SMOKE_HEIGHT.toFixed(1)} * pow( vAge, 1.4 );

    float size = radius * ( 1.0 + 0.25 * puff.y ) + 7.0 * vAge;
    float angle = puff.y * 6.2832;

    // Straight up: puffs stand a little off the axis but never drift.
    vec4 world = modelMatrix * vec4( 0.0, 0.0, 0.0, 1.0 );
    world.xyz += vec3( cos( angle ), 0.0, sin( angle ) ) * size * 0.2;
    world.y += vHeight;

    vec4 mvPosition = viewMatrix * world;
    mvPosition.xy += vPoint * size;
    gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
  }
`;

const smokeFragment = /* glsl */ `
  uniform float time;
  uniform vec3 sky;
  varying vec2 vPoint;
  varying float vSeed;
  varying float vAge;
  varying float vHeight;
  #include <fog_pars_fragment>
  ${NOISE}

  void main() {
    float billow = fbm( vPoint * 1.8 + vSeed * 40.0 + vec2( 0.0, -time * 0.25 ) );
    float alpha = 1.0 - smoothstep( 0.25, 1.0, length( vPoint ) + 0.5 * billow );

    alpha *= 0.4 * smoothstep( 0.0, 0.03, vAge ) * ( 1.0 - smoothstep( 0.55, 1.0, vAge ) );
    if ( alpha < 0.004 ) discard;

    // As light as the sky at this hour, and lit by the fire beneath.
    float light = dot( sky, vec3( 0.2126, 0.7152, 0.0722 ) );
    vec3 color = mix( vec3( light ), sky, 0.3 ) * ( 0.4 + 0.55 * billow ) + 0.004;
    color += vec3( 0.5, 0.16, 0.03 ) * exp( -vHeight / 5.0 );

    gl_FragColor = vec4( color, alpha );
    #include <colorspace_fragment>
    #include <fog_fragment>
  }
`;

function createQuads(attributes, uniforms, vertexShader, fragmentShader) {
  const plane = new THREE.PlaneGeometry(1, 1);
  const geometry = new THREE.InstancedBufferGeometry();

  geometry.index = plane.index;
  geometry.setAttribute("position", plane.attributes.position);

  for (const [name, { values, size }] of Object.entries(attributes)) {
    geometry.setAttribute(
      name,
      new THREE.InstancedBufferAttribute(new Float32Array(values), size),
    );
  }

  const material = new THREE.ShaderMaterial({
    uniforms: {
      ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog),
      time: { value: 0 },
      ...uniforms,
    },
    vertexShader,
    fragmentShader,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    fog: true,
    toneMapped: false,
  });
  const mesh = new THREE.Mesh(geometry, material);

  // The shader moves the quads, so their own bounds mean nothing; clicks and
  // walking pass through them.
  mesh.frustumCulled = false;
  mesh.raycast = () => {};
  mesh.userData.skipBatching = true;
  mesh.onBeforeRender = (renderer, scene) => {
    material.uniforms.time.value = performance.now() / 1000;
    if (scene.fog) material.uniforms.sky?.value.copy(scene.fog.color);
  };

  return mesh;
}

// Each flame has a `base`, `width`, `height`, `seed` and, if it does not stand
// upright, a `lean`. `wildness` is 1 for a pyre and less for a steady flame.
function createFlames(flames, wildness) {
  const mesh = createQuads(
    {
      base: { values: flames.flatMap((f) => f.base), size: 3 },
      shape: {
        values: flames.flatMap((f) => [f.width, f.height, f.seed]),
        size: 3,
      },
      lean: { values: flames.flatMap((f) => f.lean ?? [0, 0, 0]), size: 3 },
    },
    { wildness: { value: wildness } },
    flameVertex,
    flameFragment,
  );

  mesh.renderOrder = 2;

  return mesh;
}

// Small flames on lamps at the given xs, leaning toward the middle one.
export function createLampFlames(parent, xs, y) {
  const flames = xs.map((x, i) => ({
    base: [x, y, 0],
    width: 0.11,
    height: 0.2,
    seed: (i * 0.618) % 1,
    lean: [-Math.sign(x) * 0.36, 0, 0],
  }));

  parent.add(createFlames(flames, 0.35));
}

// Flames without the pillar of smoke. `y` is where they stand, `spread` how far
// they reach from the middle and `height` that of the tallest.
export function createHearthFire(parent, { x = 0, y, z = 0, spread, height }) {
  const count = 18;
  const tongues = [];

  for (let i = 0; i < count; i++) {
    const r = spread * Math.sqrt(i / count);
    const angle = i * 2.4;
    const seed = (i * 0.618) % 1;
    // Tallest in the middle.
    const tall = height * (1 - 0.5 * (i / count)) * (0.85 + 0.15 * seed);

    tongues.push({
      base: [Math.cos(angle) * r, 0, Math.sin(angle) * r],
      width: tall * 0.6,
      height: tall,
      seed,
    });
  }

  const flames = createFlames(tongues, 1);

  flames.position.set(x, y, z);
  parent.add(flames);
}

export function createFire(parent, { x = 0, y, z = 0, spread, height }) {
  createHearthFire(parent, { x, y, z, spread, height });

  const puffs = [];

  for (let i = 0; i < SMOKE_PUFFS; i++) {
    puffs.push(i / SMOKE_PUFFS, (i * 0.618) % 1);
  }

  const smoke = createQuads(
    { puff: { values: puffs, size: 2 } },
    { radius: { value: spread }, sky: { value: new THREE.Color() } },
    smokeVertex,
    smokeFragment,
  );

  smoke.position.set(x, y + height * 0.5, z);
  smoke.renderOrder = 1;
  parent.add(smoke);
}
