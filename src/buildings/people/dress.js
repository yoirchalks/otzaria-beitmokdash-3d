import { createFigure, finishFigure } from "./figure.js";
import {
  avnet,
  choshen,
  ephod,
  ktonet,
  leviClothes,
  meil,
  michnasayim,
  migbaat,
  mitznefet,
  ownClothes,
  tzitz,
  womanClothes,
} from "./garments.js";

// Dressed people, ready to put in place.

export const NORTH = 0;
export const SOUTH = Math.PI;
export const EAST = Math.PI / 2;

export function kohenHediot() {
  const figure = createFigure("kohenHediot");

  michnasayim(figure);
  ktonet(figure);
  avnet(figure, { hediot: true });
  migbaat(figure);

  return figure;
}

// Rashi, Shemot 28:4: the avnet over the ktonet, the ephod over the me'il.
export function kohenGadol() {
  const figure = createFigure("kohenGadol");

  michnasayim(figure);
  ktonet(figure);
  avnet(figure);
  meil(figure);
  ephod(figure);
  choshen(figure);
  mitznefet(figure);
  tzitz(figure);

  return figure;
}

export function levi(id = "levi", colours) {
  const figure = createFigure(id);

  leviClothes(figure, colours);

  return figure;
}

export function put(parent, figure, [x, y, z], turn = 0) {
  finishFigure(figure);
  figure.root.position.set(x, y, z);
  figure.root.rotation.y = turn;
  parent.add(figure.root);

  return figure;
}

// A Yisrael, and a woman, in their own clothes.
export function yisrael(colours) {
  const figure = createFigure("yisrael");

  ownClothes(figure, colours);

  return figure;
}

export function woman(colours) {
  const figure = createFigure("isha", { beard: false });

  womanClothes(figure, colours);

  return figure;
}
