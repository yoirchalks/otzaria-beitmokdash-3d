// The figures and ornament woven into the parochot, as layers of SVG path
// data drawn in order. Figures are drawn on a 1000 x 1000 square. Pure
// geometry with no three.js, so it can be drawn on any canvas.
//
// A layer is one of:
//   { d, fill?, stroke?, width?, opacity?, cap? }  a path
//   { hatch: d, color, spacing, width }            horizontal hatching
//                                                  (weft-wise shading)
//   { clip: d, layers }                            layers clipped to d

// Thread colours: techelet, argaman, tola'at shani and shesh (Shemot
// 26:31), each in a deep, middle and light shade. The shades themselves
// are reconstruction.
export const THREAD = {
  techeletDeep: "#141f4a",
  techelet: "#1f2f68",
  techeletLight: "#34498c",
  argamanDeep: "#2e0e29",
  argaman: "#561c48",
  argamanLight: "#7e3c69",
  shaniDeep: "#681521",
  shani: "#94232e",
  shaniLight: "#bd463b",
  shesh: "#ece3cc",
  sheshShade: "#cfbd9a",
  sheshDeep: "#a58a6d",
};

const T = THREAD;
const OUTLINE = T.argamanDeep;

const r1 = (n) => Math.round(n * 10) / 10;
const p = ([x, y]) => `${r1(x)} ${r1(y)}`;
const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
const mul = (a, k) => [a[0] * k, a[1] * k];
const dir = (degrees) => {
  const a = (degrees * Math.PI) / 180;

  return [Math.cos(a), Math.sin(a)];
};
const norm = (v) => mul(v, 1 / Math.hypot(v[0], v[1]));

// A pointed leaf, lock of hair or feather from `base` to `tip`, about
// `width` across, its midline bowed sideways by `bend`.
export function leaf(base, tip, width, bend = 0) {
  const length = Math.hypot(tip[0] - base[0], tip[1] - base[1]);
  const u = norm([tip[0] - base[0], tip[1] - base[1]]);
  const n = [-u[1], u[0]];
  const at = (along, side) =>
    add(base, add(mul(u, length * along), mul(n, side)));
  const w = width / 2;

  return (
    `M${p(base)}` +
    `C${p(at(0.18, w * 1.35 + bend * 0.6))} ${p(at(0.68, w * 1.15 + bend))} ${p(tip)}` +
    `C${p(at(0.68, -w * 1.15 + bend))} ${p(at(0.18, -w * 1.35 + bend * 0.6))} ${p(base)}Z`
  );
}

// The midline of a leaf(), from `from` to `to` of its length.
function spine(base, tip, bend = 0, from = 0.15, to = 0.85) {
  const u = norm([tip[0] - base[0], tip[1] - base[1]]);
  const n = [-u[1], u[0]];
  const length = Math.hypot(tip[0] - base[0], tip[1] - base[1]);
  const at = (along) =>
    add(base, add(mul(u, length * along), mul(n, bend * 0.75)));

  return `M${p(at(from))}Q${p(add(at(0.5), mul(n, bend * 0.3)))} ${p(at(to))}`;
}

export function circle([x, y], r) {
  return `M${r1(x - r)} ${r1(y)}a${r1(r)} ${r1(r)} 0 1 0 ${r1(2 * r)} 0a${r1(r)} ${r1(r)} 0 1 0 ${r1(-2 * r)} 0Z`;
}

function ellipse([x, y], rx, ry) {
  return `M${r1(x - rx)} ${r1(y)}a${r1(rx)} ${r1(ry)} 0 1 0 ${r1(2 * rx)} 0a${r1(rx)} ${r1(ry)} 0 1 0 ${r1(-2 * rx)} 0Z`;
}

// A rounded feather seen from above, hanging from a straight top edge.
function scaleFeather([x, y], w, h) {
  return `M${r1(x - w / 2)} ${r1(y)}C${r1(x - w / 2)} ${r1(y + h * 1.33)} ${r1(x + w / 2)} ${r1(y + h * 1.33)} ${r1(x + w / 2)} ${r1(y)}Z`;
}

