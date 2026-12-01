import { TEMPLE_DIMENSIONS } from "../../../constants.js";
import { POSITIONS } from "../../../layout/positions.js";

const { templeMountSize, templeMountWallHeight, templeMountWallThickness } =
  TEMPLE_DIMENSIONS;

// Middot 1:3: five gates to the Temple Mount. Two Chuldah gates in the
// south, for entering and leaving; Kiponos in the west, for entering and
// leaving; Tadi in the north, not used; and the eastern gate, on which
// was a depiction of Shushan the capital.
//
// `at` is the position along the wall: X for north and south walls, Z
// for east and west walls.
export const MOUNT_GATES = [
  {
    name: "Chuldah (west)",
    side: "south",
    // Reconstruction: placed symmetrically.
    at: -70,
    // Reconstruction: low enough to open under the Royal Stoa's
    // architrave (18), which stands on the south wall.
    height: 16,
    tower: false,
  },
  {
    name: "Chuldah (east)",
    side: "south",
    at: 70,
    height: 16,
    tower: false,
  },
  {
    name: "Kiponos",
    side: "west",
    // Reconstruction: no source fixes its position along the wall.
    at: 0,
  },
  {
    name: "Tadi",
    side: "north",
    // Reconstruction: no source fixes its position along the wall.
    at: 0,
    // Middot 2:3: its top was two stones leaning one on the other.
    leaning: true,
  },
  {
    name: "Shushan (east)",
    side: "east",
    // Middot 2:4: the kohen burning the red heifer on the Mount of Olives
    // looked through the eastern gate into the entrance of the Heichal, so
    // the gate is on the Heichal's axis.
    at: POSITIONS.heichal.z,
    shushan: true,
    // Reconstruction: a frame just above the opening, so the gate stands
    // little higher than the lowered east wall.
    towerHeight: 24,
  },
];

export const GATE = {
  // Middot 2:3; Rambam, Beit HaBechirah 5:2: all five gates of the Temple
  // Mount were 20 high and 10 wide.
  width: 10,
  height: 20,

  // Reconstruction: a gatehouse rising above the 18-amah wall to frame
  // the 20-amah opening.
  towerWidth: 22,
  towerHeight: 27,
  towerProjection: 2,

  // Rambam 5:5 gives gold for the Azarah gates only. Reconstruction:
  // bronze-covered doors here.
  doorThickness: 0.3,

  // Tadi: height at which the leaning stones begin.
  leaningSpring: 15,
  leaningStone: 1.5,

  // Middot 2:4; Rambam 6:5: all the walls were high except the eastern
  // one, so the kohen burning the red heifer could see the entrance of the
  // Heichal. Reconstruction: its height.
  eastWallHeight: 12,

  half: templeMountSize / 2,
  wallThickness: templeMountWallThickness,
  wallHeight: templeMountWallHeight,
};

for (const gate of MOUNT_GATES) {
  gate.width ??= GATE.width;
  gate.height ??= GATE.height;
  gate.tower ??= true;
  gate.towerHeight ??= GATE.towerHeight;
}

export const gatesOnSide = (side) =>
  MOUNT_GATES.filter((gate) => gate.side === side);
