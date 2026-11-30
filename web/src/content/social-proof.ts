/**
 * Preuve sociale. La section reste masquée tant que cette liste est vide.
 * N'y mettre que des données réelles et vérifiables, avec l'accord des studios cités.
 */
export type ProofItem = { name: string; logo?: string; href?: string };

export const SOCIAL_PROOF: { caption: { en: string; fr: string }; items: ProofItem[] } = {
  caption: { en: "", fr: "" },
  items: [],
};
