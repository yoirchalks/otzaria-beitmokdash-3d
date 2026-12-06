import * as THREE from "three";

// The props' colours are kept in their geometry (see shapes.js), so that a
// room's props merge into a few meshes whatever their colours.
const shared = (options) =>
  new THREE.MeshStandardMaterial({
    vertexColors: true,
    side: THREE.DoubleSide,
    ...options,
  });

const matteMaterial = shared({ roughness: 0.9 });
const metalMaterial = shared({ metalness: 0.85, roughness: 0.35 });
const smoothMaterial = shared({ roughness: 0.15 });

const finish = (material) => (color) => ({
  color: new THREE.Color(color),
  material,
});
export const matte = finish(matteMaterial);
export const metal = finish(metalMaterial);
export const smooth = finish(smoothMaterial);

export const P = {
  wood: matte(0x8a6139),
  log: matte(0x6f5136),
  wicker: matte(0xb08a4e),
  clay: matte(0xb06a3f),
  darkClay: matte(0x6e3d33),
  stone: matte(0xd8c8a9),
  marble: matte(0xe9e4da),
  linen: matte(0xf1ece0),
  sacking: matte(0xcdbb94),
  white: matte(0xf7f5ef),
  bread: matte(0xc98f4b),
  hide: matte(0xa9794f),
  flesh: matte(0xb5685c),
  wool: matte(0xe8e0cf),
  dove: matte(0x9aa0ab),
  dark: matte(0x2b2420),
  crimson: matte(0x9c2f2a),
  blue: matte(0x34507c),
  saffron: matte(0xc9852a),
  spice: matte(0x7a4a24),
  iron: metal(0x55565a),
  brass: metal(0xc9a24e),
  silver: metal(0xd5d8dc),
  water: smooth(0x3c6f78),
};
