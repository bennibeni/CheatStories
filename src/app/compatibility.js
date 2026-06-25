import {
  createIndividual,
  inheritGenotype,
  pickRandom,
  possibleChildGenotypes,
} from "./genetics";
import { GENETIC_TRAITS, TRAIT_LABELS_IT, TRAIT_REASON } from "./constants";

// ---------------------------------------------------------------------------
// Compatibility check
// ---------------------------------------------------------------------------

export function isCompatibleWithBob(child, bob, alice) {
  return GENETIC_TRAITS.every((trait) =>
    possibleChildGenotypes(bob.genotype[trait], alice.genotype[trait]).has(
      child.genotype[trait],
    ),
  );
}

// ---------------------------------------------------------------------------
// Theoretical luck helpers
// ---------------------------------------------------------------------------

// All genotypes any father could produce with Alice for a given trait
function allPossibleChildGenotypes(aliceGeno) {
  const upper = aliceGeno[0].toUpperCase();
  const lower = upper.toLowerCase();
  const result = new Set();
  for (const fg of [`${upper}${upper}`, `${upper}${lower}`, `${lower}${lower}`]) {
    for (const g of possibleChildGenotypes(fg, aliceGeno)) result.add(g);
  }
  return result;
}

// A trait is revealing if any mystery father can produce a genotype Bob cannot
function isTraitRevealing(bobGeno, aliceGeno) {
  const fromBob = possibleChildGenotypes(bobGeno, aliceGeno);
  for (const g of allPossibleChildGenotypes(aliceGeno)) {
    if (!fromBob.has(g)) return true;
  }
  return false;
}

// ---------------------------------------------------------------------------
// Genotype class label ("AA" | "Aa" | "aa") — used for TRAIT_REASON lookup
// ---------------------------------------------------------------------------

function genoClass(geno) {
  const u0 = geno[0] === geno[0].toUpperCase();
  const u1 = geno[1] === geno[1].toUpperCase();
  if (u0 && u1) return "AA";
  if (!u0 && !u1) return "aa";
  return "Aa";
}

// ---------------------------------------------------------------------------
// Human-readable description of revealing / protective traits
// ---------------------------------------------------------------------------

export function generateDescrizione(bob, alice) {
  const revealingByReason = new Map();
  const protectiveByReason = new Map();

  for (const trait of GENETIC_TRAITS) {
    const bobGeno = bob.genotype[trait];
    const aliceGeno = alice.genotype[trait];
    const label = `${TRAIT_LABELS_IT[trait]} (${bobGeno}×${aliceGeno})`;
    const reason = TRAIT_REASON[`${genoClass(bobGeno)}_${genoClass(aliceGeno)}`] ?? "";
    const map = isTraitRevealing(bobGeno, aliceGeno) ? revealingByReason : protectiveByReason;
    if (!map.has(reason)) map.set(reason, []);
    map.get(reason).push(label);
  }

  const renderGroup = (map, heading) => {
    if (map.size === 0) return null;
    const sentences = [...map.entries()].map(
      ([reason, traits]) => `${traits.join(", ")}: ${reason}`,
    );
    return `${heading}: ${sentences.join("; ")}.`;
  };

  return [
    renderGroup(revealingByReason, "Tratti rivelatori"),
    renderGroup(protectiveByReason, "Tratti protettivi"),
  ]
    .filter(Boolean)
    .join(" ");
}

// ---------------------------------------------------------------------------
// Monte Carlo estimate of theoretical luck
// Must NOT be called during SSR — load this component with ssr: false
// ---------------------------------------------------------------------------

export function monteCarloLuck(bob, alice, males, trials = 10_000) {
  let compatible = 0;
  for (let i = 0; i < trials; i++) {
    const secretFather = createIndividual(pickRandom(males));
    const childGenotype = Object.fromEntries(
      GENETIC_TRAITS.map((trait) => [
        trait,
        inheritGenotype(secretFather.genotype[trait], alice.genotype[trait]),
      ]),
    );
    if (isCompatibleWithBob({ genotype: childGenotype }, bob, alice)) compatible++;
  }
  return compatible / trials;
}
