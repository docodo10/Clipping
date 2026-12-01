import type { GlyphName } from "@/components/Glyph";

export type Lang = "en" | "fr";

export type Plan = {
  name: string;
  /** Ligne grise sous le nom. */
  tagline: string;
  price: string;
  per: string;
  items: string[];
  featured?: boolean;
};

export type LegalSection = { heading: string; paragraphs: string[] };

/** Titre avec un mot mis en avant (dégradé du logo) : [avant, mot, après]. */
export type Accent = [string, string, string];

export type Card = { title: string; body: string };

export type CommandRow = { name: string; example: string; result: string };

export type Dict = {
  lang: Lang;
  meta: { title: string; description: string; ogTitle: string };
  nav: {
    features: string;
    commands: string;
    setup: string;
    pricing: string;
    faq: string;
    openMenu: string;
    closeMenu: string;
    skip: string;
    otherLanguage: string;
    home: string;
  };
  cta: {
    primary: string;
    short: string;
    more: string;
    inviteHint: string;
    contact: string;
    contactHint: string;
    learnMore: string;
  };
  hero: {
    badge: string;
    titleLines: [string, string];
    srDemo: string;
    demo: {
      server: string;
      categories: [string, string, string];
      channels: { info: string[]; community: string[]; staff: string[] };
      active: string;
      topic: string;
      earlierAuthor: string;
      earlierTime: string;
      earlierText: string;
      you: string;
      used: string;
      justNow: string;
      botName: string;
      appTag: string;
      command: string;
      cardTitle: [string, string];
      fields: { reward: [string, string]; ends: [string, string]; uses: string; posted: [string, string] };
      buttons: [string, string, string];
      composer: string;
      game: {
        title: string;
        code: string;
        waiting: string;
        live: string;
        reward: string;
        uses: string;
        servers: string;
        toast: string;
      };
    };
  };
  intro: { label: string; paragraphs: { lead: string; body: string }[] };
  jobs: {
    label: string;
    titleLines: [string, string];
    iconsLabel: string;
    body: string;
    cards: [Card, Card, Card];
    ill: {
      code: string;
      reward: string;
      uses: string;
      ends: string;
      events: { name: string; state: string; live: string }[];
      statsLabel: string;
      statsNote: string;
    };
  };
  commands: {
    title: Accent;
    body: string;
    tabsLabel: string;
    tabs: { id: string; label: string; rows: CommandRow[] }[];
  };
  reports: {
    title: Accent;
    body: string;
    inGame: string;
    chat: [string, string][];
    thread: string;
    threadTitle: string;
    threadFields: [string, string][];
    buttons: [string, string, string];
  };
  moderation: {
    label: string;
    title: Accent;
    body: string;
    cards: [Card, Card, Card];
    ill: {
      reported: string;
      reason: string;
      banTitle: string;
      duration: string;
      durationValue: string;
      shown: string;
      shownValue: string;
      banned: string;
      unban: string;
      logTitle: string;
    };
    module: {
      title: string;
      muted: string;
      items: Card[];
      file: string;
    };
  };
  dev: {
    label: string;
    title: Accent;
    body: string;
    cards: [Card, Card, Card];
    ill: {
      configTitle: string;
      config: [string, string][];
      errorTitle: string;
      errorText: string;
      errorMeta: string;
      studioTitle: string;
      studioPaired: string;
      studioInstall: string;
      studioNotes: string;
    };
  };
  setup: {
    label: string;
    title: Accent;
    body: string;
    steps: [Card, Card, Card, Card];
  };
  banner: { titleLines: [string, string] };
  pricing: {
    titleLines: [string, string];
    intro: string;
    plans: [Plan, Plan, Plan];
    custom: { kicker: string; title: string; body: string; items: string[] };
    footnote: string;
  };
  faq: { label: string; title: string; items: { q: string; a: string }[] };
  footer: {
    product: string;
    resources: string;
    legal: string;
    language: string;
    support: string;
    terms: string;
    privacy: string;
    notAffiliated: string;
    credits: string;
    rights: string;
  };
  legal: {
    draft: string;
    updated: string;
    terms: { title: string; sections: LegalSection[] };
    privacy: { title: string; sections: LegalSection[] };
  };
};

export type { GlyphName };
