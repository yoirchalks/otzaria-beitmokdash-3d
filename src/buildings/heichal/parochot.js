import { opinions } from "../../opinions.js";
import * as THREE from "three";
import { HEICHAL as H } from "./dimensions.js";
import { lion, eagle } from "./parochetArt.js";
import {
  BORDER,
  borderTexture,
  cloth,
  createFace,
  fieldTexture,
  groundTexture,
  weaveMaps,
} from "./weaving.js";

// Reconstruction: the figures in a field of four across and nine up.
const COLUMNS = 4;
const ROWS = 9;

// Yoma 5:1; Rambam, Beit HaBechirah 4:2: in the Second Temple there was no
// wall at the amah traksin, but two curtains an amah apart. The outer was
// held open at the south and the inner at the north: the Kohen Gadol went
// in at the south, walked north between them, and entered the Kodesh
// HaKodashim at the north. Shekalim 8:5: a handbreadth thick.
//
// Shemot 26:31: "ma'aseh choshev, keruvim". Yoma 72b: choshev is woven
// work, so a different figure on each face; Rashi (Shemot 26:1): a lion on
// one face and an eagle on the other.
export function createParochot(scene) {
  const thickness = 1 / 6;
  // Reconstruction: how wide each curtain is held open.
  const opening = 2;
  const width = H.interiorWidth - opening;
  const height = H.interiorHeight;

  const weave = weaveMaps();
  const tileWidth = (width - 2 * BORDER) / COLUMNS;
  const tileHeight = (height - 2 * BORDER) / ROWS;
  const lionField = cloth(
    fieldTexture(lion(), 3, tileWidth, tileHeight),
    weave,
  );
  const eagleField = cloth(
    fieldTexture(eagle(), 5, tileWidth, tileHeight),
    weave,
  );
  const border = cloth(borderTexture(), weave);
  const ground = cloth(groundTexture(), weave);
  // Rolled-back edge at each opening, covering the curtain's edge.
  const roll = new THREE.CylinderGeometry(
    thickness * 0.65,
    thickness * 0.65,
    height,
    12,
  );

  const curtains = [
    // Outer: on the Heichal side of the amah, open at the south (-z).
    { x: H.heichalWest + thickness / 2, openSide: -1 },
    // Inner: on the Kodesh HaKodashim side, open at the north (+z).
    { x: H.kodeshEast - thickness / 2, openSide: 1 },
  ];

  // The fields of a full-width curtain, its tiles drawn to fit it.
  const wideTile = (H.interiorWidth - 2 * BORDER) / COLUMNS;
  const wideFields = () => [
    cloth(fieldTexture(lion(), 3, wideTile, tileHeight), weave),
    cloth(fieldTexture(eagle(), 5, wideTile, tileHeight), weave),
  ];

  // Yoma 5:1, R. Yossi: there was only one parochet. Reconstruction: in the
  // middle of the amah, hung across the whole width and drawn shut.
  opinions(scene, "parochot", (group, option) => {
    if (option === "rabbiYossi") {
      const x = (H.heichalWest + H.kodeshEast) / 2;

      hangOne(group, x, 0, H.interiorWidth, wideFields());
      return;
    }

    for (const { x, openSide } of curtains) {
      hangOne(group, x, openSide, width, [lionField, eagleField]);
    }
  });

  function hangOne(group, x, openSide, across, [front, back]) {
    const z = -openSide * (opening / 2);

    // Reconstruction: the lion faces east (toward the Heichal) on both.
    for (const [facing, field] of [
      [1, front],
      [-1, back],
    ]) {
      const face = createFace(field, border, across, height);

      face.position.set(x + (facing * thickness) / 2, height / 2, z);
      face.rotation.y = (facing * Math.PI) / 2;
      group.add(face);
    }

    if (!openSide) return;

    const gathered = new THREE.Mesh(roll, ground);

    gathered.position.set(
      x,
      height / 2,
      openSide * (H.interiorWidth / 2 - opening),
    );
    gathered.castShadow = true;
    group.add(gathered);
  }
}