// A lock or feather with its outline and a pale midline thread.
function lock(layers, base, tip, width, bend, fill, highlight = T.shesh) {
  layers.push({
    d: leaf(base, tip, width, bend),
    fill,
    stroke: OUTLINE,
    width: 2.2,
  });
  layers.push({
    d: spine(base, tip, bend, 0.22, 0.8),
    stroke: highlight,
    width: 2,
    opacity: 0.55,
    cap: "round",
  });
}

function quad(a, c, b, t) {
  const s = 1 - t;

  return [
    s * s * a[0] + 2 * s * t * c[0] + t * t * b[0],
    s * s * a[1] + 2 * s * t * c[1] + t * t * b[1],
  ];
}

// ---------------------------------------------------------------------
// The lion: striding, in profile, facing right.
// ---------------------------------------------------------------------

const LION_BODY =
  "M600 440C520 446 440 458 400 456C340 452 290 438 250 444" +
  "C220 448 198 462 188 490C172 540 172 610 188 668" +
  "C196 698 204 720 204 748C204 790 214 840 220 872" +
  "C224 888 232 897 248 898L296 898C316 898 322 882 308 872" +
  "C292 864 282 852 278 832C272 800 268 770 270 742" +
  "C274 700 296 664 330 636C400 640 470 660 540 668" +
  "C572 670 590 678 594 700C598 744 594 800 598 850" +
  "C598 872 604 890 622 897L690 898C712 898 718 882 704 872" +
  "C688 864 676 852 672 830C668 790 670 744 682 704" +
  "C694 664 716 630 732 596C746 560 752 520 740 486" +
  "C716 452 664 436 600 440Z";

const LION_FAR_FORELEG =
  "M640 640C668 662 700 720 726 780C740 812 752 846 760 868" +
  "C764 884 772 894 790 897L836 898C852 898 854 884 842 876" +
  "C826 868 808 862 796 846C776 812 752 756 720 690" +
  "C706 660 690 632 672 610Z";

const LION_FAR_HINDLEG =
  "M240 560C210 610 170 680 140 740C124 772 112 820 108 860" +
  "C106 880 112 894 128 897L186 898C202 898 204 884 192 876" +
  "C172 866 160 852 162 828C166 796 186 752 214 710" +
  "C236 676 262 640 280 610Z";

const LION_HEAD =
  "M742 338C770 316 815 314 846 334C862 345 876 362 886 378" +
  "C893 388 898 398 895 407C892 414 884 417 876 418" +
  "C874 426 868 433 858 436L818 440L852 452" +
  "C862 456 864 466 856 472C838 486 800 490 768 478" +
  "C742 466 728 440 728 405C728 375 732 352 742 338Z";

const LION_TAIL = "M214 482C150 476 108 540 118 616C126 676 102 716 74 702";

// Where the mane grows, just inside the back of the face from the crown
// to under the chin, and where it ends, matched point for point.
const LION_MANE_ROOT = [
  [768, 320],
  [744, 346],
  [733, 384],
  [733, 424],
  [746, 458],
  [774, 476],
  [812, 484],
];
const LION_MANE_EDGE = [
  [716, 266],
  [618, 304],
  [548, 376],
  [528, 466],
  [566, 566],
  [652, 636],
  [772, 640],
];

