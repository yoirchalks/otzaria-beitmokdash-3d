import * as THREE from "three";
import { BODY, RIGHT, finishFigure } from "../buildings/people/figure.js";

// Someone, or something, that moves through an event on a script of its
// own: where he is at each second of the event, which way he faces, what
// his arms do and what he holds. Times are seconds from the event's start.
// The script is written once, so the event can be played, paused and
// dragged to any moment.

// Amot a second when walking in an event: quicker than a real pace, so the
// event does not drag. The order is the sources'; the pace is not.
export const EVENT_PACE = 6;
const MAX_PACE = 11;

// Arms and body for each pose, as rotations: x lifts an arm forward (more
// negative is higher), z spreads it outward; `tilt` bows the body forward.
const POSES = {
  // Tamid 7:2: in the Mikdash, the hands above their heads.
  bless: { left: [-2.95, 0.3], right: [-2.95, 0.3] },
  carry: { left: [-1, 0.05], right: [-1, 0.05] },
  // The right hand up to what is on the shoulder.
  steady: { right: [-2.4, 0.1] },
  // A hand raised (Yoma 4:1: "raise your right hand").
  raise: { right: [-2.7, 0.15] },
  // Both hands on the animal's head.
  lean: { left: [-1.25, 0], right: [-1.25, 0], tilt: 0.3 },
  pour: { right: [-1.5, -0.25], tilt: 0.15 },
  bow: { left: [-0.4, 0], right: [-0.4, 0], tilt: 0.55 },
  prostrate: { left: [-1.6, 0.1], right: [-1.6, 0.1], tilt: 1.25 },
  // The right hand flicking, "like one who whips" (Yoma 5:3).
  sprinkle: { right: (t) => [-1.2 + 0.45 * Math.sin(t * 9), 0], left: [-0.9, 0] },
  dance: {
    left: (t) => [-2.4 + 0.5 * Math.sin(t * 6), 0.35],
    right: (t) => [-2.4 + 0.5 * Math.cos(t * 6), 0.35],
    bob: 0.18,
  },
  climb: {
    left: (t) => [-2.6 + 0.35 * Math.sin(t * 7), 0.1],
    right: (t) => [-2.6 - 0.35 * Math.sin(t * 7), 0.1],
  },
  shake: { right: (t) => [-1.3 + 0.25 * Math.sin(t * 14), 0.05], left: [-1, 0.05] },
};

const BLEND = 0.35;

const wrap = (angle) => Math.atan2(Math.sin(angle), Math.cos(angle));

export class Actor {
  // `looks` are figures from people/dress.js (not yet put anywhere), or
  // groups for animals and things; only one is shown at a time (see look).
  constructor(parent, looks, start, face = 0) {
    this.root = new THREE.Group();
    this.looks = [looks].flat().map((look) => {
      if (look.arms) {
        finishFigure(look);
        this.root.add(look.root);

        return {
          figure: look,
          object: look.root,
          rest: [look.arms.left, look.arms.right].map((arm) => [
            arm.rotation.x,
            arm.rotation.z,
          ]),
        };
      }

      this.root.add(look);

      return { figure: null, object: look };
    });

    this.keys = [{ t: 0, p: new THREE.Vector3(...start), face }];
    this.time = 0;
    this.poses = [];
    this.shown = [];
    this.lookAt = [{ t: 0, index: 0 }];
    this.items = [];
    this.heading = face;
    this.stride = 0;
    this.phase = 0;
    this.root.rotation.y = face;

    parent.add(this.root);
  }

  get last() {
    return this.keys.at(-1);
  }

  // Stand where he is until `t`.
  at(t) {
    if (t > this.time) {
      this.keys.push({ t, p: this.last.p.clone() });
      this.time = t;
    }

    return this;
  }

  // Be at `point` at `t`, from wherever he was at the last key: at once if
  // `t` is that key's time. `free`: not kept to the floor (see paths.js).
  to(t, point, face, { free = false } = {}) {
    const key = { t: Math.max(t, this.time), p: new THREE.Vector3(...point), face, free };

    if (key.t === this.time) this.keys.push({ ...key, t: key.t + 1e-4 });
    else this.keys.push(key);

    this.time = this.last.t;

    return this;
  }

  // Walk through the points, one after another, at `pace` amot a second,
  // or arriving at `until`. `free`: as written, not kept to the floor and
  // out of the walls (see paths.js), as up a ladder.
  go(points, { pace = EVENT_PACE, until, face, free = false } = {}) {
    let from = this.last.p;
    let length = 0;
    const legs = points.map((point) => {
      const p = new THREE.Vector3(...point);
      const leg = Math.max(p.distanceTo(from), 1e-3);

      length += leg;
      from = p;

      return { p, leg };
    });
    // Never faster than a brisk walk: if `until` is too soon, he is late.
    const speed = until ? Math.min(length / Math.max(until - this.time, 0.1), MAX_PACE) : pace;

    legs.forEach(({ p, leg }, i) => {
      this.keys.push({
        t: this.time + leg / speed,
        p,
        face: i === legs.length - 1 ? face : undefined,
        free,
      });
      this.time = this.last.t;
    });

    return this;
  }

  // Kept where the script sets him, not on the model's floors (see
  // paths.js): as on a stand the event builds.
  asWritten() {
    this.free = true;

    return this;
  }

  // Turn to `face` where he stands.
  turn(face) {
    this.last.face = face;

    return this;
  }

  // Arms (and body) in a pose from `from` to `to`.
  pose(from, to, name) {
    this.poses.push({ from, to, name });

    return this;
  }

  // Shown only from `from` to `to`, and in any other such span.
  show(from, to = Infinity) {
    this.shown.push([from, to]);

    return this;
  }

