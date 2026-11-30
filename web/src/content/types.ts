export type Lang = "en" | "fr";

export type FeatureItem = { title: string; body: string };

export type Feature = {
  id: "codes" | "events" | "stats" | "moderation";
  titleLines: [string, string];
  body: string;
  /** Exemple de commande tiré du brief ; absent quand le brief n'en donne pas. */
  command?: string;
  items: FeatureItem[];
};

export type Plan = {
  name: string;
  price: string;
  per?: string;
  note: string;
  items: string[];
  primaryLabel: string;
  primaryHref: "invite" | "contact";
  primaryStyle: "light" | "dark";
  secondaryLabel?: string;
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
    otherLanguageShort: string;
    home: string;
  };
  cta: { primary: string; secondary: string; contact: string };
  hero: {
    /** {roblox} et {discord} sont remplacés par les logos. */
    titleLines: [string, string];
    sub: string;
    srDemo: string;
    demo: {
      studio: string;
      channelsLabel: string;
      channels: [string, string, string, string];
      appsLabel: string;
      topic: string;
      demoTag: string;
      earlierAuthor: string;
      earlierTime: string;
      earlierText: string;
      replyAuthor: string;
      replyTime: string;
      replyText: string;
      you: string;
      justNow: string;
      bot: string;
      botActive: (code: string) => string;
      botReward: string;
      botAnnounced: string;
      composerPlaceholder: string;
      panelTitle: string;
      sectionCodes: string;
      creating: string;
      active: string;
      expired: string;
      reward: string;
      expires: string;
      oldCode: string;
      oldReward: string;
      oldEnded: string;
      usesLabel: string;
      usesSince: string;
      allServers: string;
    };
  };
  statement: { lead: string; rest: string };
  pillars: { title: string; body: string }[];
  featuresLabel: string;
  features: Feature[];
  mocks: {
    example: string;
    codes: {
      announceChannel: string;
      announceText: string;
      announceHint: string;
      composer: string;
      columns: [string, string, string];
      uses: string;
      endsIn: string;
      ended: string;
      startsIn: string;
    };
    events: {
      title: string;
      days: string[];
      eventName: string;
      eventWhen: string;
      pastEvent: string;
      nextEvent: string;
      serversTitle: string;
      server: string;
      on: string;
    };
    stats: {
      channel: string;
      edited: string;
      online: string;
      peak: string;
      record: string;
      update: string;
      updateValue: string;
      chartTitle: string;
      hours: string[];
    };
    moderation: {
      reportsTitle: string;
      open: string;
      review: string;
      closed: string;
      reasons: string[];
      server: string;
      threadTitle: string;
      newReport: string;
      reportedPlayer: string;
      reason: string;
      reporter: string;
      serverLabel: string;
      modReply: string;
      banned: string;
    };
  };
  how: { title: string; steps: { label: string; title: string; body: string }[] };
  pricing: { title: string; plans: Plan[]; footnote: string };
  faq: { title: string; items: { q: string; a: string }[] };
  closing: { titleLines: [string, string] };
  footer: {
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
