export const MAX_CHILDREN = 256;

export const GENETIC_TRAITS = ["capelli", "pelle", "occhi", "cultura", "vista"];

export const TRAIT_LABELS_IT = {
  capelli: "Capelli",
  pelle: "Pelle",
  occhi: "Occhi",
  cultura: "Cultura",
  vista: "Vista",
};

// Maps (bobGenoClass_aliceGenoClass) → Italian explanation used in generateDescrizione
export const TRAIT_REASON = {
  aa_aa:
    "entrambi recessivi puri — qualsiasi allele dominante trasmesso dal padre misterioso produce un figlio incompatibile con Bob",
  AA_AA:
    "entrambi dominanti puri — qualsiasi allele recessivo trasmesso dal padre misterioso produce un figlio incompatibile con Bob",
  AA_aa:
    "Bob dominante puro, Alice recessiva — con Bob i figli sono sempre eterozigoti; un padre che trasmette l'allele recessivo genera figli incompatibili",
  aa_AA:
    "Bob recessivo puro, Alice dominante — con Bob i figli sono sempre eterozigoti; un padre che trasmette l'allele dominante genera figli incompatibili",
  AA_Aa:
    "Bob dominante puro, Alice eterozigote — un padre recessivo può generare figli omozigoti recessivi, incompatibili con Bob",
  aa_Aa:
    "Bob recessivo puro, Alice eterozigote — un padre dominante può generare figli omozigoti dominanti, incompatibili con Bob",
  Aa_Aa:
    "entrambi eterozigoti — tutti e tre i genotipi figli sono compatibili con Bob; il padre misterioso non può essere escluso su questo tratto",
  Aa_aa:
    "Bob eterozigote, Alice recessiva — Bob copre già tutti i genotipi che Alice può generare con qualsiasi padre",
  Aa_AA:
    "Bob eterozigote, Alice dominante — Bob copre già tutti i genotipi che Alice può generare con qualsiasi padre",
};
