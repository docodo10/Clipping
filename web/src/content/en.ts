import { SITE_NAME as N } from "@/lib/site";
import type { Dict } from "./types";

export const en: Dict = {
  lang: "en",
  meta: {
    title: `${N}: promo codes, events and bans for your Roblox game, from Discord`,
    description: `${N} is a Discord bot for Roblox studios. Create codes, schedule live events, post live stats and handle reports and bans with slash commands, without editing your game's code each time.`,
    ogTitle: "Promo codes, events and bans for your Roblox game, from Discord",
  },
  nav: {
    features: "Features",
    commands: "Commands",
    setup: "Setup",
    pricing: "Pricing",
    faq: "FAQ",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    skip: "Skip to content",
    otherLanguage: "Français",
    home: `${N} home`,
  },
  cta: {
    primary: "Add to Discord",
    short: "Add",
    more: "More ways to start",
    inviteHint: "Invite the bot to your server",
    contact: "Contact us",
    contactHint: "Questions, plans, help with setup",
    learnMore: "See the setup",
  },
  hero: {
    badge: "No game update to publish",
    titleLines: ["Promo codes, events and bans", "for your Roblox game, from Discord."],
    srDemo:
      "Demo: in a Discord channel, theo runs /code create for the code XMAS, 500 gems for 48 hours. The bot answers with a card saying XMAS is live. In the game, the code turns active in every server and its use counter climbs.",
    demo: {
      server: "Your studio",
      categories: ["INFORMATION", "COMMUNITY", "STAFF"],
      channels: { info: ["rules", "announcements", "live-stats"], community: ["general", "suggestions"], staff: ["staff-chat", "game-ops", "reports"] },
      active: "game-ops",
      topic: "Run commands here",
      earlierAuthor: "maya",
      earlierTime: "4 min ago",
      earlierText: "Update is out. Gems for everyone tonight?",
      you: "theo",
      used: "used",
      justNow: "just now",
      botName: N,
      appTag: "APP",
      command: "/code create code:XMAS reward:500 gems duration:48h",
      cardTitle: ["", "is live"],
      fields: { reward: ["Reward", "500 gems"], ends: ["Ends", "in 2 days"], uses: "Uses", posted: ["Posted in", "#announcements"] },
      buttons: ["Refresh", "Copy code", "End code"],
      composer: "Message #game-ops",
      game: {
        title: "In game · Codes",
        code: "XMAS",
        waiting: "Waiting",
        live: "Live",
        reward: "500 gems",
        uses: "Uses",
        servers: "Every server",
        toast: "Code XMAS redeemed: 500 gems",
      },
    },
  },
  intro: {
    label: `Why ${N}`,
    paragraphs: [
      {
        lead: "Live ops shouldn't need a game update.",
        body: "A promo code, a weekend event, a ban: small jobs that still mean opening Studio, editing a script and publishing again.",
      },
      {
        lead: `${N} turns them into slash commands.`,
        body: "Add one module to your game, once. From then on, your team creates codes, schedules events, follows player counts and handles reports from your Discord server.",
      },
    ],
  },
  jobs: {
    label: "Every live-ops job",
    titleLines: ["Codes, events, stats and bans,", "one command each."],
    iconsLabel: "Icons for the jobs the bot handles: codes, events, stats, reports, bans and more",
    body: "No integration to build and no dashboard to learn. The bot reaches your game through Roblox Open Cloud, the official API, and posts everything in the channels your team already reads.",
    cards: [
      { title: "Promo codes", body: "A code works in every server the moment you create it. The announcement posts itself and the use counter keeps itself current." },
      { title: "Live events", body: "Write the time in plain words. Each server turns the event on and off by itself, even if the bot is offline at that moment." },
      { title: "Live stats", body: "A panel that updates every minute: players online, today's peak and the record since the bot started following your game." },
    ],
    ill: {
      code: "XMAS",
      reward: "500 gems",
      uses: "Uses",
      ends: "Ends in 2 days",
      events: [
        { name: "Double XP", state: "Sat 3:00 PM", live: "Live" },
        { name: "Weekend sale", state: "Sun 6:00 PM", live: "Live" },
        { name: "Boss rush", state: "Mon 8:00 PM", live: "Live" },
      ],
      statsLabel: "Players online",
      statsNote: "Example",
    },
  },
  commands: {
    title: ["Every command, ", "one line", "."],
    body: "Type them in any channel your staff can see. Commands are limited to members with Manage Server, kicks to Kick Members and bans to Ban Members.",
    tabsLabel: "Commands by feature",
    tabs: [
      {
        id: "codes",
        label: "Codes",
        rows: [
          { name: "/code create", example: "code:XMAS reward:500 gems duration:48h", result: "Instant" },
          { name: "/code list", example: "Active codes, then ended ones with their uses", result: "Live" },
          { name: "/code end", example: "code:XMAS · refused in game right away", result: "Instant" },
        ],
      },
      {
        id: "events",
        label: "Events",
        rows: [
          { name: "/event create", example: "name:Double XP when:saturday 3pm duration:2h", result: "On time" },
          { name: "Start now", example: "Button on the event card, or End now", result: "1 click" },
          { name: "/announce", example: "message:Double XP starts now!", result: "Instant" },
        ],
      },
      {
        id: "players",
        label: "Players",
        rows: [
          { name: "/stats panel", example: "Players online, peak today, record, last 24 h", result: "1 min" },
          { name: "/player", example: "name:Speedy_8 · account, reports, ban", result: "Lookup" },
          { name: "/kick", example: "player:Speedy_8 reason:AFK farming", result: "Instant" },
          { name: "/ban", example: "player:Speedy_8 duration:7d reason:Exploiting", result: "Global" },
        ],
      },
      {
        id: "servers",
        label: "Servers",
        rows: [
          { name: "/servers", example: "Every live server, its players and its version", result: "Live" },
          { name: "/restart", example: "servers:Outdated · players move to fresh servers", result: "10 s" },
          { name: "/config set", example: "key:xp_multiplier value:2", result: "Instant" },
          { name: "/errors", example: "Script errors from live servers, grouped", result: "Live" },
        ],
      },
      {
        id: "setup",
        label: "Setup",
        rows: [
          { name: "/template", example: "4 categories, 11 channels and a Staff role", result: "Once" },
          { name: "/setup", example: "Connect your game, pick the channels", result: "Once" },
          { name: "/studio", example: "Pair Roblox Studio with a one-time code", result: "Once" },
          { name: "/status", example: "Checks the key, the module and the channels", result: "Any time" },
        ],
      },
    ],
  },
  reports: {
    title: ["", "Reports", " land where your moderators already are."],
    body: "A player types /report in the game chat. Roblox filters the text, the bot opens a thread in your reports channel, and your moderators act from the buttons on the card.",
    inGame: "In game · chat",
    chat: [
      ["Kira_77", "anyone else seeing someone fly?"],
      ["Kira_77", "/report Speedy_8 flying across the map"],
    ],
    thread: "reports",
    threadTitle: "#214 · Speedy_8",
    threadFields: [
      ["Reason", "flying across the map"],
      ["By", "Kira_77"],
    ],
    buttons: ["Ban", "Dismiss", "Join server"],
  },
  moderation: {
    label: "Moderation",
    title: ["Bans that reach ", "every server", "."],
    body: "Ban from Discord and it applies to the whole experience through Roblox's official ban API. The player sees the reason you wrote, and every ban is logged with an Unban button.",
    cards: [
      { title: "Reports with context", body: "Each report opens a thread. Reports about the same player within 30 minutes go into the same thread." },
      { title: "Ban from the report", body: "Use the Ban button on a report, or type /ban with a duration like 1d, 7d or perm." },
      { title: "Unban in one click", body: "The log keeps who banned whom, why and until when. Unban from the log or with /unban." },
    ],
    ill: {
      reported: "Speedy_8",
      reason: "flying across the map",
      banTitle: "Ban Speedy_8",
      duration: "Duration",
      durationValue: "7d",
      shown: "Shown to the player",
      shownValue: "Exploiting. Back in 7 days.",
      banned: "Speedy_8 banned",
      unban: "Unban",
      logTitle: "Ban log",
    },
    module: {
      title: "Game module",
      muted: "One script. Paste it, or let the Studio plugin install it.",
      items: [
        { title: "Keeps working when the bot is offline", body: "Events are saved in your game's data stores. Each server starts and ends them on time by itself." },
        { title: "Your keys stay private", body: "Your Open Cloud key is stored encrypted. Studio pairs with a one-time code, and only a hash of its token is kept." },
        { title: "Every action is logged", body: "/audit shows who created a code, banned a player, restarted servers or changed a setting." },
      ],
      file: "LiveOps.server.luau",
    },
  },
  dev: {
    label: "For developers",
    title: ["Built for the ", "people who build", " the game."],
    body: "Tune values without publishing, see script errors as they happen, and keep Roblox Studio connected to your Discord server.",
    cards: [
      { title: "Live config", body: "Change a number, a switch or a text from Discord. Your game reads it as an attribute, live in every server within seconds." },
      { title: "Game errors", body: "Script errors from your live servers arrive in your dev channel, grouped and counted, with the script and the stack trace." },
      { title: "Studio plugin", body: "Pair Studio with a one-time code. Install the module in one click, see your live codes and servers, post update notes." },
    ],
    ill: {
      configTitle: "Live config",
      config: [
        ["xp_multiplier", "2"],
        ["pvp", "false"],
        ["motd", "\"Hello builders\""],
      ],
      errorTitle: "New game error",
      errorText: "attempt to index nil with 'Gems'",
      errorMeta: "ServerScriptService.Shop · v215 · 6×",
      studioTitle: "Brickops",
      studioPaired: "Paired with Tower Tycoon",
      studioInstall: "Install or update the game module",
      studioNotes: "Post to Discord",
    },
  },
  setup: {
    label: "Setup",
    title: ["", "Set up", " once. Then just type."],
    body: "Four steps, done once by whoever manages the server and the game.",
    steps: [
      { title: "Add the bot", body: "Invite it with Add to Discord. It greets you with a Start setup button." },
      { title: "Build the server", body: "One click builds the channels, the Staff role and the permissions, and wires the bot to them." },
      { title: "Connect your game", body: "Paste your game's link and an Open Cloud key. A button opens the page that creates the key." },
      { title: "Add the module", body: "Paste one script in ServerScriptService, or let the Studio plugin install it. Then publish." },
    ],
  },
  banner: { titleLines: ["Your game, run from Discord.", "Start with one command."] },
  pricing: {
    titleLines: ["Start free.", "Upgrade when your team grows."],
    intro: "Start free with one game. Move up when your team needs codes, events and moderation.",
    plans: [
      { name: "Free", tagline: "For one game", price: "$0", per: "/forever", items: ["1 game", "Live stats"] },
      {
        name: "Pro",
        tagline: "For a live game",
        price: "$29",
        per: "/month",
        featured: true,
        items: ["Everything in Free", "Codes", "Live events", "Reports and moderation"],
      },
      { name: "Studio", tagline: "For a studio", price: "$99", per: "/month", items: ["Everything in Pro", "Bot under your studio's name"] },
    ],
    custom: {
      kicker: "Custom",
      title: "Several games or a bigger team?",
      body: "Tell us what you run and we'll set up a plan that fits.",
      items: ["Everything in Studio", "Price on request"],
    },
    footnote: "Prices in US dollars, before tax. Paid plans are billed monthly.",
  },
  faq: {
    label: "FAQ",
    title: "Frequent questions",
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
        q: "Does it work with Roblox Studio?",
        a: "Yes. A Studio plugin pairs with your Discord server through a one-time code. It installs the game module for you, shows your codes, events, config and servers, and posts update notes to Discord.",
      },
      {
        q: "How are my keys protected?",
        a: "Your Open Cloud key is stored encrypted and tested before it is saved. The Studio token is shown once and only its hash is kept. Both can be replaced or revoked from Discord, and /audit lists every sensitive action.",
      },
      { q: "What does the Free plan include?", a: "One game and live stats, at no cost." },
      { q: "Can the bot use my studio's name?", a: "Yes. On the Studio plan, the bot runs under your studio's name." },
      {
        q: `Is ${N} made by Roblox or Discord?`,
        a: `No. ${N} is an independent product. It is not affiliated with Roblox Corporation or Discord Inc.`,
      },
    ],
  },
  footer: {
    product: "Product",
    resources: "Help",
    legal: "Legal",
    language: "Language",
    support: "Contact us",
    terms: "Terms of Service",
    privacy: "Privacy Policy",
    notAffiliated: "Not affiliated with Roblox Corporation or Discord Inc.",
    credits: "Icons by Streamline, CC BY 4.0",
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
          paragraphs: [`These terms govern your use of ${N}, a Discord bot and website operated by [company name], [address] ("we").`],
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
          paragraphs: ["Paid plans are billed in advance for each billing period. [Refund and cancellation terms to define.]"],
        },
        {
          heading: "5. Acceptable use",
          paragraphs: ["You may not use the service to break Roblox or Discord rules, to harass players or to collect data without permission."],
        },
        { heading: "6. Availability and liability", paragraphs: ["[Service level, limits of liability and warranties to define.]"] },
        { heading: "7. Changes and termination", paragraphs: ["[How we notify changes to these terms, and how either party can end the contract.]"] },
        { heading: "8. Governing law", paragraphs: ["[Applicable law and competent courts.]"] },
        { heading: "9. Contact", paragraphs: ["[Contact email address]"] },
      ],
    },
    privacy: {
      title: "Privacy Policy",
      sections: [
        { heading: "1. Controller", paragraphs: [`[Company name], [address], is responsible for the data processed by ${N}.`] },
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
        { heading: "4. Retention", paragraphs: ["[How long each category of data is kept.]"] },
        {
          heading: "5. Sharing",
          paragraphs: ["We share data with Discord and Roblox only as needed to run your commands, and with [hosting and payment providers]."],
        },
        {
          heading: "6. Your rights",
          paragraphs: ["You can ask to access, correct or delete your data at [contact email address]. [Rights under applicable law to list.]"],
        },
        { heading: "7. Website", paragraphs: ["This website sets no advertising or analytics cookies. [Update this if analytics are added.]"] },
      ],
    },
  },
};