  // From `t`, the look of the given index (another garment).
  look(t, index) {
    this.lookAt.push({ t, index });
    this.lookAt.sort((a, b) => a.t - b.t);

    return this;
  }

  // Something held from `from` to `to`: in the right hand, before him in
  // both hands (with the arms in the carrying pose), or on his right
  // shoulder (steadied with the right hand).
  hold(from, to, item, { both = false, hand = "right", shoulder = false } = {}) {
    for (const { figure } of this.looks) {
      if (!figure) continue;

      const holder = new THREE.Group();

      if (both) {
        holder.position.set(0, 2.2, 0.95);
        figure.root.add(holder);
      } else if (shoulder) {
        holder.position.set(RIGHT * BODY.shoulderX, BODY.shoulder + 0.15, 0);
        figure.root.add(holder);
      } else {
        holder.position.set(0, -1.18, 0);
        figure.arms[hand].add(holder);
      }

      holder.add(item.clone());
      this.items.push({ from, to, holder });
    }

    if (both) this.pose(from, to, "carry");
    if (shoulder) this.pose(from, to, "steady");

    return this;
  }

  // Where he is at `t` along his keys, and which way he is going.
  locate(t, target) {
    const { keys } = this;
    let i = 0;

    while (i < keys.length - 1 && keys[i + 1].t <= t) i++;

    const a = keys[i];
    const b = keys[i + 1];

    if (!b || t <= a.t) {
      target.copy(a.p);

      return { moving: false, key: i };
    }

    const u = (t - a.t) / (b.t - a.t);

    target.lerpVectors(a.p, b.p, u);

    const dx = b.p.x - a.p.x;
    const dz = b.p.z - a.p.z;
    const flat = Math.hypot(dx, dz);

    return {
      moving: flat > 0.05,
      heading: Math.atan2(dx, dz),
      speed: flat / (b.t - a.t),
      key: i,
    };
  }

  // The way he faces when still at key `i`: as set there, else the way he
  // last walked, else as set before.
  restingFace(i) {
    const { keys } = this;

    for (let j = i; j >= 0; j--) {
      if (keys[j].face !== undefined) return keys[j].face;

      const prev = keys[j - 1];

      if (prev) {
        const dx = keys[j].p.x - prev.p.x;
        const dz = keys[j].p.z - prev.p.z;

        if (Math.hypot(dx, dz) > 0.05) return Math.atan2(dx, dz);
      }
    }

    return 0;
  }

  poseAt(t) {
    let found = null;
    let weight = 0;

    for (const pose of this.poses) {
      if (t < pose.from || t >= pose.to) continue;

      const w = Math.min(1, (t - pose.from) / BLEND, (pose.to - t) / BLEND);

      if (w > weight) {
        found = POSES[pose.name];
        weight = w;
      }
    }

    return [found, weight];
  }

  // Puts him where he is at `t`. `dt` is the event time since the last
  // frame; `jump` when the event was dragged or started.
  update(t, dt, jump) {
    const { root } = this;
    const where = this.locate(t, root.position);

    root.visible =
      !this.shown.length || this.shown.some(([from, to]) => t >= from && t < to);

    if (!root.visible) return;

    const want = where.moving ? where.heading : this.restingFace(where.key);

    this.heading = jump
      ? want
      : this.heading + wrap(want - this.heading) * Math.min(1, dt * 8);
    root.rotation.y = this.heading;

    let shownLook = 0;

    for (const { t: from, index } of this.lookAt) if (t >= from) shownLook = index;

    this.looks.forEach(({ object }, i) => (object.visible = i === shownLook));

    for (const { from, to, holder } of this.items) holder.visible = t >= from && t < to;

    const look = this.looks[shownLook];

    if (!look.figure) return;

    // Arms and feet swing while walking and settle when he stops.
    const moving = where.moving && dt >= 0;

    this.stride = jump ? Number(moving) : THREE.MathUtils.damp(this.stride, moving ? 1 : 0, 8, Math.abs(dt));
    this.phase += Math.abs(dt) * (where.speed ?? 0) * 0.96 * this.stride;

    const { figure, rest } = look;
    const swing = Math.sin(this.phase) * this.stride;
    const [pose, weight] = this.poseAt(t);
    const arms = [figure.arms.left, figure.arms.right];

    arms.forEach((arm, i) => {
      const side = i ? "right" : "left";
      const held = i === 1 && figure.holding;
      const base = held ? rest[i][0] : (i ? -swing : swing) * 0.45;
      const target = pose?.[side];
      const [x, z] = typeof target === "function" ? target(t) : target ?? [base, 0];
      const sign = Math.sign(rest[i][1]) || 1;

      arm.rotation.x = THREE.MathUtils.lerp(base, x, target ? weight : 0);
      arm.rotation.z = THREE.MathUtils.lerp(rest[i][1], sign * z, target ? weight : 0);
    });

    figure.body.rotation.x = (pose?.tilt ?? 0) * weight;
    figure.body.position.y = pose?.bob ? Math.abs(Math.sin(t * 6)) * pose.bob * weight : 0;

    figure.feet.forEach((foot, i) => {
      const sway = i ? swing : -swing;

      foot.position.z = sway * 0.25;
      foot.position.y = Math.max(0, -Math.cos(this.phase + i * Math.PI)) * 0.08 * this.stride;
    });
  }
}

// Something shown in an event only from `from` to `to`, perhaps changing
// with the time (`animate(t, object)`).
export class Timed {
  constructor(parent, object, from = 0, to = Infinity, animate) {
    this.root = object;
    this.from = from;
    this.to = to;
    this.animate = animate;
    parent.add(object);
  }

  update(t) {
    this.root.visible = t >= this.from && t < this.to;
    if (this.root.visible) this.animate?.(t, this.root);
  }
}
