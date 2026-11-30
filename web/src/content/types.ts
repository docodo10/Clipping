export type Lang = "en" | "fr";

export type FeatureId = "codes" | "events" | "stats" | "moderation";

export type Feature = {
  id: FeatureId;
  /** *mot* : affiché en bleu. */
  title: string;
  body: string;
  /** Exemple de commande tiré du brief ; absent quand le brief n'en donne pas. */
  command?: string;
  items: string[];
};

export type Plan = {
  name: string;
  price: string;
  per?: string;
  note: string;
  items: string[];
  primaryLabel: string;
  primaryHref: "invite" | "contact";
  featured?: boolean;
};

export type LegalSection = { heading: string; paragraphs: string[] };

export type Dict = {
  lang: Lang;
  meta: { title: string; description: string; ogTitle: string };
  nav: {
    features: string;
    howItWorks: string;
    pricing: string;
    faq: string;
    openMenu: string;
    closeMenu: string;
    skip: string;
    otherLanguage: string;
    home: string;
    closeAnnouncement: string;
  };
  cta: { primary: string; secondary: string; contact: string };
  announce: string;
  hero: {
    /** {roblox} et {discord} sont remplacés par les logos. */
    titleLines: [string, string];
    sub: string;
    srDemo: string;
    demo: {
      channel: string;
      demoTag: string;
      earlierAuthor: string;
      earlierTime: string;
      earlierText: string;
      you: string;
      justNow: string;
      bot: string;
      botActive: (code: string) => string;
      botAnnounced: string;
      composerPlaceholder: string;
      panelTitle: string;
      noCode: string;
      creating: string;
      active: string;
      reward: string;
      expires: string;
      usesLabel: string;
      usesSince: string;
      allServers: string;
    };
  };
  strip: { titleLines: [string, string]; tiles: { id: FeatureId; label: string }[] };
  features: Feature[];
  mocks: {
    example: string;
    justNow: string;
    bot: string;
    codes: { channel: string; text: string; hint: string; uses: string; ends: string };
    events: { title: string; server: string; on: string };
    stats: { channel: string; edited: string; tiles: [string, string][] };
    moderation: {
      thread: string;
      botTime: string;
      newReport: string;
      fields: [string, string][];
      mod: string;
      modTime: string;
      modReply: string;
      banned: string;
    };
  };
  how: { title: string; intro: string; steps: { label: string; title: string; body: string }[] };
  pricing: { title: string; intro: string; plans: Plan[]; footnote: string };
  faq: { title: string; items: { q: string; a: string }[] };
  closing: { title: string; body: string };
  footer: {
    tagline: string;
    product: string;
    legal: string;
    language: string;
    terms: string;
    privacy: string;
    notAffiliated: string;
    rights: string;
  };
  legal: {
    draft: string;
    updated: string;
    terms: { title: string; sections: LegalSection[] };
    privacy: { title: string; sections: LegalSection[] };
  };
};
