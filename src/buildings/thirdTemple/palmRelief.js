import * as THREE from "three";

// A palm carved in relief on a wall facing east, at `x`. Reconstruction: the
// drawing.
export function createPalmRelief(parent, material, { x, y, z, height }) {
  const palm = new THREE.Group();
  const crown = height * 0.78;
  const rings = 14;
  const add = (geometry) => {
    const mesh = new THREE.Mesh(geometry, material);

    mesh.castShadow = true;
    mesh.receiveShadow = true;
    palm.add(mesh);

    return mesh;
  };

  // A corbel under it.
  add(new THREE.BoxGeometry(3, 1, 3)).position.y = -0.5;

  // The trunk: each ring widens upward, like the stumps of old fronds.
  for (let i = 0; i < rings; i++) {
    const r = 0.95 - (i / rings) * 0.3;
    const step = crown / rings;

    add(new THREE.CylinderGeometry(r * 1.15, r * 0.9, step, 12)).position.y =
      (i + 0.5) * step;
  }

  for (let i = 0; i < 11; i++) {
    const angle = Math.PI * (-0.12 + (i / 10) * 1.24);
    const [out, up] = [Math.cos(angle) * 3.8, Math.sin(angle) * height * 0.2];
    const frond = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(0, crown, 0),
      new THREE.Vector3(0.9, crown + up * 0.8 + 1.8, out * 0.6),
      new THREE.Vector3(0.2, crown + up - 0.6, out),
    );

    add(new THREE.TubeGeometry(frond, 10, 0.28, 6));
  }

  // Sunk halfway into the wall.
  palm.scale.x = 0.6;
  palm.position.set(x, y, z);
  parent.add(palm);
}
