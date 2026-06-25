// ---------------------------------------------------------------------------
// Trait definitions
// ---------------------------------------------------------------------------

export const TRAITS = {
  capelli: { dominant: "ricci", recessive: "lisci", alleles: ["R", "r"] },
  pelle: { dominant: "scura", recessive: "chiara", alleles: ["S", "s"] },
  occhi: { dominant: "verdi", recessive: "marroni", alleles: ["V", "v"] },
  cultura: { dominant: "cacciatore", recessive: "allevatore", alleles: ["C", "c"] },
  vista: { dominant: "normale", recessive: "daltonismo", alleles: ["D", "d"] },
};

// ---------------------------------------------------------------------------
// Utilities
// ---------------------------------------------------------------------------

export function pickRandom(items) {
  return items[Math.floor(Math.random() * items.length)];
}

// ---------------------------------------------------------------------------
// Genotype assignment (avatar → genotype)
// ---------------------------------------------------------------------------

function genotypeFromPhenotype(trait, phenotype) {
  const { recessive, alleles: [A, a] } = TRAITS[trait];
  if (phenotype === recessive) return `${a}${a}`;
  return pickRandom([`${A}${A}`, `${A}${a}`]);
}

function canonicalGenotypeFromPhenotype(trait, phenotype) {
  const { recessive, alleles: [A, a] } = TRAITS[trait];
  if (phenotype === recessive) return `${a}${a}`;
  return `${A}${a}`;
}

function genotypeSetFromAvatar(avatar, assignFn) {
  return {
    capelli: assignFn("capelli", avatar.capelli),
    pelle: assignFn("pelle", avatar.pelle),
    occhi: assignFn("occhi", avatar.occhi),
    cultura: assignFn("cultura", avatar.cacciatore ? "cacciatore" : "allevatore"),
    vista: assignFn("vista", avatar.occhiali ? "daltonismo" : "normale"),
  };
}

export function assignHiddenGenotype(avatar) {
  return genotypeSetFromAvatar(avatar, genotypeFromPhenotype);
}

export function assignCanonicalGenotype(avatar) {
  return genotypeSetFromAvatar(avatar, canonicalGenotypeFromPhenotype);
}

export function createIndividual(avatar, mode = "random") {
  return {
    avatar,
    genotype:
      mode === "canonical"
        ? assignCanonicalGenotype(avatar)
        : assignHiddenGenotype(avatar),
  };
}

// ---------------------------------------------------------------------------
// Inheritance
// ---------------------------------------------------------------------------

export function normalizeGenotype(alleles) {
  return [...alleles]
    .sort((x, y) => Number(y === y.toUpperCase()) - Number(x === x.toUpperCase()))
    .join("");
}

export function inheritGenotype(fatherGenotype, motherGenotype) {
  const a = fatherGenotype[Math.floor(Math.random() * 2)];
  const b = motherGenotype[Math.floor(Math.random() * 2)];
  return normalizeGenotype([a, b]);
}

// ---------------------------------------------------------------------------
// Phenotype derivation (genotype → observable trait)
// ---------------------------------------------------------------------------

const PHENOTYPE_MAP = {
  capelli: ["ricci", "lisci"],
  pelle: ["scura", "chiara"],
  occhi: ["verdi", "marroni"],
  cultura: ["cacciatore", "allevatore"],
  vista: ["normale", "daltonismo"],
};

export function phenotypeFromGenotype(trait, genotype) {
  const hasDominant =
    genotype[0] === genotype[0].toUpperCase() ||
    genotype[1] === genotype[1].toUpperCase();
  const [dominant, recessive] = PHENOTYPE_MAP[trait];
  return hasDominant ? dominant : recessive;
}

// ---------------------------------------------------------------------------
// Punnett square helpers
// ---------------------------------------------------------------------------

export function possibleChildGenotypes(fatherGenotype, motherGenotype) {
  const result = new Set();
  for (const fa of fatherGenotype) {
    for (const ma of motherGenotype) {
      result.add(normalizeGenotype([fa, ma]));
    }
  }
  return result;
}

// ---------------------------------------------------------------------------
// Child creation
// ---------------------------------------------------------------------------

export function findAvatarForChild(catalog, phenotype) {
  const candidates = catalog.filter(
    (avatar) =>
      avatar.sesso === phenotype.sesso &&
      avatar.capelli === phenotype.capelli &&
      avatar.pelle === phenotype.pelle &&
      avatar.occhi === phenotype.occhi &&
      avatar.cacciatore === (phenotype.cultura === "cacciatore") &&
      avatar.occhiali === (phenotype.vista === "daltonismo"),
  );
  return candidates.length > 0 ? pickRandom(candidates) : null;
}

export function createChild(catalog, father, mother, birthIndex, fatherLabel = "Bob") {
  const TRAITS_LIST = ["capelli", "pelle", "occhi", "cultura", "vista"];

  const genotype = Object.fromEntries(
    TRAITS_LIST.map((trait) => [
      trait,
      inheritGenotype(father.genotype[trait], mother.genotype[trait]),
    ]),
  );

  const phenotype = {
    sesso: Math.random() < 0.5 ? "M" : "F",
    ...Object.fromEntries(
      TRAITS_LIST.map((trait) => [trait, phenotypeFromGenotype(trait, genotype[trait])]),
    ),
  };

  return {
    birthIndex,
    genotype,
    phenotype,
    avatar: findAvatarForChild(catalog, phenotype),
    father,
    fatherLabel,
  };
}