export function lion() {
  const L = [];

  // Tail, ending in a tuft.
  L.push({ d: LION_TAIL, stroke: OUTLINE, width: 21, cap: "round" });
  L.push({ d: LION_TAIL, stroke: T.sheshShade, width: 15, cap: "round" });

  const tuft = [76, 702];

  for (let i = 0; i < 6; i++) {
    const angle = 150 + i * 19;
    const tip = add(tuft, mul(dir(angle), 46 + (i % 2) * 10));

    lock(
      L,
      add(tuft, mul(dir(angle), -6)),
      tip,
      22,
      i % 2 ? 4 : -4,
      [T.shani, T.argaman][i % 2],
    );
  }

  // The far legs, in shadow.
  for (const d of [LION_FAR_HINDLEG, LION_FAR_FORELEG]) {
    L.push({ d, fill: T.sheshShade, stroke: OUTLINE, width: 2.6 });
    L.push({
      clip: d,
      layers: [
        { hatch: d, color: T.sheshDeep, spacing: 7, width: 3, opacity: 0.45 },
      ],
    });
  }

  // The near body and legs.
  L.push({ d: LION_BODY, fill: T.shesh });
  L.push({
    clip: LION_BODY,
    layers: [
      // Underside: belly and the tops of the legs.
      {
        hatch:
          "M150 640C300 600 520 630 760 600L760 720C600 730 400 700 150 712Z",
        color: T.sheshShade,
        spacing: 6,
        width: 3,
      },
      // Back of the haunch.
      {
        hatch: "M150 470C232 520 252 640 236 800L150 800Z",
        color: T.sheshShade,
        spacing: 6,
        width: 3,
      },
      // Behind the near foreleg and down the back of the shins.
      {
        hatch:
          "M584 600C612 660 618 760 610 900L630 900C640 780 636 650 606 590Z" +
          "M196 700C206 760 214 830 214 900L234 900C230 820 222 760 214 700Z",
        color: T.sheshDeep,
        spacing: 6,
        width: 2.6,
      },
    ],
  });
  L.push({ d: LION_BODY, stroke: OUTLINE, width: 3 });

  // Musculature, ribs, joints and toes.
  const muscle = [
    "M548 470C588 500 610 560 604 622",
    "M598 646C608 656 612 670 606 684",
    "M446 512C458 552 456 596 446 630",
    "M486 506C498 548 496 592 488 628",
    "M406 518C416 552 414 590 406 620",
    "M250 496C292 532 318 594 300 648",
    "M232 640C246 664 260 694 266 726",
    "M204 756C214 762 226 770 234 782",
    "M610 716C618 768 616 812 612 852",
    "M680 878L683 897M664 873L666 897M651 868L652 896",
    "M288 879L291 897M274 873L276 897M260 866L262 896",
    "M824 879L828 897M810 872L812 896",
  ];

  for (const d of muscle) {
    L.push({ d, stroke: T.sheshDeep, width: 2.6, cap: "round" });
  }

  // Claws at the front of the near paws.
  for (const [x, y] of [
    [708, 884],
    [310, 884],
    [846, 884],
  ]) {
    L.push({
      d: `M${x - 4} ${y - 6}C${x + 6} ${y - 4} ${x + 10} ${y + 4} ${x + 8} ${y + 12}`,
      stroke: OUTLINE,
      width: 3,
      cap: "round",
    });
  }

  // A fringe of long hair along the belly.
  for (let i = 0; i < 9; i++) {
    const x = 556 - i * 24;
    const base = [x, 662 - (556 - x) * 0.11 + Math.sin(i * 1.3) * 3];
    const tip = add(base, [-16, 44 + (i % 3) * 6]);

    lock(L, base, tip, 20, i % 2 ? 3 : -3, i % 2 ? T.argaman : T.shani);
  }

  // The mane grows from under the back of the face, from the crown round
  // the cheek to under the jaw (LION_MANE_ROOT), and falls back over the
  // neck to the shoulder and down the chest (LION_MANE_EDGE).
  const along = (points, s) => {
    const x = s * (points.length - 1);
    const i = Math.min(Math.floor(x), points.length - 2);

    return add(mul(points[i], 1 - (x - i)), mul(points[i + 1], x - i));
  };

  // A solid underlayer, so no ground shows between the locks.
  L.push({
    d: `M${[...LION_MANE_ROOT, ...[...LION_MANE_EDGE].reverse()].map(p).join("L")}Z`,
    fill: T.argamanDeep,
  });

  // Rows of locks, outermost first; the innermost row starts under the
  // face, so the face covers its roots.
  const rows = [
    { at: 0.66, count: 22, fill: T.argaman },
    { at: 0.42, count: 19, fill: T.shaniDeep },
    { at: 0.18, count: 16, fill: T.shani },
    { at: -0.06, count: 13, fill: T.shaniLight },
  ];

  rows.forEach((row, k) => {
    for (let i = 0; i < row.count; i++) {
      const s = (i + 0.25 + (k % 2) * 0.5) / row.count;
      const root = along(LION_MANE_ROOT, s);
      const edge = along(LION_MANE_EDGE, s);
      const reach = Math.hypot(edge[0] - root[0], edge[1] - root[1]);
      const base = add(
        root,
        mul([edge[0] - root[0], edge[1] - root[1]], row.at),
      );
      // Hair falls outward and a little down.
      const flow = norm(
        add(norm([edge[0] - root[0], edge[1] - root[1]]), [0, 0.3]),
      );
      const length = reach * (0.48 + 0.06 * ((i * 7) % 3));
      const tip = add(base, mul(flow, length));

      lock(L, base, tip, 10 + length * 0.25, (i % 2 ? 1 : -1) * 8, row.fill);
    }
  });

  // Ear, standing out of the mane.
  L.push({
    d: "M752 336C740 318 746 298 762 296C778 296 786 312 778 330Z",
    fill: T.sheshShade,
    stroke: OUTLINE,
    width: 2.6,
  });
  L.push({
    d: "M758 326C754 316 758 306 765 305",
    stroke: T.sheshDeep,
    width: 2.6,
    cap: "round",
  });

  // Head.
  L.push({ d: LION_HEAD, fill: T.shesh });
  L.push({
    clip: LION_HEAD,
    layers: [
      {
        hatch: "M720 420C760 470 820 470 880 450L880 500L720 500Z",
        color: T.sheshShade,
        spacing: 6,
        width: 3,
      },
      {
        hatch: "M720 330C740 380 740 430 760 480L720 480Z",
        color: T.sheshShade,
        spacing: 6,
        width: 3,
      },
    ],
  });
  L.push({ d: LION_HEAD, stroke: OUTLINE, width: 3 });

  // Open mouth, tongue and fangs.
  L.push({ d: "M858 436L818 440L852 452Z", fill: T.shaniDeep });
  L.push({
    d: "M824 441C836 444 846 447 851 451C840 452 830 448 824 441Z",
    fill: T.shaniLight,
  });
  L.push({
    d: "M857 436L852 448L848 437Z",
    fill: T.shesh,
    stroke: OUTLINE,
    width: 1.4,
  });
  L.push({
    d: "M846 451L844 442L839 450Z",
    fill: T.shesh,
    stroke: OUTLINE,
    width: 1.4,
  });

  // Nose.
  L.push({
    d: "M882 380C891 385 897 395 895 405C889 401 882 398 875 396Z",
    fill: T.argamanDeep,
  });

  // Eye under a heavy brow.
  L.push({
    d: "M798 354C806 345 820 344 830 350C821 357 808 359 798 354Z",
    fill: T.sheshShade,
    stroke: OUTLINE,
    width: 2,
  });
  L.push({ d: circle([817, 351], 4.2), fill: T.techeletDeep });
  L.push({
    d: "M790 344C804 331 826 332 842 345",
    stroke: OUTLINE,
    width: 3.4,
    cap: "round",
  });

  // Face: muzzle, cheek and brow lines, whisker spots.
  const face = [
    "M810 362C818 380 822 402 818 428",
    "M846 360C856 366 864 374 870 384",
    "M838 352C846 356 852 362 856 370",
    "M770 360C782 352 794 350 804 352",
    "M744 372C746 392 748 412 754 432",
    "M752 450C766 462 784 468 802 470",
  ];

  for (const d of face) {
    L.push({ d, stroke: T.sheshDeep, width: 2.4, cap: "round" });
  }

  for (const [x, y] of [
    [846, 412],
    [856, 416],
    [866, 420],
    [850, 422],
    [860, 426],
    [842, 402],
    [852, 405],
    [862, 408],
  ]) {
    L.push({ d: circle([x, y], 1.8), fill: T.sheshDeep });
  }

  return L;
}

