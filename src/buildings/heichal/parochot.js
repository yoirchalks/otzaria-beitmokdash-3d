import * as THREE from "three";
import { HEICHAL as H } from "./dimensions.js";

// Woven in techelet, argaman, tola'at shani and shesh (Shemot 26:31). The
// pattern is a reconstruction: fine stripes of the four colours.
function createParochetMaterial() {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 256;

  const ctx = canvas.getContext("2d");
  const colours = ["#2b3f8f", "#6b2357", "#a3242b", "#e9e2cf"];

  for (let y = 0; y < canvas.height; y += 4) {
    ctx.fillStyle = colours[(y / 4) % colours.length];
    ctx.fillRect(0, y, canvas.width, 4);
  }

  // A faint vertical weave.
  ctx.globalAlpha = 0.18;
  ctx.fillStyle = "#000";

  for (let x = 0; x < canvas.width; x += 2) {
    ctx.fillRect(x, 0, 1, canvas.height);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(4, 6);

  return new THREE.MeshStandardMaterial({ map: texture, roughness: 0.95 });
}

// Yoma 5:1; Rambam, Beit HaBechirah 4:2: in the Second Temple there was no
// wall at the amah traksin, but two curtains an amah apart. The outer was
// held open at the south and the inner at the north; they are shown hanging
// closed. Shekalim 8:5: a handbreadth thick.
export function createParochot(scene) {
  const material = createParochetMaterial();
  const thickness = 1 / 6;
  const geometry = new THREE.BoxGeometry(
    thickness,
    H.interiorHeight,
    H.interiorWidth,
  );

  for (const x of [H.heichalWest, H.kodeshEast]) {
    const curtain = new THREE.Mesh(geometry, material);

    curtain.position.set(
      x + (x === H.heichalWest ? -thickness / 2 : thickness / 2),
      H.interiorHeight / 2,
      0,
    );
    curtain.castShadow = true;
    curtain.receiveShadow = true;
    scene.add(curtain);
  }
}
