"use client";

import { useMemo, useState } from "react";
import AvatarSprite from "./AvatarSprite";
import coupleRiskAtlas from "./coupleRiskAtlas.json";
import { createIndividual, TRAITS } from "./genetics";
import { buildPhotoCatalog } from "./photoCatalogData";

const MAX_CHILDREN = 256;
const GENETIC_TRAITS = ["capelli", "pelle", "occhi", "cultura", "vista"];

function pickRandom(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function buildRandomPair(males, females) {
  return {
    male: createIndividual(pickRandom(males), "canonical"),
    female: createIndividual(pickRandom(females), "canonical"),
  };
}

function playBeep() {
  if (typeof window === "undefined") return;

  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return;

  const ctx = new AudioContextClass();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = "sine";
  osc.frequency.value = 880;
  gain.gain.value = 0.06;

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start();
  osc.stop(ctx.currentTime + 0.12);

  osc.onended = () => {
    ctx.close().catch(() => {});
  };
}

function inheritAllele(genotype) {
  return genotype[Math.floor(Math.random() * 2)];
}

function normalizeGenotype(alleles) {
  return [...alleles]
    .sort((x, y) => {
      const isUpperX = x === x.toUpperCase();
      const isUpperY = y === y.toUpperCase();
      return Number(isUpperY) - Number(isUpperX);
    })
    .join("");
}

function inheritGenotype(fatherGenotype, motherGenotype) {
  const a = inheritAllele(fatherGenotype);
  const b = inheritAllele(motherGenotype);

  return normalizeGenotype([a, b]);
}

function phenotypeFromGenotype(trait, genotype) {
  const hasDominant =
    genotype[0] === genotype[0].toUpperCase() ||
    genotype[1] === genotype[1].toUpperCase();

  if (trait === "capelli") return hasDominant ? "ricci" : "lisci";
  if (trait === "pelle") return hasDominant ? "scura" : "chiara";
  if (trait === "occhi") return hasDominant ? "verdi" : "marroni";
  if (trait === "cultura") return hasDominant ? "cacciatore" : "allevatore";
  if (trait === "vista") return hasDominant ? "normale" : "daltonismo";

  return null;
}

function findAvatarForChild(catalog, phenotype) {
  const candidates = catalog.filter((avatar) => {
    return (
      avatar.sesso === phenotype.sesso &&
      avatar.capelli === phenotype.capelli &&
      avatar.pelle === phenotype.pelle &&
      avatar.occhi === phenotype.occhi &&
      avatar.cacciatore === (phenotype.cultura === "cacciatore") &&
      avatar.occhiali === (phenotype.vista === "daltonismo")
    );
  });

  return pickRandom(candidates);
}

function createChild(catalog, father, mother, birthIndex, fatherLabel = "Bob") {
  const genotype = {
    capelli: inheritGenotype(father.genotype.capelli, mother.genotype.capelli),
    pelle: inheritGenotype(father.genotype.pelle, mother.genotype.pelle),
    occhi: inheritGenotype(father.genotype.occhi, mother.genotype.occhi),
    cultura: inheritGenotype(father.genotype.cultura, mother.genotype.cultura),
    vista: inheritGenotype(father.genotype.vista, mother.genotype.vista),
  };

  const phenotype = {
    sesso: Math.random() < 0.5 ? "M" : "F",
    capelli: phenotypeFromGenotype("capelli", genotype.capelli),
    pelle: phenotypeFromGenotype("pelle", genotype.pelle),
    occhi: phenotypeFromGenotype("occhi", genotype.occhi),
    cultura: phenotypeFromGenotype("cultura", genotype.cultura),
    vista: phenotypeFromGenotype("vista", genotype.vista),
  };

  const avatar = findAvatarForChild(catalog, phenotype);

  return {
    birthIndex,
    genotype,
    phenotype,
    avatar,
    father,
    fatherLabel,
  };
}

function possibleChildGenotypes(fatherGenotype, motherGenotype) {
  const result = new Set();

  for (const fatherAllele of fatherGenotype) {
    for (const motherAllele of motherGenotype) {
      result.add(normalizeGenotype([fatherAllele, motherAllele]));
    }
  }

  return result;
}

function childGenotypeDistribution(fatherGenotype, motherGenotype) {
  const counts = new Map();

  for (const fatherAllele of fatherGenotype) {
    for (const motherAllele of motherGenotype) {
      const genotype = normalizeGenotype([fatherAllele, motherAllele]);
      counts.set(genotype, (counts.get(genotype) ?? 0) + 1);
    }
  }

  return [...counts.entries()].map(([genotype, count]) => ({
    genotype,
    probability: count / 4,
  }));
}

function isCompatibleWithBob(child, bob, alice) {
  return GENETIC_TRAITS.every((trait) => {
    const compatibleGenotypes = possibleChildGenotypes(
      bob.genotype[trait],
      alice.genotype[trait],
    );

    return compatibleGenotypes.has(child.genotype[trait]);
  });
}

function avatarPhenotypeForTrait(avatar, trait) {
  if (trait === "capelli") return avatar.capelli;
  if (trait === "pelle") return avatar.pelle;
  if (trait === "occhi") return avatar.occhi;
  if (trait === "cultura")
    return avatar.cacciatore ? "cacciatore" : "allevatore";
  if (trait === "vista") return avatar.occhiali ? "daltonismo" : "normale";
  return null;
}

function possibleGenotypesFromPhenotype(trait, phenotype) {
  const rule = TRAITS[trait];
  const [A, a] = rule.alleles;

  if (phenotype === rule.recessive) {
    return [{ genotype: `${a}${a}`, probability: 1 }];
  }

  return [
    { genotype: `${A}${A}`, probability: 0.5 },
    { genotype: `${A}${a}`, probability: 0.5 },
  ];
}

function traitCompatibilityProbability(
  secretFatherGenotype,
  bobGenotype,
  aliceGenotype,
) {
  const bobCompatible = possibleChildGenotypes(bobGenotype, aliceGenotype);
  const distribution = childGenotypeDistribution(
    secretFatherGenotype,
    aliceGenotype,
  );

  return distribution.reduce((sum, item) => {
    return sum + (bobCompatible.has(item.genotype) ? item.probability : 0);
  }, 0);
}

function secretFatherCompatibilityProbability(secretFatherAvatar, bob, alice) {
  return GENETIC_TRAITS.reduce((totalProbability, trait) => {
    const phenotype = avatarPhenotypeForTrait(secretFatherAvatar, trait);
    const possibleGenotypes = possibleGenotypesFromPhenotype(trait, phenotype);

    const traitProbability = possibleGenotypes.reduce((sum, item) => {
      return (
        sum +
        item.probability *
          traitCompatibilityProbability(
            item.genotype,
            bob.genotype[trait],
            alice.genotype[trait],
          )
      );
    }, 0);

    return totalProbability * traitProbability;
  }, 1);
}

function estimateAliceRiskScore(males, bob, alice) {
  if (males.length === 0) return 0;

  const averageCompatibility =
    males.reduce((sum, maleAvatar) => {
      return sum + secretFatherCompatibilityProbability(maleAvatar, bob, alice);
    }, 0) / males.length;

  return 1 - averageCompatibility;
}

function getCoupleRiskRecords() {
  if (Array.isArray(coupleRiskAtlas)) return coupleRiskAtlas;
  if (Array.isArray(coupleRiskAtlas.records)) return coupleRiskAtlas.records;
  return [];
}

function findCoupleRiskEntry(bobAvatarId, aliceAvatarId) {
  return getCoupleRiskRecords().find(
    (entry) => entry.bobId === bobAvatarId && entry.aliceId === aliceAvatarId,
  );
}

function formatTraitName(trait) {
  const labels = {
    capelli: "Capelli",
    pelle: "Pelle",
    occhi: "Occhi",
    cultura: "Cultura",
    vista: "Vista",
  };

  return labels[trait] ?? trait;
}

function formatPhenotype(trait, phenotype) {
  if (trait === "pelle") return `pelle ${phenotype}`;
  if (trait === "occhi") return `occhi ${phenotype}`;
  if (trait === "vista")
    return phenotype === "normale" ? "vista normale" : phenotype;
  return phenotype;
}

function genotypeWithPhenotype(trait, genotype) {
  const phenotype = phenotypeFromGenotype(trait, genotype);
  return `${genotype} → ${formatPhenotype(trait, phenotype)}`;
}

function genoClass(genotype) {
  const upper0 = genotype[0] === genotype[0].toUpperCase();
  const upper1 = genotype[1] === genotype[1].toUpperCase();
  if (upper0 && upper1) return "AA";
  if (!upper0 && !upper1) return "aa";
  return "Aa";
}

// Sotto assegnazione "canonical", Bob e Alice sono sempre Aa (fenotipo
// dominante) o aa (fenotipo recessivo): non esiste mai AA per loro, quindi
// il loro genotipo è già del tutto determinato dal fenotipo visibile.
// L'unico caso in cui il fenotipo del figlio NON basta a confermare la
// compatibilità è Bob recessivo puro (aa) × Alice eterozigote (Aa): un padre
// misterioso che dona l'allele dominante genera un figlio AA, identico a
// vista a un figlio Aa (entrambi fenotipo dominante, entrambi ottenibili da
// Bob×Alice come classe fenotipica) ma AA è geneticamente impossibile per
// Bob. Serve il genotipo del figlio per accorgersene.
function requiresDnaExam(bobGenotype, aliceGenotype) {
  return genoClass(bobGenotype) === "aa" && genoClass(aliceGenotype) === "Aa";
}

function alleleExplanation(trait, childGenotype, bobGenotype) {
  const childAlleles = [...new Set(childGenotype.split(""))];
  const bobAlleles = new Set(bobGenotype.split(""));
  const missingAlleles = childAlleles.filter(
    (allele) => !bobAlleles.has(allele),
  );

  if (missingAlleles.length > 0) {
    return `Bob non possiede l'allele ${missingAlleles.join(" o ")}.`;
  }

  return `Il genotipo ${childGenotype} non è ottenibile dall'incrocio Bob × Alice.`;
}

function explainIncompatibility(child, bob, alice) {
  return GENETIC_TRAITS.map((trait) => {
    const possible = possibleChildGenotypes(
      bob.genotype[trait],
      alice.genotype[trait],
    );

    const possibleList = [...possible];
    const childGenotype = child.genotype[trait];
    const compatible = possible.has(childGenotype);

    return {
      trait,
      label: formatTraitName(trait),
      bobGenotype: bob.genotype[trait],
      aliceGenotype: alice.genotype[trait],
      childGenotype,
      possibleGenotypes: possibleList,
      possibleDescriptions: possibleList.map((genotype) =>
        genotypeWithPhenotype(trait, genotype),
      ),
      childDescription: genotypeWithPhenotype(trait, childGenotype),
      reason: alleleExplanation(trait, childGenotype, bob.genotype[trait]),
      compatible,
      requiresDnaExam: requiresDnaExam(bob.genotype[trait], alice.genotype[trait]),
    };
  });
}

function dnaConfirmationTraitLabels(child, bob, alice) {
  return explainIncompatibility(child, bob, alice)
    .filter((row) => !row.compatible && row.requiresDnaExam)
    .map((row) => row.label);
}


function PanelText({ children, title }) {
  return (
    <div style={styles.riskBox} title={title}>
      {children}
    </div>
  );
}

function getChildCardStyle(child) {
  if (child.fatherLabel !== "misterioso") {
    return styles.childCard;
  }

  return child.compatibleWithBob
    ? styles.compatibleSecretChildCard
    : styles.incompatibleSecretChildCard;
}

export default function RandomCouplePage() {
  const catalog = useMemo(() => buildPhotoCatalog(), []);
  const [selectedSecretFather, setSelectedSecretFather] = useState(null);
  const [selectedExplanationChild, setSelectedExplanationChild] =
    useState(null);
  const [videoOverviewOpen, setVideoOverviewOpen] = useState(false);

  const males = useMemo(
    () => catalog.filter((a) => a.sesso === "M"),
    [catalog],
  );

  const females = useMemo(
    () => catalog.filter((a) => a.sesso === "F"),
    [catalog],
  );

  // Coppia di default scelta per mostrare tutte le casistiche di
  // compatibilità in un solo colpo: capelli/pelle (aa×aa, escluso a vista se
  // il figlio è dominante), occhi (Aa×Aa, sempre compatibile), cultura/vista
  // (aa×Aa, caso dubbio — serve il genotipo per essere certi).
  const DEFAULT_MALE_ID = 10;
  const DEFAULT_FEMALE_ID = 3;

  const [pair, setPair] = useState(() => ({
    male: createIndividual(
      males.find((a) => a.id === DEFAULT_MALE_ID) ?? males[0],
      "canonical",
    ),
    female: createIndividual(
      females.find((a) => a.id === DEFAULT_FEMALE_ID) ?? females[0],
      "canonical",
    ),
  }));

  const [children, setChildren] = useState([]);

  const coupleRiskEntry = useMemo(
    () => findCoupleRiskEntry(pair.male.avatar.id, pair.female.avatar.id),
    [pair],
  );

  const theoreticalLuckScore = useMemo(() => {
    if (typeof coupleRiskEntry?.fortunaTeorica === "number") {
      return coupleRiskEntry.fortunaTeorica;
    }

    const discoveryRisk = estimateAliceRiskScore(males, pair.male, pair.female);
    return 1 - discoveryRisk;
  }, [coupleRiskEntry, males, pair]);

  function addChildWithBob() {
    setChildren((currentChildren) => {
      if (currentChildren.length >= MAX_CHILDREN) {
        return currentChildren;
      }

      const birthIndex = currentChildren.length + 1;
      const newChild = createChild(
        catalog,
        pair.male,
        pair.female,
        birthIndex,
        "Bob",
      );

      return [...currentChildren, newChild];
    });
  }

  function addSecretChild() {
    if (children.length >= MAX_CHILDREN) {
      return;
    }

    const birthIndex = children.length + 1;
    const secretFather = createIndividual(pickRandom(males));
    const newChild = createChild(
      catalog,
      secretFather,
      pair.female,
      birthIndex,
      "misterioso",
    );
    const compatibleWithBob = isCompatibleWithBob(
      newChild,
      pair.male,
      pair.female,
    );

    if (!compatibleWithBob) {
      playBeep();
    }

    setChildren((currentChildren) => {
      if (currentChildren.length >= MAX_CHILDREN) {
        return currentChildren;
      }

      return [
        ...currentChildren,
        {
          ...newChild,
          birthIndex: currentChildren.length + 1,
          compatibleWithBob,
        },
      ];
    });
  }

  function regenerate() {
    setPair(buildRandomPair(males, females));
    setChildren([]);
    setSelectedSecretFather(null);
    setSelectedExplanationChild(null);
  }

  const secretChildren = children.filter((c) => c.fatherLabel === "misterioso");

  const compatibleSecretChildren = secretChildren.filter(
    (c) => c.compatibleWithBob === true,
  );

  const incompatibleSecretChildren = secretChildren.filter(
    (c) => c.compatibleWithBob === false,
  );

  const aliceLuckScore =
    secretChildren.length === 0
      ? null
      : compatibleSecretChildren.length / secretChildren.length;

  const aliceBrokenHeart = secretChildren.length > 0;

  const bobBrokenHeart = incompatibleSecretChildren.length > 0;

  return (
    <main style={styles.main}>
      <button
        onClick={regenerate}
        style={{ ...styles.button, display: "block", margin: "16px auto 24px" }}
      >
        Genera nuova coppia
      </button>

      <div style={styles.videoOverviewButtonWrapper}>
        <button
          type="button"
          onClick={() => setVideoOverviewOpen(true)}
          style={styles.videoOverviewButton}
        >
          <img
            src="https://img.youtube.com/vi/SRArX_RwVBs/hqdefault.jpg"
            alt=""
            style={styles.videoOverviewThumb}
          />
          <span style={styles.videoOverviewPlayIcon}>▶</span>
          <span style={styles.videoOverviewLabel}>
            🎬 Guarda il video overview
          </span>
        </button>
      </div>

      <section style={styles.couple}>
        <ParentCard
          title="Bob"
          individual={pair.male}
          showHeart
          brokenHeart={bobBrokenHeart}
        />
        <ParentCard
          title="Alice"
          individual={pair.female}
          female
          showHeart
          brokenHeart={aliceBrokenHeart}
        />
      </section>

      <PanelText>
        <div>
          <strong>
            Fortuna teorica Bob/Alice: {(theoreticalLuckScore * 100).toFixed(1)}
            %
          </strong>
        </div>

        {coupleRiskEntry?.descrizione && (
          <div style={styles.riskDescription}>
            {coupleRiskEntry.descrizione}
          </div>
        )}
      </PanelText>

      <hr style={styles.hr} />

      <h2>Figli: {children.length}</h2>

      {secretChildren.length > 0 && (
        <div style={styles.statsBox}>
          <div>Figli misteriosi: {secretChildren.length}</div>
          <div>Incompatibili con Bob: {incompatibleSecretChildren.length}</div>
          <div>
            Percentuale osservata:{" "}
            {(
              (100 * incompatibleSecretChildren.length) /
              secretChildren.length
            ).toFixed(1)}
            %
          </div>
          <div>Fortuna osservata: {(aliceLuckScore * 100).toFixed(1)}%</div>
        </div>
      )}

      <div style={styles.childButtons}>
        <button
          onClick={addChildWithBob}
          style={styles.button}
          disabled={children.length >= MAX_CHILDREN}
        >
          Genera figlio con Bob
        </button>

        <button
          onClick={addSecretChild}
          style={styles.secretButton}
          disabled={children.length >= MAX_CHILDREN}
        >
          🕵️ Padre misterioso
        </button>
      </div>

      <section style={styles.childrenGrid}>
        {children.map((child) => (
          <article key={child.birthIndex} style={getChildCardStyle(child)}>
            <AvatarSprite avatar={child.avatar} size={120} />

            <strong>
              Figlio #{child.birthIndex}
              {child.fatherLabel === "misterioso" ? " 🕵️" : ""}
            </strong>

            <p style={styles.childText}>
              Avatar #{child.avatar.id}
              <br />
              {child.phenotype.capelli} · pelle {child.phenotype.pelle}
              <br />
              occhi {child.phenotype.occhi}
              {" · "}
              {child.phenotype.cultura}
              {child.phenotype.vista === "daltonismo" ? " · daltonismo" : ""}
              <br />
              {child.fatherLabel === "misterioso" ? (
                <button
                  type="button"
                  onClick={() => setSelectedSecretFather(child.father)}
                  style={styles.linkButton}
                >
                  🕵️ Padre misterioso
                </button>
              ) : (
                "♂ Bob"
              )}
            </p>

            {child.fatherLabel === "misterioso" &&
              (() => {
                const dnaTraits = !child.compatibleWithBob
                  ? dnaConfirmationTraitLabels(child, pair.male, pair.female)
                  : [];
                const dnaTooltip =
                  dnaTraits.length > 0
                    ? `Tratti dubbi dal solo fenotipo: ${dnaTraits.join(", ")}`
                    : undefined;

                return (
                  <div style={styles.compatibilityBadge}>
                    {child.compatibleWithBob ? (
                      <span>🟡 Compatibile con Bob</span>
                    ) : (
                      <>
                        <span>🔴 Incompatibile con Bob</span>
                        {dnaTraits.length > 0 && (
                          <span style={styles.dnaExamBadge} title={dnaTooltip}>
                            🧬 solo il DNA lo rivela
                          </span>
                        )}
                      </>
                    )}
                    {!child.compatibleWithBob && (
                      <button
                        type="button"
                        onClick={() => setSelectedExplanationChild(child)}
                        style={styles.infoButton}
                        aria-label={`Spiega perché il figlio #${child.birthIndex} è incompatibile con Bob`}
                        title="Spiega perché Bob è escluso"
                      >
                        ℹ
                      </button>
                    )}
                  </div>
                );
              })()}
          </article>
        ))}
      </section>

      <footer style={styles.dnaFooter}>
        <PanelText>
          <h3 style={styles.dnaFooterTitle}>
            🧬 Il badge &quot;solo il DNA lo rivela&quot;
          </h3>
          <p style={styles.dnaFooterText}>
            Per ogni tratto, se Bob è omozigote recessivo (es. <code>cc</code>)
            e Alice è eterozigote (es. <code>Cc</code>), un figlio dal fenotipo
            dominante può nascondere due genotipi possibili: uno compatibile con
            Bob (<code>Cc</code>) e uno impossibile (<code>CC</code>), fra loro
            indistinguibili guardando solo l&apos;aspetto del figlio.
          </p>
          <p style={styles.dnaFooterText}>
            Il badge
            <span style={styles.dnaRevealPanelInline}>
              🧬 solo il DNA lo rivela
            </span>
            compare solo quando questa ambiguità porta davvero
            all&apos;esclusione di Bob: significa che, guardando il solo
            fenotipo, il figlio sarebbe potuto sembrare compatibile, e solo il
            genotipo nascosto rivela l&apos;incompatibilità reale. Quando invece
            il figlio risulta comunque compatibile, non viene mostrato nulla: è
            l&apos;esito più ordinario, senza nulla di sospetto da indicare.
          </p>
        </PanelText>
      </footer>

      {selectedSecretFather && (
        <Modal onClose={() => setSelectedSecretFather(null)}>
          <ParentCard
            title="Padre misterioso"
            individual={selectedSecretFather}
          />
        </Modal>
      )}

      {selectedExplanationChild && (
        <IncompatibilityModal
          child={selectedExplanationChild}
          bob={pair.male}
          alice={pair.female}
          onClose={() => setSelectedExplanationChild(null)}
        />
      )}

      {videoOverviewOpen && (
        <Modal onClose={() => setVideoOverviewOpen(false)}>
          <div style={styles.videoOverviewWrapper}>
            <iframe
              src="https://www.youtube.com/embed/SRArX_RwVBs?autoplay=1"
              title="Cheat Stories — video overview"
              style={styles.videoOverviewIframe}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          </div>
        </Modal>
      )}
      <footer className="projects-footer">
        <a href="https://links-page-bennibeni.vercel.app/">← All projects</a>
      </footer>
    </main>
  );
}

function Modal({ children, onClose }) {
  return (
    <div style={styles.modalBackdrop}>
      <div style={styles.modalShell}>
        {children}

        <button
          type="button"
          onClick={onClose}
          style={styles.closeButton}
          aria-label="Chiudi modale"
        >
          ×
        </button>
      </div>
    </div>
  );
}

function IncompatibilityModal({ child, bob, alice, onClose }) {
  const explanationRows = explainIncompatibility(child, bob, alice);
  const incompatibleRows = explanationRows.filter((row) => !row.compatible);
  const dnaOnlyRows = explanationRows.filter(
    (row) =>
      row.compatible &&
      row.requiresDnaExam &&
      phenotypeFromGenotype(row.trait, row.childGenotype) !== TRAITS[row.trait].recessive,
  );
  const compatibleCount = explanationRows.length - incompatibleRows.length;
  const isExcluded = incompatibleRows.length > 0;

  return (
    <Modal onClose={onClose}>
      <div style={styles.explanationPanel}>
        <h2 style={styles.explanationTitle}>
          {isExcluded ? "Perché Bob è escluso" : "Perché serve il genotipo per confermare Bob"}
        </h2>

        <p style={styles.explanationIntro}>
          {isExcluded ? (
            <>
              Figlio #{child.birthIndex}, Avatar #{child.avatar.id}. Sono
              stati trovati {incompatibleRows.length} tratti incompatibili.
              Ne basta uno solo per escludere Bob come padre biologico.
            </>
          ) : (
            <>
              Figlio #{child.birthIndex}, Avatar #{child.avatar.id}. Tutti i
              tratti sono compatibili con Bob, ma {dnaOnlyRows.length} di
              essi lo erano solo grazie al genotipo nascosto: dal solo
              fenotipo del figlio, Bob avrebbe potuto risultare escluso.
            </>
          )}
        </p>

        {incompatibleRows.map((row) => (
          <section key={row.trait} style={styles.incompatibilityTraitBox}>
            <h3 style={styles.traitTitle}>
              {row.label}
              {row.requiresDnaExam && (
                <span style={styles.dnaExamBadge}>🧬 solo il DNA lo rivela</span>
              )}
            </h3>

            <div style={styles.geneticComparison}>
              <strong>Bob × Alice possono generare:</strong>
              <ul style={styles.genotypeList}>
                {row.possibleDescriptions.map((description) => (
                  <li key={description}>{description}</li>
                ))}
              </ul>
            </div>

            <div style={styles.geneticComparison}>
              <strong>Il figlio ha:</strong>
              <div>{row.childDescription}</div>
            </div>

            <div style={styles.exclusionReason}>
              ✘ {row.reason} Questo tratto non è compatibile con Bob (
              {row.bobGenotype}) e Alice ({row.aliceGenotype}).
              {row.requiresDnaExam && (
                <>
                  {" "}
                  Dal solo fenotipo del figlio (dominante) questa esclusione
                  non era rilevabile: Bob (omozigote recessivo) e un padre
                  eterozigote avrebbero potuto generare lo stesso fenotipo.
                </>
              )}
            </div>
          </section>
        ))}

        {compatibleCount > 0 && (
          <p style={styles.compatibleSummary}>
            Gli altri {compatibleCount} tratti sono compatibili con Bob.
          </p>
        )}

        {dnaOnlyRows.map((row) => (
          <section key={row.trait} style={styles.dnaExamTraitBox}>
            <h3 style={styles.traitTitle}>
              {row.label} <span style={styles.dnaExamBadge}>richiede esame del DNA</span>
            </h3>

            <div style={styles.geneticComparison}>
              <strong>Il figlio ha:</strong>
              <div>{row.childDescription}</div>
            </div>

            <div style={styles.exclusionReason}>
              ✓ Compatibile con Bob ({row.bobGenotype}) e Alice (
              {row.aliceGenotype}), ma solo a livello di genotipo: dal solo
              fenotipo del figlio non si poteva escludere che fosse un
              genotipo impossibile per Bob (Bob è omozigote recessivo, Alice
              eterozigote — un padre dominante avrebbe potuto generare un
              figlio geneticamente incompatibile ma fenotipicamente identico).
            </div>
          </section>
        ))}

        <div style={styles.explanationConclusion}>
          {isExcluded ? (
            <>
              Conclusione: Bob è escluso perché almeno un genotipo del figlio
              non può essere prodotto dall&apos;incrocio Bob × Alice.
            </>
          ) : (
            <>
              Conclusione: Bob non è escluso. Il genotipo reale del figlio
              conferma la compatibilità, ma sul fenotipo da solo non ci si
              poteva fidare per questo/i tratto/i.
            </>
          )}
        </div>
      </div>
    </Modal>
  );
}

function ParentCard({
  title,
  individual,
  female = false,
  showHeart = false,
  brokenHeart = false,
}) {
  const avatar = individual.avatar;
  const genotype = individual.genotype;

  return (
    <article style={styles.card}>
      <div style={styles.parentContent}>
        <div style={styles.avatarColumn}>
          <div style={styles.parentAvatarWrapper}>
            <AvatarSprite avatar={avatar} size={220} />

            {showHeart && (
              <span
                style={styles.heartBadge}
                title={
                  brokenHeart ? "Relazione compromessa" : "Relazione integra"
                }
                aria-label={brokenHeart ? "Cuore spezzato" : "Cuore"}
              >
                {brokenHeart ? "💔" : "❤️"}
              </span>
            )}
          </div>

          <h2 style={styles.parentTitle}>
            <span>{title}</span>
            <span style={female ? styles.femaleSymbol : styles.maleSymbol}>
              {female ? "♀" : "♂"}
            </span>
          </h2>

          <p>
            Avatar #{avatar.id}
            {" · "}
            {avatar.capelli}, pelle {avatar.pelle}, occhi {avatar.occhi},{" "}
            {avatar.cacciatore
              ? female
                ? "cacciatrice"
                : "cacciatore"
              : female
                ? "allevatrice"
                : "allevatore"}
            {avatar.occhiali ? (female ? ", daltonica" : ", daltonico") : ""}
          </p>
        </div>

        <div style={styles.genotypeSideBox}>
          <strong>Genotipo</strong>
          <div>Capelli: {genotype.capelli}</div>
          <div>Pelle: {genotype.pelle}</div>
          <div>Occhi: {genotype.occhi}</div>
          <div>Cultura: {genotype.cultura}</div>
          <div>Vista: {genotype.vista}</div>
        </div>
      </div>
    </article>
  );
}

const baseChildCard = {
  borderRadius: 12,
  padding: 14,
  paddingBottom: 16,
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  textAlign: "center",
};

const styles = {
  main: {
    padding: 24,
    fontFamily: "system-ui, sans-serif",
  },
  button: {
    margin: "16px 0 24px",
    padding: "10px 16px",
    borderRadius: 10,
    border: "1px solid #ccc",
    cursor: "pointer",
  },
  secretButton: {
    margin: "16px 0 24px",
    padding: "10px 16px",
    borderRadius: 10,
    border: "1px solid #d4b106",
    background: "#fff7cc",
    cursor: "pointer",
  },
  statsBox: {
    marginBottom: 16,
    padding: 12,
    border: "1px solid #ddd",
    borderRadius: 10,
    background: "#fafafa",
    lineHeight: 1.6,
  },
  theoreticalLuckBox: {
    width: "fit-content",
    margin: "20px auto 0",
    padding: "10px 14px",
    borderRadius: 10,
    background: "#fff7cc",
    border: "1px solid #d4b106",
    fontWeight: 700,
  },
  childButtons: {
    display: "flex",
    gap: 12,
    flexWrap: "wrap",
  },
  videoOverviewButtonWrapper: {
    display: "flex",
    justifyContent: "center",
    marginBottom: 20,
  },
  videoOverviewButton: {
    position: "relative",
    display: "inline-flex",
    alignItems: "center",
    gap: 10,
    padding: 6,
    border: "1px solid #ddd",
    borderRadius: 10,
    background: "#fff",
    cursor: "pointer",
  },
  videoOverviewThumb: {
    width: 96,
    height: 54,
    objectFit: "cover",
    borderRadius: 6,
    display: "block",
  },
  videoOverviewPlayIcon: {
    position: "absolute",
    left: 6,
    width: 96,
    height: 54,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 18,
    color: "#fff",
    background: "rgba(0,0,0,0.35)",
    borderRadius: 6,
  },
  videoOverviewLabel: {
    fontSize: 13,
    fontWeight: 700,
    color: "#222",
    paddingRight: 8,
  },
  videoOverviewWrapper: {
    position: "relative",
    width: "min(90vw, 720px)",
    paddingBottom: "min(50.625vw, 405px)", // 56.25% di width, calcolato esplicitamente
    height: 0,
    borderRadius: 12,
    overflow: "hidden",
    boxShadow: "0 2px 10px rgba(0,0,0,.15)",
  },
  videoOverviewIframe: {
    position: "absolute",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    border: 0,
  },
  couple: {
    display: "flex",
    justifyContent: "center",
    alignItems: "flex-start",
    gap: 24,
    flexWrap: "wrap",
  },
  card: {
    width: 520,
    padding: 20,
    border: "1px solid #ddd",
    borderRadius: 18,
    textAlign: "center",
    background: "#fff",
  },
  parentContent: {
    display: "flex",
    justifyContent: "center",
    alignItems: "flex-start",
    gap: 20,
  },
  avatarColumn: {
    width: 240,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
  },
  parentAvatarWrapper: {
    position: "relative",
    display: "inline-block",
  },
  heartBadge: {
    position: "absolute",
    right: 8,
    bottom: 8,
    fontSize: 28,
    lineHeight: 1,
    filter: "drop-shadow(0 1px 2px rgba(0,0,0,0.35))",
    pointerEvents: "none",
  },
  genotypeSideBox: {
    minWidth: 170,
    padding: 12,
    borderRadius: 12,
    background: "#f7f7f7",
    fontFamily: "monospace",
    fontSize: 14,
    lineHeight: 1.7,
    textAlign: "left",
  },
  genotypeBox: {
    marginTop: 12,
    padding: 12,
    borderRadius: 12,
    background: "#f7f7f7",
    fontFamily: "monospace",
    fontSize: 14,
    lineHeight: 1.6,
    textAlign: "left",
  },
  riskBox: {
    marginTop: 10,
    width: "100%",
    boxSizing: "border-box",
    padding: 8,
    borderRadius: 10,
    background: "#fff7cc",
    border: "1px solid #d4b106",
    fontWeight: 700,
  },
  dnaRevealPanelInline: {
    display: "inline-block",
    margin: "0 6px",
    padding: "2px 8px",
    borderRadius: 10,
    background: "#fff7cc",
    border: "1px solid #d4b106",
    fontWeight: 700,
    verticalAlign: "middle",
  },
  parentTitle: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },
  maleSymbol: {
    color: "#2060c0",
    fontWeight: 800,
    fontSize: 28,
  },
  femaleSymbol: {
    color: "#c04080",
    fontWeight: 800,
    fontSize: 28,
  },
  avatarContainer: {
    display: "flex",
    justifyContent: "center",
    width: "100%",
  },
  hr: {
    margin: "32px 0",
    border: 0,
    borderTop: "1px solid #ddd",
  },
  childrenGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))",
    gap: 16,
    marginTop: 16,
  },
  childCard: {
    ...baseChildCard,
    border: "1px solid #ddd",
    background: "#fff",
  },
  compatibleSecretChildCard: {
    ...baseChildCard,
    border: "1px solid #d4b106",
    background: "#fff7cc",
  },
  incompatibleSecretChildCard: {
    ...baseChildCard,
    border: "1px solid #d88",
    background: "#ffe5e5",
  },
  childText: {
    marginTop: 8,
    fontSize: 13,
    lineHeight: 1.4,
  },
  compatibilityBadge: {
    marginTop: 8,
    marginBottom: 2,
    fontSize: 12,
    fontWeight: 700,
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    rowGap: 6,
  },
  linkButton: {
    border: 0,
    background: "transparent",
    color: "#7a3a00",
    textDecoration: "underline",
    cursor: "pointer",
    font: "inherit",
    padding: 0,
  },
  modalBackdrop: {
    position: "fixed",
    inset: 0,
    background: "rgba(0, 0, 0, 0.45)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1000,
  },
  modalShell: {
    position: "relative",
    display: "inline-block",
    maxWidth: "calc(100vw - 32px)",
    maxHeight: "calc(100vh - 32px)",
  },
  closeButton: {
    position: "absolute",
    top: 0,
    right: 0,
    transform: "translate(50%, -50%)",
    width: 32,
    height: 32,
    borderRadius: "50%",
    border: "1px solid #bbb",
    background: "#fff",
    color: "#333",
    fontSize: 22,
    fontWeight: 700,
    cursor: "pointer",
    boxShadow: "0 2px 8px rgba(0,0,0,.25)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1001,
  },
  infoButton: {
    marginLeft: 6,
    width: 18,
    height: 18,
    borderRadius: "50%",
    border: "1px solid #2f80ed",
    background: "#2f80ed",
    color: "#fff",
    fontSize: 12,
    fontWeight: 700,
    lineHeight: "16px",
    cursor: "pointer",
    padding: 0,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
  },
  explanationPanel: {
    position: "relative",
    background: "#fff",
    borderRadius: 18,
    padding: 24,
    width: 520,
    maxWidth: "calc(100vw - 32px)",
    maxHeight: "calc(100vh - 64px)",
    overflowY: "auto",
    boxSizing: "border-box",
  },
  explanationTitle: {
    margin: "0 32px 8px 0",
  },
  explanationIntro: {
    marginTop: 0,
    color: "#444",
    lineHeight: 1.5,
  },
  incompatibilityTraitBox: {
    marginTop: 12,
    padding: 12,
    border: "1px solid #d88",
    borderRadius: 12,
    background: "#fff5f5",
    lineHeight: 1.6,
  },
  dnaExamTraitBox: {
    marginTop: 12,
    padding: 12,
    border: "1px solid #e0c15c",
    borderRadius: 12,
    background: "#fffdf3",
    lineHeight: 1.6,
  },
  traitTitle: {
    margin: "0 0 6px",
  },
  dnaExamBadge: {
    fontSize: 12,
    fontWeight: 700,
    color: "#7a5c00",
    background: "#fff3c4",
    border: "1px solid #e0c15c",
    borderRadius: 999,
    padding: "2px 8px",
    marginLeft: 8,
    verticalAlign: "middle",
    cursor: "default",
  },
  dnaFooter: {
    marginTop: 40,
  },
  dnaFooterTitle: {
    margin: "0 0 8px",
    fontSize: 15,
    textAlign: "center",
    overflowWrap: "normal",
    wordBreak: "normal",
  },
  dnaFooterText: {
    margin: "8px 0",
    fontSize: 13,
    fontWeight: 400,
    lineHeight: 1.6,
    textAlign: "left",
    overflowWrap: "normal",
    wordBreak: "normal",
  },
  exclusionReason: {
    marginTop: 6,
    fontWeight: 700,
  },
  geneticComparison: {
    marginTop: 8,
  },
  genotypeList: {
    margin: "4px 0 0 18px",
    padding: 0,
  },
  compatibleSummary: {
    marginTop: 14,
    color: "#444",
    lineHeight: 1.5,
  },
  explanationConclusion: {
    marginTop: 14,
    padding: 12,
    borderRadius: 12,
    background: "#f7f7f7",
    fontWeight: 700,
    lineHeight: 1.5,
  },
  riskDescription: {
    marginTop: 10,
    fontWeight: 400,
    lineHeight: 1.5,
    textAlign: "left",
    fontSize: 14,
  },
};
