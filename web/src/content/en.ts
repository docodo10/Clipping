import { SITE_NAME as N } from "@/lib/site";
import type { Dict } from "./types";

export const en: Dict = {
  lang: "en",
  meta: {
    title: `${N}: run your Roblox game from Discord`,
    description: `${N} is a Discord bot for Roblox studios. Create codes, schedule live events, post live stats and handle reports with slash commands, without editing your game's code.`,
    ogTitle: "Run your Roblox game from your Discord server",
  },
  nav: {
    features: "Features",
    howItWorks: "How it works",
    pricing: "Pricing",
    faq: "FAQ",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    skip: "Skip to content",
    otherLanguage: "Français",
    home: `${N} home`,
    closeAnnouncement: "Close announcement",
  },
  cta: { primary: "Add to Discord", secondary: "See how it works", contact: "Contact us" },
  announce: "Codes, events, stats and bans, straight from Discord.",
  hero: {
    titleLines: ["Run your {roblox} game", "from your {discord} server"],
    sub: "Codes, live events, stats and moderation as slash commands. No changes to your game's code.",
    srDemo:
      "Demo: someone types /code create NOEL 500 gems 48h in a Discord channel. The bot confirms, the code NOEL turns active in the game panel, and its use counter starts climbing.",
    demo: {
      channel: "game-ops",
      demoTag: "Demo",
      earlierAuthor: "maya",
      earlierTime: "4 min ago",
      earlierText: "Update is out. Gems for everyone tonight?",
      you: "theo",
      justNow: "just now",
      bot: "Bot",
      botActive: (code) => `Code ${code} is active in game.`,
      botAnnounced: "Announced in #announcements.",
      composerPlaceholder: "Message #game-ops",
      panelTitle: "In game · Codes",
      noCode: "No active code",
      creating: "Creating",
      active: "Active",
      reward: "500 gems",
      expires: "48 h left",
      usesLabel: "Uses of NOEL",
      usesSince: "since it went live",
      allServers: "Live in every server",
    },
  },
  strip: {
    titleLines: ["One bot,", "four jobs"],
    tiles: [
      { id: "codes", label: "Codes" },
      { id: "events", label: "Events" },
      { id: "stats", label: "Stats" },
      { id: "moderation", label: "Reports" },
    ],
  },
  features: [
    {
      id: "codes",
      title: "Codes that go *live* at once",
      body: "Create a code from Discord and players can redeem it right away. The announcement posts itself, and you see how many times it was used.",
      command: "/code create NOEL 500 gems 48h",
      items: ["Active right away", "Automatic announcement", "Use counter", "Expiry"],
    },
    {
      id: "events",
      title: "Events that start *on schedule*",
      body: "Schedule an event in plain words. It switches on at that time in every server of your game, even if nobody from the team is online.",
      command: "/event double-xp saturday 3pm",
      items: ["Plain-language time", "Starts on time", "Every server"],
    },
    {
      id: "stats",
      title: "*Live stats* in a channel",
      body: "Pick a channel and the bot keeps it current: players online, records and game updates, without anyone posting by hand.",
      items: ["Players online", "Records", "Update posts"],
    },
    {
      id: "moderation",
      title: "Reports and *bans* from Discord",
      body: "A report filed in game opens a Discord thread with the details. Your moderators discuss it there, and a ban sent from Discord applies in the game.",
      items: ["Reports from the game", "One thread per report", "Ban from Discord"],
    },
  ],
  mocks: {
    example: "Example",
    justNow: "just now",
    bot: "Bot",
    codes: {
      channel: "announcements",
      text: "New code: NOEL. 500 gems for every player, valid for 48 hours.",
      hint: "Redeem it from the Codes menu in game.",
      uses: "128 uses",
      ends: "Ends in 47 h",
    },
    events: { title: "Servers at 3:00 PM", server: "Server", on: "Double XP on" },
    stats: {
      channel: "live-stats",
      edited: "updated just now",
      tiles: [
        ["Players online", "1,204"],
        ["Peak today", "2,310"],
        ["All-time record", "8,512"],
        ["Latest update", "v1.4"],
      ],
    },
    moderation: {
      thread: "Thread · RPT-214",
      botTime: "2:11 PM",
      newReport: "New report from the game",
      fields: [
        ["Reported", "Player_4821"],
        ["Reason", "Exploiting"],
        ["Server", "07"],
        ["Reporter", "Player_1290"],
      ],
      mod: "maya",
      modTime: "2:14 PM",
      modReply: "Checked the replay. Banning.",
      banned: "maya banned Player_4821 from Discord. The ban applies in game.",
    },
  },
  how: {
    title: "Set up in *four steps*",
    intro: "You do it once. After that, your team runs the game from Discord.",
    steps: [
      { label: "Step 1", title: "Add the bot", body: "Invite the bot to your Discord server with the Add to Discord button." },
      { label: "Step 2", title: "Connect your game", body: "Link your game through Roblox Open Cloud, the official Roblox API." },
      { label: "Step 3", title: "Add the module", body: "Place the module in your game in Roblox Studio, then publish." },
      { label: "Step 4", title: "Run a first command", body: "Type /code create in Discord and redeem the code in your game." },
    ],
  },
  pricing: {
    title: "Pick a *plan*",
    intro: "Start free with one game. Move up when your team needs codes, events and moderation.",
    plans: [
      {
        name: "Free",
        price: "$0",
        note: "For one game",
        items: ["1 game", "Live stats"],
        primaryLabel: "Add to Discord",
        primaryHref: "invite",
      },
      {
        name: "Pro",
        featured: true,
        price: "$29",
        per: "per month",
        note: "Billed monthly",
        items: ["Everything in Free", "Codes", "Live events", "Reports and moderation"],
        primaryLabel: "Add to Discord",
        primaryHref: "invite",
      },
      {
        name: "Studio",
        price: "$99",
        per: "per month",
        note: "Billed monthly",
        items: ["Everything in Pro", "Bot under your studio's name"],
        primaryLabel: "Add to Discord",
        primaryHref: "invite",
      },
      {
        name: "Custom",
        price: "On request",
        note: "Talk to us",
        items: ["Everything in Studio"],
        primaryLabel: "Contact us",
        primaryHref: "contact",
      },
    ],
    footnote: "Prices in US dollars, before tax.",
  },
  faq: {
    title: "Frequent *questions*",
    items: [
      {
        q: "Do I need to change my game's code?",
        a: `You add the ${N} module to your game once, in Roblox Studio. After that, codes, events and bans run from Discord, with no further code changes.`,
      },
      {
        q: `How does ${N} connect to my game?`,
        a: "Through Roblox Open Cloud, the official API Roblox provides for tools that work with your game from outside.",
      },
      {
        q: "What do I need to get started?",
        a: "A Discord server where you can add bots, and a Roblox game you can edit in Roblox Studio. You create the Open Cloud key yourself on Roblox, with only the permissions you choose.",
      },
      {
        q: "Can I remove it later?",
        a: "Yes. Remove the bot from your server, delete the key on Roblox and take the module out of your game.",
      },
      {
        q: "What does the Free plan include?",
        a: "One game and live stats, at no cost.",
      },
      {
        q: "Can the bot use my studio's name?",
        a: "Yes. On the Studio plan, the bot runs under your studio's name.",
      },
      {
        q: `Is ${N} made by Roblox or Discord?`,
        a: `No. ${N} is an independent product. It is not affiliated with Roblox Corporation or Discord Inc.`,
      },
    ],
  },
  closing: {
    title: "Ready to run your game from Discord?",
    body: "Add the bot, connect your game and run your first command. The Free plan covers one game.",
  },
  footer: {
    tagline: "A Discord bot that lets Roblox studios run their game from Discord.",
    product: "Product",
    legal: "Legal",
    language: "Language",
    terms: "Terms",
    privacy: "Privacy",
    notAffiliated: "Not affiliated with Roblox Corporation or Discord Inc.",
    rights: `© 2026 ${N}`,
  },
  legal: {
    draft: "Draft template. Have it reviewed by a lawyer before publishing.",
    updated: "Last updated: [date]",
    terms: {
      title: "Terms of Service",
      sections: [
        {
          heading: "1. Who we are",
          paragraphs: [
            `These terms govern your use of ${N}, a Discord bot and website operated by [company name], [address] ("we").`,
          ],
        },
        {
          heading: "2. The service",
          paragraphs: [
            `${N} connects a Discord server to a Roblox game through Roblox Open Cloud. It lets you create codes, schedule events, post statistics and handle reports and bans from Discord.`,
            `${N} is not affiliated with Roblox Corporation or Discord Inc. Your use of Roblox and Discord stays subject to their own terms.`,
          ],
        },
        {
          heading: "3. Your account and your game",
          paragraphs: [
            "You must have the rights needed to manage the Discord server and the Roblox experience you connect.",
            "You are responsible for the commands run from your server, including codes, rewards and bans.",
          ],
        },
        {
          heading: "4. Plans and payment",
          paragraphs: [
            "Paid plans are billed in advance for each billing period. [Refund and cancellation terms to define.]",
          ],
        },
        {
          heading: "5. Acceptable use",
          paragraphs: [
            "You may not use the service to break Roblox or Discord rules, to harass players or to collect data without permission.",
          ],
        },
        {
          heading: "6. Availability and liability",
          paragraphs: ["[Service level, limits of liability and warranties to define.]"],
        },
        {
          heading: "7. Changes and termination",
          paragraphs: ["[How we notify changes to these terms, and how either party can end the contract.]"],
        },
        { heading: "8. Governing law", paragraphs: ["[Applicable law and competent courts.]"] },
        { heading: "9. Contact", paragraphs: ["[Contact email address]"] },
      ],
    },
    privacy: {
      title: "Privacy Policy",
      sections: [
        {
          heading: "1. Controller",
          paragraphs: [`[Company name], [address], is responsible for the data processed by ${N}.`],
        },
        {
          heading: "2. Data we process",
          paragraphs: [
            "Discord data: server, channel and user identifiers needed to run commands.",
            "Roblox data: experience identifiers, player identifiers named in reports and bans, and the statistics you choose to post.",
            "Billing data for paid plans, handled by [payment provider].",
          ],
        },
        {
          heading: "3. Why we process it",
          paragraphs: ["To provide the service you ask for, to bill paid plans and to keep the service secure. [Legal bases to confirm.]"],
        },
        {
          heading: "4. Retention",
          paragraphs: ["[How long each category of data is kept.]"],
        },
        {
          heading: "5. Sharing",
          paragraphs: ["We share data with Discord and Roblox only as needed to run your commands, and with [hosting and payment providers]."],
        },
        {
          heading: "6. Your rights",
          paragraphs: ["You can ask to access, correct or delete your data at [contact email address]. [Rights under applicable law to list.]"],
        },
        {
          heading: "7. Website",
          paragraphs: ["This website sets no advertising or analytics cookies. [Update this if analytics are added.]"],
        },
      ],
    },
  },
};