// ---------------------------------------------------------------------
// The eagle: wings spread and raised, seen from the front, head turned
// to the right.
// ---------------------------------------------------------------------

const EAGLE_HEAD =
  "M470 300C465 260 490 232 525 230C555 228 578 245 588 262" +
  "C600 262 615 270 620 285C626 300 620 318 606 326" +
  "C608 314 604 306 596 304C590 312 580 316 568 316" +
  "C550 320 535 330 528 345C515 360 490 362 476 345" +
  "C468 332 468 315 470 300Z";

const EAGLE_BEAK =
  "M584 262C600 260 616 270 621 286C626 302 620 318 606 326" +
  "C608 314 604 306 596 304C590 311 580 314 568 315" +
  "C572 300 576 280 584 262Z";

const EAGLE_BODY = ellipse([500, 520], 80, 152);

// One wing, drawn on the left; `side` 1 mirrors it to the right.
function wing(L, side) {
  const X = ([x, y]) => [side > 0 ? 1000 - x : x, y];
  const shoulder = [452, 418];
  const elbow = [356, 296];
  const wrist = [226, 270];
  const arm = (t) => quad(shoulder, elbow, wrist, t);
  // Angles are drawn for the left wing; mirror them for the right.
  const A = (degrees) => (side > 0 ? 180 - degrees : degrees);

  // Primaries, fanning from the wrist up and out.
  for (let i = 0; i < 7; i++) {
    const t = 1 - i * 0.03;
    const angle = 236 - i * 11;
    const base = arm(t);
    const length = 168 + Math.sin((i / 6) * Math.PI) * 34;
    const tip = add(base, mul(dir(angle), length));

    L.push({
      d: leaf(X(base), X(tip), 36, side * 5),
      fill: T.argaman,
      stroke: OUTLINE,
      width: 2.2,
    });
    // A pale edge along each feather.
    L.push({
      d: spine(X(base), X(tip), side * 5 + 9 * -side, 0.25, 0.9),
      stroke: T.argamanLight,
      width: 3,
      cap: "round",
    });
    L.push({
      d: spine(X(base), X(tip), side * 5, 0.1, 0.92),
      stroke: T.shesh,
      width: 1.8,
      opacity: 0.7,
      cap: "round",
    });
  }

  // Secondaries, hanging from the arm.
  for (let i = 0; i < 9; i++) {
    const t = 0.06 + i * 0.09;
    const angle = 100 + i * 6.2;
    const base = arm(t);
    const length = 168 + i * 3;
    const tip = add(base, mul(dir(angle), length));
    const band = add(base, mul(dir(angle), length * 0.7));

    L.push({
      d: leaf(X(base), X(tip), 40, side * -4),
      fill: T.shesh,
      stroke: OUTLINE,
      width: 2.2,
    });
    L.push({
      clip: leaf(X(base), X(tip), 40, side * -4),
      layers: [
        { d: circle(X(tip), length * 0.3), fill: T.shani },
        {
          hatch: leaf(X(base), X(band), 40, side * -4),
          color: T.sheshShade,
          spacing: 6,
          width: 2.6,
        },
      ],
    });
    L.push({
      d: spine(X(base), X(tip), side * -4, 0.05, 0.95),
      stroke: T.sheshDeep,
      width: 1.8,
      cap: "round",
    });
  }

  // Coverts, in rows over the base of the secondaries; lowest row first.
  const covertRows = [
    { offset: 74, length: 74, fill: T.argamanLight },
    { offset: 46, length: 66, fill: T.sheshShade },
    { offset: 20, length: 58, fill: T.shesh },
  ];

  for (const row of covertRows) {
    for (let i = 0; i < 10; i++) {
      const t = 0.08 + i * 0.085;
      const angle = 100 + i * 6.2;
      const base = add(arm(t), mul(dir(angle), row.offset - row.length * 0.55));
      const tip = add(base, mul(dir(angle), row.length));

      L.push({
        d: leaf(X(base), X(tip), 34, 0),
        fill: row.fill,
        stroke: OUTLINE,
        width: 2,
      });
    }
  }

  // The leading edge of the wing.
  const edge = `M${p(X(shoulder))}Q${p(X(elbow))} ${p(X(wrist))}`;

  L.push({ d: edge, stroke: OUTLINE, width: 30, cap: "round" });
  L.push({ d: edge, stroke: T.shani, width: 25, cap: "round" });

  for (let i = 1; i < 12; i++) {
    L.push({ d: circle(X(arm(i / 12)), 3.4), fill: T.shesh });
  }
}

