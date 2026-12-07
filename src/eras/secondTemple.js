import * as THREE from "three";
import { createEzratNashim } from "../buildings/ezratNashim.js";
import { createTempleMount } from "../buildings/templeMount.js";
import { createSoreg } from "../buildings/soreg/index.js";
import { createHel } from "../buildings/hel/index.js";
import { createAzarah } from "../buildings/azarah/index.js";
import { createNikanor } from "../buildings/nikanor/index.js";
import { createHeichal } from "../buildings/heichal/index.js";
import { createMizbeach } from "../buildings/mizbeach/index.js";
import { createKiyor } from "../buildings/kiyor/index.js";
import { CHULDAH } from "../buildings/templeMount/chuldah/dimensions.js";
import { HEICHAL } from "../buildings/heichal/dimensions.js";
import { ELEVATIONS, POSITIONS, placeStructure } from "../layout/index.js";
import { HOURS } from "../dailySchedule.js";
import { createTerrain } from "../scene/terrain.js";
import { createPeople } from "../buildings/people/index.js";
import { SECOND_TEMPLE_EVENTS } from "../events/index.js";

const { heichal, azarah, mizbeach, ezratNashim, nikanor } = POSITIONS;
const axis = heichal.z;

// Preset overview cameras, derived from the layout so they follow any change
// in positions.
const viewpoints = [
  {
    id: "overview",
    label: "מבט כללי",
    position: [420, 260, 420],
    target: [0, 20, 0],
  },
  {
    // Looking west along the Temple's axis, as from the Mount of Olives
    // (Middot 2:4: the kohen burning the red heifer saw the Heichal doorway
    // over the low east wall). Distance and height are not to scale.
    id: "olives",
    label: "מהר הזיתים",
    position: [640, 150, axis],
    target: [heichal.x, 60, axis],
  },
  {
    id: "azarah",
    label: "העזרה",
    position: [azarah.x + 95, 110, azarah.z - 95],
    target: [azarah.x - 10, ELEVATIONS.azarah + 15, azarah.z],
  },
  {
    // Inside the Heichal, just within the doorway, looking west toward
    // the keilim and the parochot.
    id: "heichalInside",
    label: "בתוך ההיכל",
    position: [
      heichal.x + HEICHAL.heichalEast - 3,
      ELEVATIONS.heichal + 5,
      axis,
    ],
    target: [
      heichal.x + HEICHAL.heichalCentre - 8,
      ELEVATIONS.heichal + 2,
      axis,
    ],
  },
  {
    // From the north-west, over the mesibah and the roofs of the cells.
    id: "taim",
    label: "התאים סביב ההיכל",
    position: [heichal.x - 105, ELEVATIONS.heichal + 75, axis + 95],
    target: [heichal.x - 5, ELEVATIONS.heichal + 20, axis],
  },
  {
    // Standing on the Mizbeach's south-east side, by the Ulam.
    id: "mizbeach",
    label: "המזבח",
    position: [mizbeach.x + 40, ELEVATIONS.ezratKohanim + 30, mizbeach.z - 45],
    target: [mizbeach.x - 10, ELEVATIONS.ezratKohanim + 8, mizbeach.z],
  },
  {
    // From the east end of the Ezrat Nashim, at about eye level, toward the
    // Nikanor gate and the Heichal behind it.
    id: "ezratNashim",
    label: "עזרת נשים",
    position: [ezratNashim.x + 55, ELEVATIONS.ezratNashim + 6, axis],
    target: [nikanor.x, ELEVATIONS.ezratYisrael + 25, axis],
  },
  {
    id: "south",
    label: "מהדרום",
    position: [0, 70, -330],
    target: [-60, 30, axis - 20],
  },
];

function build(group, materials) {
  createTerrain(group, materials.terrain);

  placeStructure(
    group,
    "templeMount",
    createTempleMount,
    materials,
    POSITIONS.templeMount,
  );

  placeStructure(
    group,
    "ezratNashim",
    createEzratNashim,
    materials,
    POSITIONS.ezratNashim,
  );

  placeStructure(group, "azarah", createAzarah, materials, POSITIONS.azarah);

  placeStructure(group, "nikanor", createNikanor, materials, POSITIONS.nikanor);

  placeStructure(group, "heichal", createHeichal, materials, POSITIONS.heichal);
  placeStructure(
    group,
    "mizbeach",
    createMizbeach,
    materials,
    POSITIONS.mizbeach,
  );

  placeStructure(group, "kiyor", createKiyor, materials, POSITIONS.kiyor);

  // The soreg and hel are built in world X/Z coordinates (from
  // precinctBounds) and rise from the Temple Mount surface.
  placeStructure(group, "soreg", createSoreg, materials, POSITIONS.templeMount);

  placeStructure(group, "hel", createHel, materials, POSITIONS.templeMount);

  createPeople(group);
}

export const secondTemple = {
  build,
  viewpoints,

  // Walking starts at the top of the western Chuldah passage, facing north
  // towards the Temple.
  spawn: new THREE.Vector3(CHULDAH.gates[0].at, 0, CHULDAH.exitZ + 6),
  heading: 0,

  // The shadow box must cover the whole 500-amah mount (half-diagonal ~354)
  // from any sun angle, or shadows get clipped as the sun moves.
  shadowExtent: 360,
  greatGate: HOURS.heichalGate,
  events: SECOND_TEMPLE_EVENTS,
};
