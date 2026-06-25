import { useMemo, useState } from "react";
import { createIndividual, pickRandom } from "./genetics";
import { generateDescrizione, monteCarloLuck } from "./compatibility";

function buildRandomPair(males, females) {
  return {
    male: createIndividual(pickRandom(males)),
    female: createIndividual(pickRandom(females)),
  };
}

export function useCouple(males, females) {
  const [pair, setPair] = useState(() => ({
    male: createIndividual(males[0], "canonical"),
    female: createIndividual(females[0], "canonical"),
  }));

  // Safe to use useMemo here — component is loaded with ssr: false
  const fortunaTeorica = useMemo(
    () => monteCarloLuck(pair.male, pair.female, males),
    [pair, males],
  );

  const descrizione = useMemo(
    () => generateDescrizione(pair.male, pair.female),
    [pair],
  );

  function regenerate() {
    setPair(buildRandomPair(males, females));
  }

  return { pair, fortunaTeorica, descrizione, regenerate };
}
