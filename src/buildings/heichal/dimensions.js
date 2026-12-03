import { ELEVATIONS } from "../../layout/elevations.js";
import { LAYOUT_DIMENSIONS } from "../../layout/dimensions.js";

// Local frame: origin at the centre of the building's 100 x 100
// footprint, on the Ulam/Heichal floor. +X is east, towards the Mizbeach.
export const HEICHAL = {
  // Middot 4:6-7: 100 long, 100 wide (at the Ulam) and 100 high.
  length: LAYOUT_DIMENSIONS.heichal.width,
  ulamWidth: LAYOUT_DIMENSIONS.heichal.depth,
  height: 100,

  // Middot 4:7: behind the Ulam the building is 70 wide; the Ulam
  // projects 15 amot to the north and south ("narrow behind and wide in
  // front, like a lion").
  bodyWidth: 70,

  // Middot 4:7, east to west: the Ulam wall 5, the Ulam 11.
  ulamWallThickness: 5,
  ulamDepth: 11,

  // Middot 3:7: the Ulam opening is 40 high and 20 wide.
  ulamOpeningWidth: 20,
  ulamOpeningHeight: 40,

  // Middot 4:7: the Heichal walls are 6 thick.
  heichalWallThickness: 6,

  // Reconstruction: the back wall of the Ulam's wings, where they project
  // beyond the body, is not specified; it matches the Ulam wall (5).
  ulamBackWallThickness: 5,

  // Reconstruction: thickness of the Ulam's roof; no source found.
  ulamRoofThickness: 4,

  // Middot 2:3: every gateway had doors except the Ulam's.
  // Middot 4:1: the Heichal opening is 20 high and 10 wide, with four
  // gold-covered leaves, two outer and two inner. The outer ones open into
  // the doorway to cover the thickness of the wall; the inner ones open
  // into the house. Tamid 3:7: opened before the morning service, so they
  // are shown open.
  heichalDoorWidth: 10,
  heichalDoorHeight: 20,

  // Middot 3:6 / Rambam, Beit HaBechirah 6:4: the Ulam floor is 6 amot
  // above the Azarah, reached by 12 steps of half an amah rise and half an
  // amah tread (Rambam). Bartenura on Middot 3:6 instead reads treads of
  // 1,1,1,3 / 1,1,3 / 1,1,1,1,4 (the "revadim" as landings); the Rambam
  // reads the revadim as projections on the Ulam walls.
  baseHeight: ELEVATIONS.heichal - ELEVATIONS.ezratKohanim,
  stepCount: 12,
  stepRise: 0.5,
  stepTread: 0.5,

  // Middot 4:7, east to west after the Ulam: the Heichal wall 6, the
  // Heichal 40, the amah traksin 1, the Kodesh HaKodashim 20, the wall 6,
  // the cell 6 and the cell's wall 5. North to south: 20 inside, with walls
  // and cells on each side making up the 70.
  heichalLength: 40,
  traksin: 1,
  kodeshHakodashimLength: 20,
  interiorWidth: 20,

  // Middot 4:6: the lower storey is 40 high.
  interiorHeight: 40,

  // Middot 4:6: the top 4 of the 100 amot are a parapet of 3 and the kaleh
  // orev of 1. Rabbi Yehuda: the parapet alone was 4.
  parapetHeight: 3,
  kalehOrevHeight: 1,

  // Reconstruction: the parapet's thickness, matching the iron plates of an
  // amah by an amah (Menachot 107a), and the spacing of the spikes on them.
  parapetThickness: 1,
  spikeSpacing: 0.5,

  // Middot 4:3-4, 4:7, as Tiferet Yisrael explains them: three storeys of
  // cells, 5, 6 and 7 amot wide, since the Heichal's wall narrows by an amah
  // at each storey (7, 6 and 5). The 6 and 6 of Middot 4:7 are the middle
  // storey. The lowest stands beside the otem, the solid base.
  cellWidths: [5, 6, 7],
  cellWallThickness: 5,

  // Middot 4:7: the mesibah in the north and the place of the water's
  // descent in the south, each 3 wide, with an outer wall of 5.
  mesibahWidth: 3,
  mesibahWallThickness: 5,

  // Middot 4:6: over the 40 of the lower storey, the kiyur 1, the beit
  // dilpah 2, the ceiling 1 and the plaster 1; the aliyah is 40 high too.
  aliyahFloor: 45,

  // Reconstruction: the storeys' heights. Tiferet Yisrael: the cells' roofs
  // were well below the 40 amot of the Heichal's lower storey.
  cellFloors: [-5.9, 0, 12],
  cellCeilings: [-1, 11, 22],
  cellsRoof: 24,
  cellsParapet: 2,

  // Tiferet Yisrael: the steps span the full width of the building.
  stepsWidth: LAYOUT_DIMENSIONS.heichal.depth,
};

const H = HEICHAL;

H.east = H.length / 2;
H.west = -H.length / 2;

// The Ulam occupies the eastern 16 amot; the body is west of it.
H.ulamWest = H.east - H.ulamWallThickness - H.ulamDepth;

// Height of the walls above the floor (the base makes up the rest).
H.wallHeight = H.height - H.baseHeight;

// Top of the roof, where the parapet starts.
H.roofHeight = H.wallHeight - H.parapetHeight - H.kalehOrevHeight;

// Interior, from east to west (local X).
H.heichalEast = H.ulamWest - H.heichalWallThickness;
H.heichalWest = H.heichalEast - H.heichalLength;
H.kodeshEast = H.heichalWest - H.traksin;
H.kodeshWest = H.kodeshEast - H.kodeshHakodashimLength;
H.heichalCentre = (H.heichalEast + H.heichalWest) / 2;

// The Heichal's own walls, rising above the cells: 5 thick from the top
// storey of the cells upward.
H.towerHalf = H.interiorWidth / 2 + 5;
H.towerWest = H.kodeshWest - 5;

// Outer faces, from the axis: of the cells, of the cells' wall and of the
// mesibah (in the south, the water's descent).
H.cellsOuter = H.interiorWidth / 2 + 12;
H.cellWallOuter = H.cellsOuter + H.cellWallThickness;
H.mesibahOuter = H.cellWallOuter + H.mesibahWidth;

// East end of the cells' masonry, against the Ulam.
H.cellsEast = H.ulamWest - H.ulamBackWallThickness;

// Where the mesibah reaches the cells' roofs, by the north-west corner.
H.mesibahLanding = H.west + H.cellWallThickness + 3;
