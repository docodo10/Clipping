# Competitive landscape: Discord bot to run a Roblox game (promo codes, live events, stats, reports, bans), as of late Nov 2026

Research date: 2026-11-30. All "accessed" figures are from that date unless stated otherwise. "Search snippet" means the figure came from a search-engine summary of the page, not from a full fetch of the page, and is less reliable.

Product features used for coverage checks below:
- **F1** Promo codes from Discord, live in-game immediately, with automatic announcement and use counter
- **F2** Scheduled live events that switch on at a set time in every server
- **F3** Live stats posted in a channel (players online, records, updates)
- **F4** In-game player reports delivered as Discord threads
- **F5** Ban players from Discord
- **F6** White-label: bot under the studio's own name (Studio tier, $99/mo)

## 1. What exactly is "ForgeGUI"?

### Takeaway
ForgeGUI (official domain forgegui.com) is an AI asset-generation platform for game developers, mainly Roblox. It makes GUIs, icons, thumbnails, 3D models and simple Luau snippets, and has a Studio plugin/MCP bridge. It is not a Discord bot and has no live-ops, moderation or game-management features, so it covers none of F1–F5. The most plausible overlap behind the peer's "copies ForgeGUI" remark is the business model and plan naming (Free / Pro / Studio, with a Studio tier near $99). That is an inference, not a verified fact.

