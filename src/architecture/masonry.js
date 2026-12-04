import * as THREE from "three";

// Boxes are [x0, x1, y0, y1, z0, z1].
const EPSILON = 1e-4;

function cutsAlong(axis, boxes) {
  const values = boxes
    .flatMap((box) => [box[axis * 2], box[axis * 2 + 1]])
    .sort((a, b) => a - b);

  return values.filter((v, i) => i === 0 || v - values[i - 1] > EPSILON);
}

// Cover the true cells of a 2D mask with as few rectangles as is easy.
function rectangles(mask, columns, rows, emit) {
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < columns; c++) {
      if (!mask[r * columns + c]) continue;

      let c1 = c + 1;
      while (c1 < columns && mask[r * columns + c1]) c1++;

      let r1 = r + 1;
      const rowFull = (row) => {
        for (let k = c; k < c1; k++) if (!mask[row * columns + k]) return false;
        return true;
      };
      while (r1 < rows && rowFull(r1)) r1++;

      for (let row = r; row < r1; row++) {
        mask.fill(0, row * columns + c, row * columns + c1);
      }

      emit(c, c1, r, r1);
    }
  }
}

// Masonry made of the union of `solids` with the `voids` (rooms, doorways)
// hollowed out of it, as one mesh of its exposed faces. The texture follows
// the position, so it runs on unbroken around the openings.
export function createMasonry(parent, solids, voids, material) {
  const cuts = [0, 1, 2].map((axis) => cutsAlong(axis, [...solids, ...voids]));
  const size = cuts.map((c) => c.length - 1);
  const filled = new Uint8Array(size[0] * size[1] * size[2]);
  const at = (i, j, k) => (i * size[1] + j) * size[2] + k;

  const fill = (box, value) => {
    const range = [0, 1, 2].map((axis) =>
      [box[axis * 2], box[axis * 2 + 1]].map((v) =>
        cuts[axis].findIndex((c) => Math.abs(c - v) <= EPSILON * 2),
      ),
    );

    for (let i = range[0][0]; i < range[0][1]; i++) {
      for (let j = range[1][0]; j < range[1][1]; j++) {
        for (let k = range[2][0]; k < range[2][1]; k++) {
          filled[at(i, j, k)] = value;
        }
      }
    }
  };

  solids.forEach((box) => fill(box, 1));
  voids.forEach((box) => fill(box, 0));

  // How far apart neighbours along each axis lie in `filled`.
  const stride = [size[1] * size[2], size[2], 1];

  const tileWidth = material.userData.tileWidth ?? 8;
  const tileHeight = material.userData.tileHeight ?? 8;
  const positions = [];
  const normals = [];
  const uvs = [];
  const index = [];

  for (let axis = 0; axis < 3; axis++) {
    // u, v follow the axis cyclically, so u x v points along +axis.
    const u = (axis + 1) % 3;
    const v = (axis + 2) % 3;

    for (let layer = 0; layer <= size[axis]; layer++) {
      for (const sign of [-1, 1]) {
        const mask = new Uint8Array(size[u] * size[v]);
        const inside = sign > 0 ? layer - 1 : layer;
        const beyond = inside + sign;

        if (inside < 0 || inside >= size[axis]) continue;

        const open = beyond < 0 || beyond >= size[axis];

        for (let b = 0; b < size[v]; b++) {
          for (let a = 0; a < size[u]; a++) {
            const cell = a * stride[u] + b * stride[v] + inside * stride[axis];

            if (filled[cell] && (open || !filled[cell + sign * stride[axis]])) {
              mask[b * size[u] + a] = 1;
            }
          }
        }

        rectangles(mask, size[u], size[v], (a0, a1, b0, b1) => {
          const first = positions.length / 3;

          for (const [a, b] of [
            [a0, b0],
            [a1, b0],
            [a1, b1],
            [a0, b1],
          ]) {
            const p = [];
            p[axis] = cuts[axis][layer];
            p[u] = cuts[u][a];
            p[v] = cuts[v][b];
            positions.push(...p);

            const n = [0, 0, 0];
            n[axis] = sign;
            normals.push(...n);

            uvs.push(
              (axis === 0 ? p[2] : p[0]) / tileWidth,
              (axis === 1 ? p[2] : p[1]) / tileHeight,
            );
          }

          const order = sign > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2];
          index.push(...order.map((i) => first + i));
        });
      }
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3),
  );
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(index);

  const mesh = new THREE.Mesh(geometry, material);

  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);

  return mesh;
}
