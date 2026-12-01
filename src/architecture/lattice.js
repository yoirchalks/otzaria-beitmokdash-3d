import * as THREE from "three";

export function createLattice(
  scene,
  material,
  {
    start,
    end,
    height = 10 / 6,
    spacing = 0.55,
    thickness = 0.09,
    postSpacing = 5,
  },
) {
  const a = new THREE.Vector3(...start);
  const b = new THREE.Vector3(...end);

  const length = a.distanceTo(b);

  if (length <= 0) return;

  const direction = b.clone().sub(a).normalize();

  const center = a.clone().add(b).multiplyScalar(0.5);

  const group = new THREE.Group();

  group.position.copy(center);

  group.rotation.y = -Math.atan2(direction.z, direction.x);

  const pieces = [];

  function addPiece(x1, y1, x2, y2, width) {
    const dx = x2 - x1;
    const dy = y2 - y1;

    pieces.push({
      x: (x1 + x2) / 2,
      y: (y1 + y2) / 2,
      length: Math.hypot(dx, dy),
      angle: Math.atan2(dy, dx),
      width,
    });
  }

  const railHeight = 0.12;
  const bottom = railHeight;
  const top = height - railHeight;

  // Diagonal lattice slats, clipped at both ends.
  for (const slope of [-1, 1]) {
    for (let x = -height; x <= length + height; x += spacing) {
      const offset = slope === 1 ? x : x + height;

      const t0 = Math.max(
        bottom,
        Math.min(-offset / slope, (length - offset) / slope),
      );

      const t1 = Math.min(
        top,
        Math.max(-offset / slope, (length - offset) / slope),
      );

      if (t1 <= t0) continue;

      addPiece(
        offset + slope * t0 - length / 2,
        t0,
        offset + slope * t1 - length / 2,
        t1,
        thickness,
      );
    }
  }

  // Upper and lower wooden rails.
  for (const y of [railHeight / 2, height - railHeight / 2]) {
    addPiece(-length / 2, y, length / 2, y, railHeight);
  }

  // Vertical support posts.
  const postCount = Math.ceil(length / postSpacing);

  for (let i = 0; i <= postCount; i++) {
    const x = -length / 2 + (length * i) / postCount;

    addPiece(x, 0, x, height, 0.19);
  }

  const geometry = new THREE.BoxGeometry(1, 1, 1);

  const mesh = new THREE.InstancedMesh(geometry, material, pieces.length);

  const dummy = new THREE.Object3D();

  pieces.forEach((piece, i) => {
    dummy.position.set(piece.x, piece.y, 0);
    dummy.rotation.set(0, 0, piece.angle);

    dummy.scale.set(piece.length, piece.width, thickness);

    dummy.updateMatrix();

    mesh.setMatrixAt(i, dummy.matrix);
  });

  mesh.instanceMatrix.needsUpdate = true;
  mesh.computeBoundingSphere();

  mesh.castShadow = true;
  mesh.receiveShadow = true;

  // Flag for the static mesh optimizer.
  mesh.userData.skipBatching = true;

  group.add(mesh);
  scene.add(group);

  return group;
}