### Cited Findings
- **What it is:** forgegui.com describes ForgeGUI as "an AI-powered tool that helps game developers generate high-quality game assets like thumbnails, icons, GUI sets, GFX, and more. It's built for Roblox developers, UEFN creators…". It exports PNG/ZIP/GLB and can "bring them into Roblox Studio through ForgeMCP". — [ForgeGUI homepage](https://forgegui.com/) (accessed 2026-11-30)
- **Traction claim:** the homepage says "Join 1M+ game developers" (self-reported, unverified). The fetched summary also says it is backed by Z Fellows and Collective. — [ForgeGUI homepage](https://forgegui.com/)
- **No game-ops features:** the homepage does not mention a Discord bot (it links only to a community Discord server), promo codes, events, bans or stats. — [ForgeGUI homepage](https://forgegui.com/)
- **Credit model:** a free tier comes with starter credits, and premium plans add credits, faster generation and advanced features. Free-credit generations may be published to a public Asset Catalog unless the user opts out. — [ForgeGUI homepage](https://forgegui.com/)
- **Official plan prices not readable:** the official Plans page renders only with JavaScript and returned no prices to a fetch. — [ForgeGUI Plans](https://forgegui.com/plans)
- **Third-party pricing (Nilo, a ForgeGUI competitor; published 2026-11-03, updated 2026-11-18).** It reports two conflicting structures, and it flags its own bias:
  - **Structure A (Aug–Sep 2026):** Free; Starter $14.90/mo ($9.90 annual); Pro $39.90/mo ($19.90 annual); Studio $99.90/mo ($49.90 annual). Credits are 1,000, 4,000 and 10,000 per month.
  - **Structure B (Oct 2026, via Toolfolio):** Free (10,000 credits, no commercial rights); Creator $22/mo; Pro $50/mo, with a $15 first-month promo noted 2026-10-26; Studio $200/mo.
  - Source: [Nilo – ForgeGUI pricing](https://www.nilo.io/articles/forgegui-pricing-plans-credits)
- **Features per Nilo:** GUI PNG slices with no Luau, 3D GLB models that often exceed Roblox's 20k-triangle cap, avatar concept images, a thumbnail/icon studio, "Forge Code" Luau snippets, Studio integration via an MCP server plus plugin, "Rosetta Stone" bulk translation, and a stock music/SFX catalog. Nilo gives no ForgeGUI user counts. — [Nilo – ForgeGUI review](https://nilo.io/articles/forgegui-features) (published 2026-07-23, updated Nov 2026)
- **DevForum promotion (2026-07-13, by "IamRoBuilder"):** the post presents ForgeGUI as a Studio plugin that turns plain English into Luau scripts. It claims "195K+ devs" in the body and "180K+ game developers" in the banner, which contradicts the homepage's "1M+". Its nine replies were mostly negative: they called it spammy, AI-generated promotion, one called it a "scam", and one said "barely anyone uses this". — [DevForum – ForgeGUI AI Roblox Scripting Tool](https://devforum.roblox.com/t/forgegui-ai-roblox-scripting-tool-feature/4734535)
- **Look-alike domains:** forgegui.net, forgegui.xyz and forgegui.dev also show up in search. forgegui.xyz/roblox says it runs in the browser and calls itself "an independent creation platform", which contradicts the plugin-based sources. — [forgegui.xyz/roblox](https://forgegui.xyz/roblox); [forgegui.net plugin page](https://forgegui.net/forgegui-roblox-plugin); [forgegui.dev/tools](https://forgegui.dev/tools)
- **Similarly named things that are not Discord/live-ops tools:**
  - "The Forge" is a popular Roblox game whose redeem codes are tracked by gaming sites through Nov 2026. — [iGeeksBlog – The Forge codes (Nov 2026)](https://www.igeeksblog.com/roblox-the-forge-codes/); [PocketGamer – The Forge codes](https://www.pocketgamer.com/roblox/the-forge-codes)
  - "Forge VTT" is a tabletop virtual tabletop. — [forge-vtt.com/plans](https://forge-vtt.com/plans)
  - A search for a Roblox game-management Discord bot named "Forge" found none. The closest match was "BloxControl" (see section 3). — search on 2026-11-30, [BloxControl docs URL](https://8bitoe.github.io/bloxcontrol/docs)

### Inferences
- ForgeGUI and the product do not compete on function. ForgeGUI makes assets at build time; the product runs a live game. A peer may have conflated "AI/SaaS tool for Roblox devs with a Studio plugin and credit tiers" with "game tooling" in general.
- ForgeGUI's ladder (Free / Starter / Pro / **Studio at $99.90** in Structure A) is very close to the planned Free / Pro $29 / **Studio $99**. If the peer meant "copies", the pricing page is the likely trigger. The founder may want different tier names or anchors to avoid the impression.
- Several ForgeGUI-named domains plus negative DevForum reception suggest aggressive SEO/affiliate marketing. That reputation risk is worth not being associated with.
- A less likely reading: the peer meant "The Forge" (a Roblox game with promo codes) as an example of a game that uses codes, not a competitor.

### Gaps
- The official ForgeGUI plan prices could not be read; the plans page is JS-only. All prices above come from a competitor's article citing other third parties.
- No verified ForgeGUI user or revenue figures. The 1M+, 195K+ and 180K+ claims are self-reported and inconsistent.
- No company or founder identity for ForgeGUI was found.
- "Metaforge" (named in the brief) was not researched in depth. No Roblox live-ops product by that name surfaced in searches.

## 2. Bloxlink, RoVer, RoWifi (verification and role-sync bots)

### Takeaway
Bloxlink, RoVer and RoWifi are Discord verification and role-sync bots: they link Discord and Roblox accounts and map group ranks to roles. They do not push codes, events, bans or announcements into a live game, so they cover none of F1–F5. They are huge and free or cheap: Bloxlink is in about 1.6M servers, RoVer claims about 500k and is "completely free", and RoWifi claims 100k+. That sets a near-zero price expectation for anything that looks like "a Roblox Discord bot". The only real overlap is identity linking, which the product may need for Discord-gated rewards, and it can integrate with these bots rather than compete.

### Cited Findings

**Bloxlink**
- **Server counts disagree:**
  - BotBoard lists 1,650,000 Discord servers (#34 of 17,695 bots), +0.6% in the last 30 days, listed about 8 months ago (accessed 2026-11-30). — [BotBoard – Bloxlink](https://www.botboard.gg/bots/bloxlink)
  - A PeakBot article reports about 1.62M servers from the Discord App Directory "as of October 2026" (search snippet). — [PeakBot – Is RoVer safe](https://peakbot.pro/blog/is-rover-safe-roblox-verification-bots)
  - Bloxlink's own site self-reports "1M+ Discord servers" and "88M+ players" (search snippet; direct fetch blocked with HTTP 403). — [blox.link](https://blox.link/)
  - Inflated or contradictory claims: "over 4 million servers" (PeakBot, published 2026-04-16) and "over 9 million" (2025 blog). — [PeakBot – 7 best bots 2026](https://peakbot.pro/blog/best-discord-bots-for-roblox-servers-2026); [discord-media.com](https://discord-media.com/en/news/bloxlink.html)
- **Features:** verification by game or code, auto-verification, multiple linked Roblox accounts, group rank to role binding, asset/gamepass binds, nickname sync, account-age gate, custom join DMs, Roblox utility commands. — [BotBoard – Bloxlink](https://www.botboard.gg/bots/bloxlink)
- **Pricing (older official FAQ, undated GitHub wiki):** Basic Premium $5.99/mo; Bloxlink Pro $9.99/mo, which adds a separate, more stable "Bloxlink Pro" bot. A subscription must be owned by the server owner. — [Bloxlink wiki FAQ (GitHub)](https://github.com/bloxlink/wiki/blob/master/bloxlink/faq.md)
- **Pricing (conflicting 2026 figure):** a third-party PeakBot blog says Premium is "~$3.33/month as of 2026", adding unlimited binds, priority verification and custom branding. This is unverified and possibly an annual-equivalent rate. — [PeakBot – 7 best bots 2026](https://peakbot.pro/blog/best-discord-bots-for-roblox-servers-2026)
- **Game-adjacent feature:** Bloxlink announced Roblox OAuth2 verification and "API Premium" in 2023. A search snippet says API Premium cost $2.99/mo and is free for Premium/Pro servers. The API lets developers look up Discord↔Roblox links. — [Bloxlink on X (2023)](https://x.com/bloxlink/status/1675950166828806175)
- **Use for Discord-gated rewards:** in an Oct 2025 DevForum thread about giving in-game rewards via Discord, a developer named Bloxlink as the bridge they believed Roblox tolerates. — [DevForum – Giving ingame rewards through discord](https://devforum.roblox.com/t/giving-ingame-rewards-through-discord/4026625)
- **No live-game features found:** no feature list reviewed mentions bans pushed into games, in-game announcements, promo codes or events. — [BotBoard – Bloxlink](https://www.botboard.gg/bots/bloxlink); [Bloxlink wiki FAQ](https://github.com/bloxlink/wiki/blob/master/bloxlink/faq.md)

**RoVer**
- **Official site (accessed 2026-11-30):** "Join half a million Discord servers already using RoVer"; "Reliable, since 2016"; unlimited role bindings (group rank, GamePass, badges, "having played a game"), nickname sync, group gating; "Completely free. No catch." with no paywalls or upsells. No moderation, bans or game integration. — [rover.link](https://rover.link/)
- **Conflicting older price:** a third-party mirror page lists "RoVer Plus – $6/month". This conflicts with the official "completely free" and is probably outdated. — [MetroVerification v2 page](https://lxbical.github.io/MetroVerification-v2/)

**RoWifi**
- **Official site (accessed 2026-11-30):** claims "100k+" servers, "4M+" members and "50+" commands. Features are a bind system, Denylists, Backups, Events, Ranking System and XP System. "Premium" links to an external store with no prices shown. — [rowifi.xyz](https://rowifi.xyz/)

### Inferences
- These bots are complements, not competitors. RoWifi's "Events" and "XP System" appear to be community/group activity features (Discord-side), not in-game live events; this is inferred from the context of a rank/XP bot.
- Because Bloxlink and RoVer anchor "Roblox Discord bot" pricing at $0–$10/month, the product should avoid being framed as "another Roblox Discord bot". It should be framed as a game live-ops tool, compared with dashboards like Zyntex ($19–$59/mo) rather than with verification bots.
- Integrating Bloxlink/RoVer account links, for example "reward verified Discord members", could be a feature rather than a conflict.

### Gaps
- Current official Bloxlink pricing could not be verified: blox.link returned HTTP 403 to automated fetches. The $5.99/$9.99 prices come from an undated wiki and may be stale.
- No official RoWifi premium prices were found.
- No Top.gg or Discord App Directory pages could be fetched (HTTP 403), so ratings and vote counts are missing.

## 3. Discord bots and SaaS that already connect to live Roblox games (direct and near-direct competitors)

### Takeaway
F5 (ban from Discord) is heavily commoditized: there are many free bots (Technified, RoMod, Ro-Tracker, coreBlox), and Roblox's own Open Cloud Ban API makes it easy. Live-server views and announcements (part of F3) are also common. F4 (player reports to Discord) is partly covered by Technified (experimental, Nov 2026), blox.report and Melonly for ER:LC. F1 (promo codes from Discord) and F2 (scheduled events from Discord) are the least covered:
- The only product found that explicitly offered promo codes plus live events via a Discord bot is **BloxControl**, whose docs returned 404 on 2026-11-30.
- **Zyntex** (paid $19/$59 per month, Discord bot, remote events) is the closest funded-looking SaaS; it listed "jobs/scheduling" and white-labeling only as roadmap items in Aug 2025.

The space is littered with dead or closed tools (Bloxadmin, BloxBan, RoManager game integration, SimpleAdmin Pro), which shows both demand and the difficulty of sustaining paid products here.

### Cited Findings

**Closest to the full product (F1/F2)**
- **BloxControl:** its docs described "a dynamic game management tool for Roblox experiences" offering **promo codes** (redeemable codes with custom data), **remote config** and **live events**, managed through **a public Discord bot**, with support via a Discord community (search snippet). On 2026-11-30 the docs URL returned HTTP 404 to both WebFetch and curl. No DevForum post, pricing or traction was found. — [BloxControl docs](https://8bitoe.github.io/bloxcontrol/docs)
- **Zyntex** (DevForum launch post **2025-08-01**):
  - **Product:** a real-time Roblox dashboard for moderation, logs and metrics, with admin commands and a cross-game "Global Reputation".
  - **Features:** live servers and players; telemetry with Grafana-style dashboards; commerce insights; two-way "events" between web and Roblox; web-to-server function calls; A/B testing; and a **hosted Discord bot that can moderate players, invoke events and view logs**.
  - **Setup:** an open-source SDK module plus a game token.
  - **Roadmap (Aug 2025):** jobs/scheduling, white-labeling, Ban API and DataStore viewer, community management.
  - **Pricing:** Free (demo-level), **Standard $19/mo**, **Business $59/mo**, Enterprise custom.
  - **Customers named:** Stateview Correctional Facility, Metatable, SCP Architect. Critics called the free plan too restrictive and $19 high for small games.
  - Sources: [DevForum – Zyntex](https://devforum.roblox.com/t/zyntex-the-real-time-roblox-dashboard-for-moderation-logs-and-metrics/3854072). Zyntex later added free unlimited A/B "Experiments" on all plans. — [DevForum – Zyntex Experiments](https://devforum.roblox.com/t/zyntex-experiments-create-free-ab-tests-in-real-time/3913765)
- **Technified** (DevForum post 2026-05-16, updated 2026-10-20):
  - **Pricing:** free, closed-source, with per-server usage limits.
  - **Moderation:** bans, mutes, kicks and warns apply on Discord and in-game with one shared history, checked on every join.
  - **Announcements and shutdowns** to one game or all games, and a **live server list** with kick, ban and message actions.
  - **Player reports:** experimental in v10.1 (Nov 2026), received on Discord.
  - **Other:** tickets, applications, appeals, staff management, a group manager, audit log and backups.
  - **Install:** a one-line command-bar loader that requires HTTP requests. **No promo codes, scheduled events or live config.**
  - **Traction:** about 60 Discord servers (June 2026, author), with Discord's verified-bot badge.
  - Source: [DevForum – Technified](https://devforum.roblox.com/t/technified-a-free-all-in-one-system-for-roblox-discord-communities/4639430)

**Moderation-first bots (F5, sometimes F3)**
- **RoMod:** a Discord bot that brings "moderation and game management tools" and handles kicks and bans through Open Cloud. The developer calls it free. One directory lists 107 servers (search snippet, undated). — [discordbotlist – Ro Mod](https://discordbotlist.com/bots/ro-mod); [DevForum – RoModeration V2](https://devforum.roblox.com/t/romoderation-v2-discord-roblox-moderation-bot/3553150)
  - RoModeration V2 adds mute/unmute/kick and "Built-in API Keys (no more Roblox API key required)" (search snippet). — [DevForum – RoModeration V2](https://devforum.roblox.com/t/romoderation-v2-discord-roblox-moderation-bot/3553150)
- **Ro-Tracker** (DevForum 2024-05-13): links to a game via Open Cloud "with just one command". It offers ban/unban, moderation history, and playtime and per-country stats. No price is stated; an API was promised on 2024-05-20. — [DevForum – Ro-Tracker](https://devforum.roblox.com/t/ro-tracker-an-advanced-bot-for-handling-ingame-moderation-and-viewing-player-gameplay-stats/2968312)
- **coreBlox:** a "Discord to Roblox Bot (Ban API Support)"; the thread title also advertises it as free. The page is marked outdated (search snippet). — [DevForum – coreBlox](https://devforum.roblox.com/t/coreblox-a-discord-to-roblox-bot-ban-api-support/2206142)
- **blox.report:**
  - **Product:** a moderation platform with unlimited reports, appeals and users on Free, plus "Ban with Roblox's API" and an "Invite Bot" option.
  - **Free vs Premium:** Free has a 50MB upload limit and a watermark. **Premium $7.99/mo** (annual saves 17%) removes the watermark and adds custom branding; video-evidence archiving and a custom report domain are "coming soon".
  - **Trial:** 30 days of Premium free for large games.
  - **Traction:** none stated.
  - This is the closest found to F4 combined with F5. — [blox.report pricing](https://blox.report/pricing) (accessed 2026-11-30)
- **SimpleAdmin Pro** (2020): Discord commands to ban, kick and warn in-game players, shut down the game and **broadcast in-game messages**. Priced at $5/mo or $50/yr. Reception was mixed on price. Activity after 2020 is unknown. — [DevForum – SimpleAdmin Pro](https://devforum.roblox.com/t/simpleadmin-pro-the-easiest-way-to-manage-your-game-externally-via-discord-or-api)

**Dead or closed (proof of demand plus churn)**
- **Bloxadmin** (2023-07-26):
  - **Features:** real-time chat logs, online players, kick/ban/mute, a server list with charts, and **remote config (key-value store)**.
  - **Architecture:** a module sends HTTP to the service about every 15s, and commands return via one MessagingService topic.
  - **Pricing:** PRO $10/mo; free up to 25 CCU; whitelabel by request.
  - **Status:** now marked "discontinued" and recommends Zyntex.
  - Source: [DevForum – Bloxadmin](https://devforum.roblox.com/t/bloxadmin-manage-and-moderate-your-game-with-ease/2487335)
- **BloxBan** (2022-03-15): a web ban panel with Discord login. Its stats showed 827 games, 15,732 bans and about 12.2B visits across those games. Free up to a request cap, then a few Robux per month. The title now reads "[ SERVICE CLOSED ]". — [DevForum – BloxBan](https://devforum.roblox.com/t/web-panel-800-games-bloxban-better-way-to-create-track-more-your-bans/1711377)
- **RoManager** (2021): a free group-management bot (ranks, shouts, group-ban, audit logs). In April 2021 the author said "Game integration is currently not functional as it's being revamped." — [DevForum – RoManager](https://devforum.roblox.com/t/romanager-%E2%80%94-a-free-feature-rich-discord-to-roblox-bot/1052184)

**Group and community management bots with light game hooks (mostly not F1–F5)**
- **Panora** (2024-12-10):
  - **Free:** ranking from Discord, group announcements, verification and analytics.
  - **Elite:** **$8 one-time lifetime**; adds a custom Discord bot (white-label), in-game rank commands, staff activity tracking and an API. An "experience dashboard" was "coming soon".
  - **Traction:** claims "thousands" of users with no counts.
  - Source: [DevForum – Panora](https://devforum.roblox.com/t/introducing-panora-discord-to-roblox-management/3300142)
- **RoPulse** (2026-03-24):
  - **Features:** verification, group rank sync, **live game stats commands** (players, visits, favorites), **game update tracking posted to a channel**, and a web dashboard.
  - **Pricing:** free core; optional premium via Stripe, price unlisted.
  - **Traction:** 75 servers and the verified badge as of the 2026-04-14 update.
  - Covers part of F3. Source: [DevForum – RoPulse](https://devforum.roblox.com/t/free-ropulse-%E2%80%93-advanced-roblox-%E2%86%94-discord-management-bot-verification-ranks-stats-more/4533734)
- **BloxCord:** sells personal cosmetic and priority plans: Plus $6.49 one-time, Premium $19.99/mo. No game-integration features are listed on its pricing page. — [BloxCord pricing](https://docs.bloxcord.net/pricing/personal-plans)
- **Other names seen in search, not researched in depth:** RoControl (free group management, DevForum 4817212), Sentinel, Prova, Bloxora, GameSync, RBXBolt, RBLXManager (self-hosted Node.js with global and per-server announcements), and RBX ToolBot on Top.gg. — [RoControl](https://devforum.roblox.com/t/rocontrol-free-discord-bot-for-roblox-group-management/4817212); [Sentinel](https://devforum.roblox.com/t/sentinel-the-ultimate-community-moderation-solution/3464740); [Prova](https://devforum.roblox.com/t/prova-the-best-group-moderation-management-platform/4301066); [Bloxora](https://devforum.roblox.com/t/bloxora-the-best-roblox-group-management-platform/3873327); [GameSync](https://devforum.roblox.com/t/gamesync-management-solution/2575082); [RBLXManager](https://devforum.roblox.com/t/rblxmanager-discord-to-roblox-manager/2033252); [RBX ToolBot](https://top.gg/bot/1480454192358228102)

**Roleplay (ER:LC-style) server-management tools**
- **Melonly (Melonly Ltd):**
  - **Product:** a management platform for roleplay communities such as ER:LC, with a real-time mod panel, punishment logging, staff activity tracking and ER:LC integration (Virtual Server Management, in-game join/leave, kill and command logs, automation) via the ER:LC private-server API key.
  - **Melonly Plus:** paid, one server slot per subscription; gates auto-shifts and temporary bans. **Price not found.**
  - Sources: [docs.melonly.xyz](https://docs.melonly.xyz/discordbot); [Melonly ER:LC toolbox](https://docs.melonly.xyz/Modpanel/erlctoolbox); [Melonly Plus guide](https://docs.melonly.xyz/docs/Guides/plus)
- **ERM (Emergency Response Management):**
  - **Product:** a Discord bot for Roblox roleplay communities (shift management, tailored to ER:LC).
  - **Traction:** one listing says 27,800 servers (search snippet, undated).
  - **Code:** the GitHub repo was archived 2025-11-22.
  - Sources: [discordbotlist – ERM](https://discordbotlist.com/bots/erm); [GitHub – MikeyUsersREC/ERM (via ecosyste.ms)](https://awesome.ecosyste.ms/projects/github.com%2FMikeyUsersREC%2FERM)

### Inferences
- **F5 alone is not a business.** It is free in Technified, RoMod and coreBlox, and native through the Roblox Ban API. It is table stakes.
- **The F1+F2 combination appears genuinely under-served.** BloxControl is the only product found that marketed it from a Discord bot, and its docs appear dead. Zyntex has the infrastructure (two-way events, Discord bot) but frames itself as a web dashboard, and scheduling was on its roadmap as of Aug 2025, not confirmed shipped.
- **Price positioning:**
  - Most Discord-to-Roblox tools are free or $5–$10/mo, and Panora is $8 lifetime.
  - Zyntex at $19/$59 is the only comparable SaaS price ladder.
  - The product's Pro at $29 sits between Zyntex Standard and Business. Studio at $99 is above every bot found, so it needs studio-grade value: white-label, multi-game, scheduling and reliability.
- **White-label (F6) exists but is rare in this niche.** Panora Elite offers a custom bot, Bloxadmin offered whitelabel by request (now dead), blox.report Premium offers custom branding, and Zyntex listed it only on its roadmap.
- **ER:LC tools (Melonly, ERM) are a separate vertical.** They ride on ER:LC's own private-server API and serve roleplay server owners, not game studios, so they are not direct competitors. They do show that "staff management + logs + Discord" sells in roleplay.
- **Churn is high.** BloxBan closed, Bloxadmin was discontinued, and SimpleAdmin Pro and RoManager went stale. Reliability, longevity and trust (API-key handling) are likely buying criteria.

### Gaps
- Not verified: BloxControl's current status, pricing, owner and traction (docs 404).
- Whether Zyntex shipped scheduling/jobs or white-label after Aug 2025, and its current customer count.
- Server counts for Technified, RoMod and Ro-Tracker beyond self-reports; Top.gg pages were blocked (HTTP 403).
- Melonly Plus and ERM premium prices (pages redirected or required login).
- Not found or not researched: "Kronos", "Vanguard", "RoCheck", "Rocord", "Robase", "Bloxy" as live-game Discord tools. No reliable sources surfaced in the searches run. "Bloxy" is known only as a Roblox API wrapper library used by RoManager. — [DevForum – RoManager](https://devforum.roblox.com/t/romanager-%E2%80%94-a-free-feature-rich-discord-to-roblox-bot/1052184)

## 4. In-game admin systems (HD Admin, Adonis, Kohl's, Basic Admin Essentials, Cmdr)

### Takeaway
Free in-game admin systems already give studios in-game bans, kicks and announcements via chat commands. They are not Discord-first: HD Admin and Adonis have no confirmed native Discord integration, and Basic Admin Essentials relies on a webhook plugin that may need a proxy. They are substitutes for F5 and in-game announcements, but not for F1, F2 or F4 delivered to Discord.

### Cited Findings
- **Positioning (anecdotal, from DevForum and guide threads):**
  - HD Admin is described as "the most popular plug-and-play admin system", especially for newer developers.
  - Adonis is "powerful, advanced", with custom ranks.
  - Kohl's Admin is the legacy option.
  - Cmdr is a developer-oriented command framework rather than a plug-and-play panel.
  - Sources: [DevForum – What Admin Should I Use?](https://devforum.roblox.com/t/what-admin-should-i-use/746549/19); [DevForum – Adonis vs Basic Admin Essentials](https://devforum.roblox.com/t/what-admin-do-you-think-is-the-best-adonis-admin-vs-basic-admin-essentials/1639941); [DevForum – Redefining the Admin Suite 2026](https://devforum.roblox.com/t/redefining-the-admin-suite-what-do-we-actually-need-in-2026/4242695)
- **HD Admin:** a DevForum question about logging HD Admin commands to a webhook had no confirmed native solution. — [DevForum – HD Admin webhook logging](https://devforum.roblox.com/t/is-there-a-way-to-log-hd-admin-commands-to-a-webhook/1911726)
- **Basic Admin Essentials:** a webhook plugin from the creator sends "Ban Logs" etc. to a webhook URL. A reply notes "Roblox doesn't allow normal discord webhook links, so you'd have to use a proxy". — [DevForum – BAE webhook plugin](https://devforum.roblox.com/t/basic-admin-essentials-how-can-i-use-the-webhook-plugin/927582)
- **Ban-API-based module with Discord notifications:** an open-source "AdminModule" uses the new Ban API (temporary and permanent bans) and sends Discord webhook notifications for all actions. — [GitHub – beeeegi/adminmodule](https://github.com/beeeegi/adminmodule); [DevForum – AdminModule](https://devforum.roblox.com/t/adminmodule-admin-system-based-on-new-banapi-with-discord-support/3064385)
- **Paid admin dashboards on BuiltByBit:** AGMS, Prism-AdminPanel, CoreShun Admin Dashboard and Adonis Logger are sold there (search results, prices not checked). — [AGMS](https://builtbybit.com/resources/agms.108198/); [CoreShun Admin Dashboard](https://builtbybit.com/resources/coreshun-admin-dashboard.103053/); [Adonis Logger](https://builtbybit.com/resources/adonis-logger.90298/)

### Inferences
- The product should **coexist** with HD Admin and Adonis: "keep your admin system; we add Discord control, scheduling and codes". Ideally it would read and write the same Roblox Ban API, so bans stay consistent no matter which tool issued them.
- The Discord-webhook proxy friction is a small, real pain point. An Open Cloud plus module architecture avoids it.

### Gaps
- No usage statistics (installs or games) for HD Admin, Adonis, Kohl's or BAE were found; popularity claims are anecdotal.
- Whether Adonis ships native Discord or Trello integration in its current release was not verified.

## 5. Live-ops, analytics and backend tools, plus Roblox native features

### Takeaway
Roblox itself has absorbed much of the backend:
- **Ban API** with alt detection (via Open Cloud).
- **Open Cloud MessagingService**, to push messages to live servers.
- **Configs** (Nov 2025): live values without restarts, about 5 minutes to propagate.
- **Open Cloud Configs API** (Mar 2026): includes **scheduling a "drop" at a UTC timestamp**.
- **Conditional, segment-based configs** and real-time performance alerts (Aug 2026).

Together these make F2 technically native and free. What Roblox does **not** provide, in what was found, is a Discord front-end, a promo-code redemption system with counters and announcements (F1), or report-to-Discord flows (F4). Third-party analytics (GameAnalytics, Super Biz) cover F3-style metrics but not Discord-native ops.

### Cited Findings
- **Configs and Experiments launch (DevForum, 2025-11-06):**
  - Configs toggle features or change values (rewards, damage) "without restarting servers", reaching servers within about 5 minutes, with an optional 15-minute gradual rollout.
  - Use cases cited include **live events** (holiday events, temporary bonuses).
  - Limits: up to 1,000 active configs, 10 in-game experiments plus 1 matchmaking experiment, and games under 500 DAU may need to grow for experiments.
  - No scheduling and no codes in the launch post.
  - Source: [DevForum – Configs and experiments](https://devforum.roblox.com/t/live-now-use-configs-and-experiments-to-grow-your-game-faster/4051385)
- **Open Cloud Configs API (DevForum, 2026-03-10):**
  - Create, read, draft, publish and roll back configs programmatically, with change history, for "third-party apps" via API key or OAuth 2.0.
  - **Scheduling a "drop" for a specific UTC date/time** is recommended via timestamps so the change applies across all servers at once.
  - A commenter asked about Discord integrations and got no answer. Promo codes are not mentioned.
  - Source: [DevForum – Open Cloud Configs API](https://devforum.roblox.com/t/programmatically-update-configs-the-open-cloud-configs-api/4509549)
- **Docs:** `ConfigService` is server-side; there are signals for value changes; values are string, number, boolean or JSON. — [Creator Hub – Experience configs](https://create.roblox.com/docs/production/configs); [Open Cloud configs guide](https://create.roblox.com/docs/cloud/guides/configs)
- **Roblox newsroom (2026-08-24):**
  - Faster config propagation, "publish as" between environments, and **conditional configs per player segment**.
  - New analytics segments, performance telemetry with real-time alerts, and experiment harm detection.
  - Open Cloud APIs for programmatic management "through coding assistants".
  - **No mention** of scheduling UI, promo codes, Discord, or pricing.
  - Source: [Roblox newsroom – analytics & experimentation platform](https://about.roblox.com/newsroom/2026/08/optimize-testing-live-updates-roblox-analytics-experimentation-platform)
- **Ban API and alt detection:**
  - Open Cloud user-restriction endpoints (beta) list, get and update bans per universe or place. Rate limits are 10 requests/s per universe and 2 updates per minute per user.
  - Bans include real-time alt detection, which developers report as inaccurate in both directions (anecdotal).
  - Per a staff reply, Open Cloud bans also kick players already in other servers.
  - Sources: [Creator Hub – Bans and blocks (Open Cloud)](https://create.roblox.com/docs/cloud/reference/features/bans-and-blocks); [DevForum – Introducing the Ban API and Alt Account Detection](https://devforum.roblox.com/t/introducing-the-ban-api-and-alt-account-detection/3039740); [DevForum – BanAsync alt detection accuracy](https://devforum.roblox.com/t/banasync-realtime-alt-detection-lacks-accuracy/3761336); [Players:BanAsync reference](https://create.roblox.com/docs/reference/engine/classes/Players/BanAsync)
- **Open Cloud MessagingService API:** lets external apps publish messages into live experiences. It is the standard basis for Discord-triggered kicks and announcements. — [DevForum – Announcing Messaging Service API for Open Cloud](https://devforum.roblox.com/t/announcing-messaging-service-api-for-open-cloud/1863229)
- **Experience Events (Creator Hub "Events & Updates"):** time-based events shown on the experience page under Active, Scheduled and Finished tabs. Trending-event eligibility requires submission 7 days ahead, and off-platform featuring on app stores is available. These are **promotional listings, not an in-game switch**. — [Creator Hub – Experience events](https://create.roblox.com/docs/production/promotion/experience-events); [DevForum – Off-Platform Featuring](https://devforum.roblox.com/t/introducing-off-platform-featuring-for-creator-events/4142230)
- **GameAnalytics for Roblox:** behaviour, retention and revenue analytics, plus A/B tests and **Remote Configs** without a full update. "Trusted by thousands of Roblox creators". "Get started free", with a Startup plan for VC-backed studios. No Discord integration mentioned. — [GameAnalytics – Roblox](https://www.gameanalytics.com/use-cases/roblox)
- **Super Biz (formerly Bloxbiz) Analytics:** a live dashboard refreshing every minute, a 3-line setup and team sharing. It said "in the future we may charge for new features". No current pricing was found. — [DevForum – Super Biz Analytics](https://devforum.roblox.com/t/super-biz-analytics-%E2%80%93-custom-events-product-insights/1771583); [superbiz.gg/developers](https://superbiz.gg/developers)
- **Discord-delivered codes and Roblox policy (DevForum, Oct–Nov 2025):**
  - Developers raised Terms of Service concerns that rewarding codes obtained on Discord directs users off-platform.
  - One reply suggested gating with `PolicyService:GetPolicyInfoForPlayerAsync()`.
  - No Roblox staff answer was given.
  - Source: [DevForum – Giving ingame rewards through discord](https://devforum.roblox.com/t/giving-ingame-rewards-through-discord/4026625)

### Inferences
- **Build on Roblox native primitives.** F2 is technically "free" from Roblox through Configs plus the scheduled-drop pattern. The product's value for F2 is UX: a slash command in Discord, natural-language time, an announcement, and status across all servers. It is not the mechanism itself. This also means a Roblox UI update (for example, a scheduling UI in Creator Hub) could commoditize F2 further. Using Configs, the Ban API and MessagingService under the hood lowers infrastructure cost and increases trust ("we use Roblox's official APIs").
- **F1 has no native equivalent found.** Promo codes with redemption counters, expiry and auto-announcement are a plausible differentiator. Many top games publish codes, and code-tracking sites cover games like The Forge, which suggests demand.
- **Policy risk for F1 announcements on Discord:** the product should support PolicyService-compliant flows and should avoid in-game references that link to Discord for under-13 users. This is inferred from the DevForum debate, not from a Roblox ruling.

### Gaps
- No Roblox-native promo-code or redemption feature for experiences was found. This is absence of evidence, not confirmed absence.
- Whether Creator Hub has a native UI for scheduled config publishes (beyond the API timestamp pattern) was not confirmed.
- GameAnalytics and Super Biz current pricing tiers were not retrieved. RoMonitor Stats was not researched.
- The exact launch dates of the Ban API and the Open Cloud MessagingService were not captured from the pages.

## 6. Custom in-house solutions (self-built Discord bots and webhooks)

### Takeaway
Self-built Discord-to-Roblox bots are a long-standing DIY genre on the DevForum, from 2019-era "Discord to Roblox ban bot" threads to 2025 Open Cloud tutorials. The building blocks (Open Cloud Ban API, Open Cloud MessagingService, DataStores, HttpService, discord.js or discord.py) are well documented, and developers share code snippets freely. For technically capable studios, DIY is the main substitute, especially for F5 and F3.

### Cited Findings
- **Sept 2025 DevForum thread:** a developer building `/ban`, `/kick`, `/getBannedUsers` and `/isUserBanned`.
  - Replies recommend the Open Cloud user-restrictions endpoints (same system as BanAsync, with automatic timed unbans) and MessagingService for kicks.
  - One reply posts full Python and Luau architectures: Supabase plus MessagingService, or DataStore-only.
  - Source: [DevForum – Discord to Roblox ban bot](https://devforum.roblox.com/t/discord-to-roblox-ban-bot/3963114)
- **Other DIY threads:** kick or ban from Discord, sending requests to a game from a bot, how Discord-to-Roblox works, and remote ban/unban (2025). — [DevForum – kick/ban from Discord command](https://devforum.roblox.com/t/is-it-possible-to-kick-ban-a-player-in-your-roblox-game-from-using-a-discord-command/1917038); [DevForum – How does Discord-To-Roblox work?](https://devforum.roblox.com/t/how-does-discord-to-roblox-work/3512874); [DevForum – Using a bot to ban and unban remotely](https://devforum.roblox.com/t/using-a-bot-to-ban-and-unban-people-remotely/3547118); [DevForum – Creating a Discord to Roblox bot](https://devforum.roblox.com/t/how-would-i-go-around-creating-a-discord-to-roblox-bot/2980253)
- **Long-running free community resources:** "[V2] Discord to Roblox ban bot 100% free" (many pages of replies) and an "[ABANDONED] How to set up Roblox Moderation Bot" tutorial. — [DevForum – V2 Discord to Roblox ban bot](https://devforum.roblox.com/t/v2-discord-to-roblox-ban-bot-100-free-end-user-friendly-stable/553411?page=2); [DevForum – Roblox Moderation Bot setup](https://devforum.roblox.com/t/how-to-set-up-roblox-moderation-bot/1799866)
- **DIY Discord-issued codes (Oct 2025):** a developer asked how to give in-game rewards from Discord-issued codes. Suggested architecture: Discord bot, web server (Flask or FastAPI) and database, with the game polling via HttpService. — [DevForum – Giving ingame rewards through discord](https://devforum.roblox.com/t/giving-ingame-rewards-through-discord/4026625)
- **Open-source SDKs and modules:** the Zyntex SDK and the Bloxadmin roblox-ts module are on GitHub. AdminModule is open-source with Ban API and Discord webhooks. — [DevForum – Zyntex](https://devforum.roblox.com/t/zyntex-the-real-time-roblox-dashboard-for-moderation-logs-and-metrics/3854072); [DevForum – Bloxadmin](https://devforum.roblox.com/t/bloxadmin-manage-and-moderate-your-game-with-ease/2487335); [GitHub – beeeegi/adminmodule](https://github.com/beeeegi/adminmodule)

### Inferences
- **DIY is the main "competitor" for mid-size studios with a scripter.** The product's pitch should stress what DIY skips: a code redemption counter and abuse protection, scheduling with retries, multi-game, staff permissions and audit logs, report threading, and uptime.
- **The DIY pattern is the product's pitch in reverse.** "Install a module once, connect Open Cloud" is exactly what DevForum tutorials teach, so studios that have already built it are poor targets. Studios without a dedicated backend scripter are better targets.

### Gaps
- No quantitative data on how many studios run self-built bots. Only qualitative evidence (thread volume) is available.
- A systematic GitHub repository count was not done; the GitHub connector was unavailable and a search found no single maintained repo covering all features.

## 7. Summary: what's commoditized, what's uncovered, and plausible differentiation

### Takeaway
- **Commoditized:** bans from Discord (F5), live server and player stats (F3) and in-game announcements. These are free in multiple bots and partly native in Roblox.
- **Partly covered:** player reports to Discord (F4), by Technified (experimental), blox.report and Melonly for ER:LC.
- **Least covered:** promo codes with live activation, announcement and use counter (F1), and Discord-scheduled live events across all servers (F2). Only BloxControl (status unclear) and partially Zyntex address them.
- **Bundle:** no product found combines F1+F2+F3+F4+F5 from Discord slash commands with a white-label tier.
- **The peer's claim, mapped to features:** ForgeGUI (AI asset generation) and Bloxlink (verification and role sync) do not overlap with F1–F5. The closer real competitors are Zyntex, Technified, BloxControl and Roblox's own Configs and Ban APIs.

### Cited Findings

**Coverage matrix** (Y = covered, P = partial or roadmap, – = not found). Sources are as cited in sections 1–5.

| Product | F1 Codes | F2 Scheduled events | F3 Stats to channel | F4 Reports to Discord | F5 Ban from Discord | F6 White-label | Price (date) | Traction (date) |
|---|---|---|---|---|---|---|---|---|
| ForgeGUI | – | – | – | – | – | – | Free; ~$15–$200/mo (3rd-party, Aug–Oct 2026) | "1M+ devs" self-claim (Nov 2026) |
| Bloxlink | – | – | – | – | – (Discord-only) | P ("custom branding", 3rd-party) | $5.99 / $9.99 per mo (undated FAQ); ~$3.33 (3rd-party 2026) | ~1.65M servers (BotBoard, Nov 2026) |
| RoVer | – | – | – | – | – | – | Free (Nov 2026) | ~500k servers self-claim |
| RoWifi | – | – (Discord "Events") | – | – | – | – | Premium, price n/a | 100k+ servers self-claim |
| BloxControl | Y | Y (live events) | ? | ? | ? | ? | n/a | n/a; docs 404 (Nov 2026) |
| Zyntex | – | P (remote events; scheduling on roadmap Aug 2025) | P (web dashboards) | – | Y (Discord bot) | P (roadmap) | Free / $19 / $59 / Ent (Aug 2025) | 3 named games (Aug 2025) |
| Technified | – | – | P (live servers) | P (experimental, Nov 2026) | Y | – | Free (2026) | ~60 servers (Jun 2026) |
| blox.report | – | – | – | Y (reports and appeals; Discord bot presence unclear) | Y (Roblox Ban API) | P (branding on Premium) | Free / $7.99 per mo (Nov 2026) | n/a |
| RoMod / RoModeration | – | – | – | – | Y | – | Free | 107 servers (directory, undated) |
| Ro-Tracker | – | – | P (playtime and country stats) | – | Y | – | n/a | n/a (2024) |
| RoPulse | – | – | Y (stats commands, update posts) | – | – | – | Free + premium (n/a) | 75 servers (Apr 2026) |
| Panora | – | – | – | – | – | Y (custom bot, Elite) | $8 lifetime (Dec 2024) | "thousands" claim |
| Melonly (ER:LC only) | – | – | P (logs) | P | Y (ER:LC) | – | Free + Plus (n/a) | n/a |
| Bloxadmin (dead) | – | – (remote config) | P | – | Y | P (by request) | $10/mo (2023) | discontinued |
| SimpleAdmin Pro | – | – | – | – | Y (plus broadcast) | – | $5/mo (2020) | n/a |
| HD Admin / Adonis / BAE | – | – | – | – | In-game only | – | Free | n/a |
| Roblox native | – (none found) | Y via Configs API timestamp drop (Mar 2026), no Discord UI | Creator Dashboard analytics | – | Y via Open Cloud Ban API | n/a | Free (pricing not stated) | platform |
| GameAnalytics / Super Biz | – | P (remote configs, GA) | Y (web dashboards) | – | – | – | Free tier | "thousands of creators" (GA) |

### Inferences
- **Commoditized or free (do not charge for these alone):** ban, kick and mute from Discord; live player counts and game stats; in-game announcements; verification and role sync; basic remote config (Roblox Configs, GameAnalytics).
- **Under-served, plausible paid wedge:**
  1. **Promo codes as a product.** Create from Discord, active instantly, auto-announced in Discord and in-game, with per-code use counters, caps and expiry, and an anti-abuse limit of one redemption per account or per alt via Ban-API-style alt signals. No native Roblox equivalent was found, and DIY threads show demand.
  2. **Scheduled live events across all servers from a slash command,** with a countdown announcement, start and end, and an "is it live in every server?" confirmation. The plumbing is native (Configs API timestamp drops), but no Discord-native product was found doing it.
  3. **Player reports as Discord threads with one-click actions** (ban, warn, dismiss) that write to Roblox's official Ban API, so bans stay consistent with HD Admin, Adonis and in-game tools.
  4. **White-label "studio's own bot"** is rare in game-ops. Only Panora (groups) and blox.report (branding) offer something similar; Zyntex had it on its roadmap.
- **Pricing risk:**
  - Verification bots anchor at $0–$10 and moderation bots are mostly free, so the $29 Pro must clearly be about revenue and retention (codes, events), not moderation.
  - The $99 Studio tier is above every Discord-Roblox tool found. Its closest anchors are ForgeGUI's Studio tier ($99.90 per one report) and Zyntex Business ($59).
  - Consider making the free tier include bans and stats, since competitors give these away, and gate codes and events.
- **Positioning against "it copies ForgeGUI and Bloxlink":** a defensible answer is "ForgeGUI makes assets, Bloxlink verifies members; we run your live game: codes, events, reports, bans, from Discord, on Roblox's official APIs." The comparison that matters is with Zyntex, Technified and DIY Open Cloud bots.
- **Trust and longevity are buying criteria** given the churn of predecessors (BloxBan closed, Bloxadmin discontinued). Using Roblox's official Open Cloud APIs, minimal-permission API keys and an open-source in-game module could be differentiators.

### Gaps
- The matrix relies partly on self-reported and third-party data with mixed dates (2020–2026). Several "–" entries mean "not mentioned in the pages reviewed", not confirmed absence.
- No market-size data (number of studios that run Discord servers, or willingness to pay) was collected here; it is outside this scope.
- The existence of a well-funded, newer entrant launched in H2 2026 cannot be ruled out. Top.gg and Discord App Directory listings could not be fetched (HTTP 403) for a systematic sweep.