export function eagle() {
  const L = [];

  // Tail, a fan between the legs.
  for (let i = 0; i < 7; i++) {
    const angle = 72 + i * 6;
    const base = [500, 630];
    const tip = add(base, mul(dir(angle), 214));
    const d = leaf(base, tip, 44, 0);

    L.push({ d, fill: T.shesh, stroke: OUTLINE, width: 2.2 });
    L.push({
      clip: d,
      layers: [
        { d: circle(tip, 46), fill: T.argaman },
        { d: circle(tip, 64), stroke: T.shani, width: 8 },
      ],
    });
    L.push({ d, stroke: OUTLINE, width: 2.2 });
    L.push({
      d: spine(base, tip, 0, 0.3, 0.96),
      stroke: T.sheshDeep,
      width: 1.8,
    });
  }

  wing(L, -1);
  wing(L, 1);

  // Legs: feathered thighs, scaled shanks and talons.
  for (const side of [-1, 1]) {
    const X = ([x, y]) => [500 + side * (500 - x), y];

    for (let i = 0; i < 4; i++) {
      const base = [478 - i * 8, 610 + i * 10];
      const tip = [446 - i * 6, 712 + i * 12];

      L.push({
        d: leaf(X(base), X(tip), 46, side * -4),
        fill: i % 2 ? T.sheshShade : T.shesh,
        stroke: OUTLINE,
        width: 2.2,
      });
    }

    const shank = `M${p(X([444, 736]))}L${p(X([424, 800]))}`;

    L.push({ d: shank, stroke: OUTLINE, width: 22, cap: "round" });
    L.push({ d: shank, stroke: T.sheshShade, width: 16, cap: "round" });

    for (let i = 0; i < 4; i++) {
      const y = 748 + i * 14;
      const x = 441 - i * 4.4;

      L.push({
        d: `M${p(X([x - 7, y]))}L${p(X([x + 7, y + 2]))}`,
        stroke: T.sheshDeep,
        width: 2,
      });
    }

    // Toes spread, each ending in a curved talon.
    const foot = [424, 802];

    for (const [angle, length] of [
      [196, 46],
      [148, 50],
      [104, 44],
      [282, 30],
    ]) {
      const tip = add(foot, mul(dir(angle), length));
      const toe = `M${p(X(foot))}L${p(X(tip))}`;
      const hook = add(tip, mul(dir(angle + 70), 14));

      L.push({ d: toe, stroke: OUTLINE, width: 14, cap: "round" });
      L.push({ d: toe, stroke: T.sheshShade, width: 9, cap: "round" });
      L.push({
        d: `M${p(X(tip))}Q${p(X(add(tip, mul(dir(angle), 12))))} ${p(X(hook))}`,
        stroke: OUTLINE,
        width: 5,
        cap: "round",
      });
    }
  }

  // Body, covered in rows of breast feathers.
  L.push({ d: EAGLE_BODY, fill: T.shesh });

  const breast = [];

  for (let row = 0; row < 12; row++) {
    const y = 640 - row * 22;
    const shift = row % 2 ? 14 : 0;

    for (let x = 410 + shift; x < 600; x += 28) {
      breast.push({
        d: scaleFeather([x, y], 28, 22),
        fill: row < 4 ? T.sheshShade : T.shesh,
        stroke: T.sheshDeep,
        width: 1.8,
      });
    }
  }

  L.push({ clip: EAGLE_BODY, layers: breast });
  L.push({
    clip: EAGLE_BODY,
    layers: [
      {
        hatch: "M400 360C430 420 436 560 470 680L400 680Z",
        color: T.sheshShade,
        spacing: 6,
        width: 3,
      },
    ],
  });
  L.push({ d: EAGLE_BODY, stroke: OUTLINE, width: 3 });

  // Hackles: pointed feathers around the neck.
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < 6 - row; i++) {
      const x = 458 + row * 8 + (i * (84 - row * 16)) / (5 - row);
      const base = [x, 326 + row * 14];
      const tip = add(base, [(x - 500) * 0.25, 72 - row * 10]);

      L.push({
        d: leaf(base, tip, 28, 0),
        fill: row === 0 ? T.sheshShade : T.shesh,
        stroke: OUTLINE,
        width: 2,
      });
    }
  }

  // Head.
  L.push({ d: EAGLE_HEAD, fill: T.shesh });
  L.push({
    clip: EAGLE_HEAD,
    layers: [
      {
        hatch: "M460 300C490 330 520 340 560 330L560 370L460 370Z",
        color: T.sheshShade,
        spacing: 6,
        width: 3,
      },
      // Dark crown feathers.
      {
        d: "M470 280C480 244 510 226 540 230C520 240 504 256 498 280Z",
        fill: T.argamanLight,
      },
    ],
  });
  L.push({ d: EAGLE_BEAK, fill: T.sheshShade, stroke: OUTLINE, width: 2.4 });
  L.push({
    d: "M570 312C584 308 594 302 602 296",
    stroke: OUTLINE,
    width: 2.4,
    cap: "round",
  });
  L.push({ d: EAGLE_HEAD, stroke: OUTLINE, width: 3 });

  // Fierce eye under a jutting brow.
  L.push({
    d: circle([550, 266], 9),
    fill: T.shaniLight,
    stroke: OUTLINE,
    width: 2,
  });
  L.push({ d: circle([552, 266], 4.2), fill: T.techeletDeep });
  L.push({
    d: "M526 258C540 248 560 248 576 258",
    stroke: OUTLINE,
    width: 3.6,
    cap: "round",
  });
  L.push({ d: circle([594, 274], 2.6), fill: OUTLINE });

  return L;
}

