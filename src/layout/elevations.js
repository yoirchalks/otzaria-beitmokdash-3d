// Floor levels in amot above the Temple Mount surface.
const templeMount = 0;

// Middot 2:3: the hel is a ten-amah strip at the level of the mount; twelve
// steps of half an amah climb from it to the Ezrat Nashim.
const hel = templeMount;
const ezratNashim = hel + 12 * 0.5;

export const ELEVATIONS = {
  templeMount,

  hel,

  ezratNashim,

  ezratYisrael: 13.5,

  ezratKohanim: 16,

  azarah: 13.5,

  heichal: 22,
};
