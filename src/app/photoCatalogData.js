export const ATLASES = [
  {
    image: "/atlas/bianchi-verdi.png",
    pelle: "chiara",
    occhi: "verdi",
    width: 1282,
    height: 1227,
  },
  {
    image: "/atlas/bianchi.png",
    pelle: "chiara",
    occhi: "marroni",
    width: 1283,
    height: 1226,
  },
  {
    image: "/atlas/neri-verdi.png",
    pelle: "scura",
    occhi: "verdi",
    width: 1292,
    height: 1217,
  },
  {
    image: "/atlas/neri.png",
    pelle: "scura",
    occhi: "marroni",
    width: 1287,
    height: 1222,
  },
];

export const ROW_TRAITS = [
  { sesso: "F", capelli: "lisci" },
  { sesso: "F", capelli: "ricci" },
  { sesso: "M", capelli: "lisci" },
  { sesso: "M", capelli: "ricci" },
];

export const COL_TRAITS = [
  { occhiali: false, cacciatore: false },
  { occhiali: true, cacciatore: false },
  { occhiali: false, cacciatore: true },
  { occhiali: true, cacciatore: true },
];

export function buildPhotoCatalog() {
  const catalog = [];
  let id = 1;

  for (let atlas = 0; atlas < ATLASES.length; atlas++) {
    for (let row = 0; row < ROW_TRAITS.length; row++) {
      for (let col = 0; col < COL_TRAITS.length; col++) {
        catalog.push({
          id: id++,
          atlas,
          row,
          col,
          offsetX: 0,
          offsetY: 0,
          ...ATLASES[atlas],
          ...ROW_TRAITS[row],
          ...COL_TRAITS[col],
        });
      }
    }
  }

  return catalog;
}