// ---------------------------------------------------------------------
// Ornament.
// ---------------------------------------------------------------------

// A six-petalled rosette, as on the ossuaries and stonework of the
// period. `r` is the radius of the petals.
export function rosette(centre, r) {
  const L = [];

  L.push({ d: circle(centre, r * 1.32), fill: T.argaman });
  L.push({ d: circle(centre, r * 1.32), stroke: T.shani, width: r * 0.08 });

  for (let i = 0; i < 18; i++) {
    L.push({
      d: circle(add(centre, mul(dir(i * 20), r * 1.17)), r * 0.06),
      fill: T.shesh,
    });
  }

  for (let i = 0; i < 6; i++) {
    const tip = add(centre, mul(dir(i * 60 - 90), r));

    L.push({
      d: leaf(centre, tip, r * 0.55),
      fill: T.shesh,
      stroke: OUTLINE,
      width: r * 0.03,
    });
    L.push({
      d: spine(centre, tip, 0, 0.2, 0.8),
      stroke: T.shaniLight,
      width: r * 0.04,
    });
  }

  L.push({
    d: circle(centre, r * 0.16),
    fill: T.shani,
    stroke: OUTLINE,
    width: r * 0.03,
  });

  return L;
}

// A small four-leaved flower, woven tone on tone into the ground.
export function fleuron(centre, r) {
  const L = [];

  for (let i = 0; i < 4; i++) {
    const tip = add(centre, mul(dir(i * 90 + 45), r));

    L.push({ d: leaf(centre, tip, r * 0.6), fill: T.techeletLight });
  }

  L.push({ d: circle(centre, r * 0.14), fill: T.techeletLight });

  return L;
}

