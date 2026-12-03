import { MathUtils } from "three";

// What changes in the Temple over the day, in hours of the model's clock
// (sunrise at 6, sunset at 18). The sources give the order of the service,
// not the hour: the gates opened in the morning, the Heichal's before the
// morning tamid was slaughtered (Tamid 3:7), and were locked toward evening.
// The exact times, and the order of the gates among themselves, are
// reconstruction.
export const HOURS = {
  mountGates: { opens: 4.9, closes: 17.8 },
  azarahGates: { opens: 5, closes: 17.5 },
  // Tamid 3:7: the kohen went in by the northern wicket to open the Heichal.
  heichalWicket: { opens: 5.1, closes: 17.3 },
  heichalGate: { opens: 5.4, closes: 17 },
  // Pesachim 5:1: the afternoon tamid was offered at nine and a half hours;
  // the lamps were lit after it and burned until morning (Shemot 27:21).
  menorah: { lit: 16, tended: 5.7 },
};

// How long a gate takes to swing, in hours (ten seconds each while playing).
const SWING = 0.3;

// 0 when shut, 1 when open.
export function openness(hours, { opens, closes }) {
  return (
    MathUtils.smoothstep(hours, opens, opens + SWING) -
    MathUtils.smoothstep(hours, closes, closes + SWING)
  );
}

// Calls `update(hours, darkness)` as the day goes on, while the object's
// model is on view. `darkness` goes from 0 by day to 1 by night. The object
// is kept out of the merged static meshes.
export function followDay(object, update) {
  object.userData.skipBatching = true;
  object.userData.followDay = update;
}

export function collectFollowers(root) {
  const followers = [];

  root.traverse(({ userData }) => {
    if (userData.followDay) followers.push(userData.followDay);
  });

  return followers;
}
