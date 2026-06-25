import { useState } from "react";
import { createChild, createIndividual, pickRandom } from "./genetics";
import { isCompatibleWithBob } from "./compatibility";
import { playBeep } from "./audio";
import { MAX_CHILDREN } from "./constants";

export function useChildren(pair, catalog, males) {
  const [children, setChildren] = useState([]);
  const [selectedSecretFather, setSelectedSecretFather] = useState(null);

  function addChildWithBob() {
    setChildren((current) => {
      if (current.length >= MAX_CHILDREN) return current;
      const child = createChild(
        catalog,
        pair.male,
        pair.female,
        current.length + 1,
        "Bob",
      );
      return [...current, child];
    });
  }

  function addSecretChild() {
    // Pick the secret father outside the updater so it's stable for this call
    const secretFather = createIndividual(pickRandom(males));

    setChildren((current) => {
      if (current.length >= MAX_CHILDREN) return current;
      const child = createChild(
        catalog,
        secretFather,
        pair.female,
        current.length + 1,
        "misterioso",
      );
      const compatibleWithBob = isCompatibleWithBob(child, pair.male, pair.female);
      if (!compatibleWithBob) playBeep();
      return [...current, { ...child, compatibleWithBob }];
    });
  }

  function reset() {
    setChildren([]);
    setSelectedSecretFather(null);
  }

  // Derived state
  const secretChildren = children.filter((c) => c.fatherLabel === "misterioso");
  const compatibleSecretChildren = secretChildren.filter((c) => c.compatibleWithBob === true);
  const incompatibleSecretChildren = secretChildren.filter((c) => c.compatibleWithBob === false);
  const aliceLuckScore =
    secretChildren.length === 0
      ? null
      : compatibleSecretChildren.length / secretChildren.length;

  return {
    children,
    selectedSecretFather,
    setSelectedSecretFather,
    addChildWithBob,
    addSecretChild,
    reset,
    secretChildren,
    compatibleSecretChildren,
    incompatibleSecretChildren,
    aliceLuckScore,
  };
}