// A vine leaf: five lobes around `centre`.
function vineLeaf(centre, r, turn) {
  const points = [];

  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2;
    const lobes = 0.72 + 0.28 * Math.abs(Math.cos((5 * a) / 2));
    // A notch at the stalk.
    const notch = 1 - 0.35 * Math.exp(-(((a - Math.PI / 2) / 0.25) ** 2));

    points.push(
      add(centre, mul(dir((a * 180) / Math.PI + turn), r * lobes * notch)),
    );
  }

  return `M${points.map(p).join("L")}Z`;
}

// A running vine for the border band, `length` long and `height` across,
// repeating seamlessly along its length. Middot 3:8: a golden vine stood
// over the entrance to the Heichal.
export function vineBand(length, height) {
  const L = [];
  const mid = height / 2;
  const amplitude = height * 0.2;
  const stemAt = (x) => mid + amplitude * Math.sin((2 * Math.PI * x) / length);

  for (const shift of [-length, 0, length]) {
    const points = [];

    for (let x = 0; x <= length; x += 8) points.push([x + shift, stemAt(x)]);

    const stem = `M${points.map(p).join("L")}`;

    L.push({ d: stem, stroke: OUTLINE, width: 10, cap: "round" });
    L.push({ d: stem, stroke: T.shesh, width: 6, cap: "round" });
  }

  // A leaf in the upper loop and a cluster in the lower, each with a
  // tendril.
  const leafAt = [length * 0.25, mid - height * 0.17];
  const clusterAt = [length * 0.75, mid + height * 0.08];

  L.push({
    d: `M${p([length * 0.25, stemAt(length * 0.25)])}L${p(add(leafAt, [0, height * 0.12]))}`,
    stroke: T.shesh,
    width: 3,
  });
  L.push({
    d: vineLeaf(leafAt, height * 0.17, 0),
    fill: T.techeletLight,
    stroke: T.shesh,
    width: 2.4,
  });

  for (let i = 0; i < 5; i++) {
    const tip = add(leafAt, mul(dir(-90 + i * 72 - 36 + 36), height * 0.14));

    L.push({
      d: `M${p(add(leafAt, [0, height * 0.06]))}L${p(tip)}`,
      stroke: T.shesh,
      width: 1.6,
      opacity: 0.8,
    });
  }

  const grape = height * 0.045;

  for (const [row, count] of [
    [0, 4],
    [1, 3],
    [2, 2],
    [3, 1],
  ]) {
    for (let i = 0; i < count; i++) {
      const c = add(clusterAt, [
        (i - (count - 1) / 2) * grape * 2.1,
        row * grape * 1.8 - height * 0.04,
      ]);

      L.push({
        d: circle(c, grape),
        fill: T.shani,
        stroke: OUTLINE,
        width: 1.6,
      });
      L.push({
        d: circle(add(c, [-grape * 0.3, -grape * 0.3]), grape * 0.3),
        fill: T.shesh,
        opacity: 0.8,
      });
    }
  }

  // Tendrils curling from the stem.
  for (const [x, up] of [
    [length * 0.08, 1],
    [length * 0.58, -1],
  ]) {
    const y = stemAt(x);
    const s = height * 0.07;

    L.push({
      d: `M${p([x, y])}C${p([x + s, y - up * s * 1.5])} ${p([x + s * 2.4, y - up * s * 0.4])} ${p([x + s * 1.6, y - up * s * 0.2])}C${p([x + s, y - up * s * 0.1])} ${p([x + s * 1.1, y - up * s * 0.9])} ${p([x + s * 1.5, y - up * s * 0.7])}`,
      stroke: T.shesh,
      width: 2.4,
      cap: "round",
    });
  }

  return L;
}
