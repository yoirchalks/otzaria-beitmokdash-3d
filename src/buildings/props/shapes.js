import * as THREE from "three";

// Props stand on y = 0 of their own group and face +Z. Sizes are in amot and,
// with the props' forms, are reconstruction.

// Puts a prop in `parent`, turned about the vertical.
export function place(parent, prop, [x, y, z], turn = 0, options = {}) {
  const group = new THREE.Group();

  group.position.set(x, y, z);
  group.rotation.y = turn;
  parent.add(group);
  prop(group, options);

  return group;
}

const coloured = new Map();

// The geometry with a colour on all its vertices.
function withColour(geometry, { r, g, b }) {
  const key = [geometry.uuid, r, g, b].join();

  if (!coloured.has(key)) {
    const copy = geometry.clone();
    const { count } = copy.attributes.position;
    const colours = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) colours.set([r, g, b], i * 3);

    copy.setAttribute("color", new THREE.BufferAttribute(colours, 3));
    coloured.set(key, copy);
  }

  return coloured.get(key);
}

// `finish` is one of those in materials.js.
export function add(
  parent,
  geometry,
  finish,
  [x, y, z] = [0, 0, 0],
  { rotation = [0, 0, 0], scale = [1, 1, 1] } = {},
) {
  const mesh = new THREE.Mesh(
    withColour(geometry, finish.color),
    finish.material,
  );

  mesh.position.set(x, y, z);
  mesh.rotation.set(...rotation);
  mesh.scale.set(...scale);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);

  return mesh;
}

const cube = new THREE.BoxGeometry(1, 1, 1);

// A box standing on y, centred at x and z.
export function box(parent, [w, h, d], [x, y, z], finish) {
  return add(parent, cube, finish, [x, y + h / 2, z], { scale: [w, h, d] });
}

export function lathe(profile, segments = 12) {
  return new THREE.LatheGeometry(
    profile.map(([r, y]) => new THREE.Vector2(r, y)),
    segments,
  );
}
