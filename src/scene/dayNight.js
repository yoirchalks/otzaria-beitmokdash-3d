import * as THREE from "three";
import { setClockSpeed } from "../dailySchedule.js";

// Sun path for Jerusalem at the equinox: rises due east, crosses the
// southern sky (about 58° high at noon) and sets due west. World axes are
// +X east, +Y up, -Z north (see src/eras/index.js).
const LATITUDE = THREE.MathUtils.degToRad(31.8);

// One shadow-casting light plays the sun by day and a full moon (opposite
// the sun) by night, so there is only ever one shadow map.
const LIGHT_DISTANCE = 450;

// How many times faster than real time the day may play. At 360 a full day
// takes four minutes.
export const SPEEDS = [1, 10, 20, 60, 100, 360];
const START_SPEED = 100;

const STAR_COUNT = 1500;
const STAR_RADIUS = 1500;

// Looks keyed by sun altitude in degrees. Above the last key the scene
// keeps its original midday values.
const KEYS = [
  {
    alt: -12,
    sky: 0x0b1426,
    light: 0x9fb4ff,
    lightIntensity: 0.35,
    hemiSky: 0x3a4a70,
    hemiGround: 0x1a1712,
    hemiIntensity: 0.25,
    env: 0.06,
    stars: 1,
  },
  {
    alt: -4,
    sky: 0x34405e,
    light: 0x9fb4ff,
    lightIntensity: 0.05,
    hemiSky: 0x55607f,
    hemiGround: 0x3a3026,
    hemiIntensity: 0.45,
    env: 0.12,
    stars: 0,
  },
  {
    alt: 0,
    sky: 0xe7a27a,
    light: 0xff8a4a,
    lightIntensity: 0,
    hemiSky: 0xf0c8a8,
    hemiGround: 0x8a7055,
    hemiIntensity: 0.7,
    env: 0.2,
    stars: 0,
  },
  {
    alt: 10,
    sky: 0xe9cfb0,
    light: 0xffc58a,
    lightIntensity: 2.2,
    hemiSky: 0xe8e4f0,
    hemiGround: 0xb5a080,
    hemiIntensity: 1.0,
    env: 0.35,
    stars: 0,
  },
  {
    alt: 25,
    sky: 0xc4daeb,
    light: 0xffe4bd,
    lightIntensity: 3.2,
    hemiSky: 0xd7eaff,
    hemiGround: 0xb5a080,
    hemiIntensity: 1.3,
    env: 0.45,
    stars: 0,
  },
];

const COLOR_FIELDS = ["sky", "light", "hemiSky", "hemiGround"];
const NUMBER_FIELDS = ["lightIntensity", "hemiIntensity", "env", "stars"];

// Pre-convert hex colors once so blending happens in linear space.
const KEY_COLORS = KEYS.map((key) =>
  Object.fromEntries(
    COLOR_FIELDS.map((field) => [field, new THREE.Color(key[field])]),
  ),
);

function sunDirection(hours, target) {
  const h = ((hours - 12) / 24) * Math.PI * 2;
  const up = Math.cos(LATITUDE) * Math.cos(h);
  const north = -Math.sin(LATITUDE) * Math.cos(h);
  const east = -Math.sin(h);
  return target.set(east, up, -north).normalize();
}

function createStars() {
  const positions = new Float32Array(STAR_COUNT * 3);
  const point = new THREE.Vector3();

  for (let i = 0; i < STAR_COUNT; i++) {
    point.randomDirection();
    point.y = Math.abs(point.y);
    point.multiplyScalar(STAR_RADIUS).toArray(positions, i * 3);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));

  const material = new THREE.PointsMaterial({
    color: 0xffffff,
    size: 1.6,
    sizeAttenuation: false,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    fog: false,
  });

  const stars = new THREE.Points(geometry, material);
  stars.frustumCulled = false;
  stars.renderOrder = -1;
  stars.visible = false;
  return stars;
}

export function createDayNight({ scene, lights, camera, startHours = 8 }) {
  const { ambient, sun } = lights;

  if (!(scene.background instanceof THREE.Color)) {
    scene.background = new THREE.Color();
  }

  const stars = createStars();
  scene.add(stars);

  let hours = startHours;
  let playing = false;
  let speed;
  let followers = [];
  let animators = [];

  const direction = new THREE.Vector3();
  const look = {
    ...Object.fromEntries(COLOR_FIELDS.map((f) => [f, new THREE.Color()])),
    ...Object.fromEntries(NUMBER_FIELDS.map((f) => [f, 0])),
  };

  function sample(altitude) {
    const last = KEYS.length - 1;
    let i = 0;
    let t = 0;

    if (altitude <= KEYS[0].alt) {
      i = 0;
      t = 0;
    } else if (altitude >= KEYS[last].alt) {
      i = last - 1;
      t = 1;
    } else {
      while (altitude > KEYS[i + 1].alt) i++;
      t = (altitude - KEYS[i].alt) / (KEYS[i + 1].alt - KEYS[i].alt);
    }

    for (const field of COLOR_FIELDS) {
      look[field].lerpColors(KEY_COLORS[i][field], KEY_COLORS[i + 1][field], t);
    }
    for (const field of NUMBER_FIELDS) {
      look[field] = THREE.MathUtils.lerp(KEYS[i][field], KEYS[i + 1][field], t);
    }
  }

  function apply() {
    sunDirection(hours, direction);
    const altitude = THREE.MathUtils.radToDeg(Math.asin(direction.y));

    sample(altitude);

    // Below the horizon the key light becomes the moon, opposite the sun.
    if (altitude < 0) direction.negate();
    sun.position.copy(direction).multiplyScalar(LIGHT_DISTANCE);
    sun.color.copy(look.light);
    sun.intensity = look.lightIntensity;

    ambient.color.copy(look.hemiSky);
    ambient.groundColor.copy(look.hemiGround);
    ambient.intensity = look.hemiIntensity;

    scene.background.copy(look.sky);
    scene.fog?.color.copy(look.sky);
    scene.environmentIntensity = look.env;

    stars.material.opacity = look.stars;
    stars.visible = look.stars > 0.01;

    for (const follow of followers) follow(hours);

    sun.shadow.needsUpdate = true;
  }

  function update(delta) {
    stars.position.copy(camera.position);

    if (playing) {
      hours = (hours + (delta * speed) / 3600) % 24;
      apply();
    }

    for (const animate of animators) animate(delta, hours);
  }

  function setSpeed(value) {
    speed = value;
    setClockSpeed(speed);
    apply();
  }

  setSpeed(START_SPEED);

  return {
    update,
    getHours: () => hours,
    setHours(value) {
      hours = ((value % 24) + 24) % 24;
      apply();
    },
    // What in the model on view changes with the hour (see dailySchedule.js).
    setFollowers(list) {
      followers = list;
      apply();
    },
    // What moves on every frame (see everyFrame in dailySchedule.js).
    setAnimators(list) {
      animators = list;
    },
    getSpeed: () => speed,
    setSpeed,
    isPlaying: () => playing,
    setPlaying(value) {
      playing = Boolean(value);
    },
  };
}
