import * as THREE from "three";
import { Actor, Timed } from "./actor.js";
import { showChosen, solid } from "./cast.js";
import { createPlanner } from "./paths.js";

const SOUND_RECONSTRUCTION = "קול הכלים, הנעימה והשיר";

// How long each frame may spend planning the people's walks.
const PLAN_MS = 8;

// Builds an event's people and things in a group of their own, and puts
// them where they are at any second of it.
//
// An event (see events/index.js) is
//   { id, label, steps, build(ctx), gates }
// where each step is
//   { id, seconds, hours, title, text, sources, reconstruction, view }
// `hours` is the time of day shown (or [from, to] across the step);
// `sources` are [text, refs] as in the info panel; `view` is a camera
// { position, target } in the model's frame. `build` gets `ctx` with the
// steps' start and end times by id (ctx.T, ctx.E) and makes the cast.
// `ctx.sound(kind, from, to, { gain })` sounds one of events/sounds.js at
// `from` seconds, or, for a loop, from `from` to `to`; the steps it sounds
// in say that how it sounds is reconstruction.
// `gates`, if given, are the hours the gates keep while it plays (see
// setGateHours in dailySchedule.js).
// `world` is the model's group the event plays in, before the event is
// added to it: its people are kept to its floors and out of its walls
// (see paths.js).
export function createStage(event, world) {
  const group = new THREE.Group();

  group.name = `event:${event.id}`;
  group.userData.skipBatching = true;

  const T = {};
  const E = {};
  let time = 0;

  const steps = event.steps.map((step) => {
    const start = time;

    time += step.seconds;
    T[step.id] = start;
    E[step.id] = time;

    return { ...step, start, end: time };
  });

  const actors = [];
  const timed = [];
  const sounds = [];

  const ctx = {
    T,
    E,
    end: time,
    group,
    actor(looks, start, face) {
      const actor = new Actor(group, looks, start, face);

      actors.push(actor);

      return actor;
    },
    // An object shown from `from` to `to`.
    timed(object, from, to, animate) {
      timed.push(new Timed(group, object, from, to, animate));

      return object;
    },
    sound(kind, from, to = from, { gain = 1 } = {}) {
      sounds.push({ kind, from, to, gain });
    },
    // A prop, merged, at a place.
    thing(build, [x, y, z], { turn = 0, from = 0, to = Infinity, options, animate } = {}) {
      const holder = new THREE.Group();
      const object = new THREE.Group();

      build(object, options);
      holder.add(solid(object));
      holder.position.set(x, y, z);
      holder.rotation.y = turn;

      return ctx.timed(holder, from, to, animate);
    },
  };

  event.build(ctx);
  showChosen(group);

  for (const step of steps) {
    if (sounds.some(({ from, to }) => from < step.end && to >= step.start)) {
      step.reconstruction = [...(step.reconstruction ?? []), SOUND_RECONSTRUCTION];
    }
  }

  // Kept to the floors and out of the walls, a little on each frame.
  let planner = world ? createPlanner(actors, world) : null;

  return {
    group,
    steps,
    sounds,
    end: time,
    update(t, dt, jump) {
      if (planner && !planner.step(PLAN_MS)) planner = null;

      for (const actor of actors) actor.update(t, dt, jump);
      for (const item of timed) item.update(t);
    },
  };
}
