# Willingness to pay, pricing and go-to-market for a Roblox x Discord B2B bot (as of 30 Nov 2026)

Scope: a Discord bot wired to Roblox games via Open Cloud (promo codes, scheduled live events, live stats, in-game reports to Discord threads, bans from Discord). Planned pricing: Free (1 game, stats) / Pro $29/mo / Studio $99/mo (white-label bot) / Custom.
All pages were accessed on 30 Nov 2026. "Dated" means the date shown by the source; where a page had no date, that is said. USD unless noted.

---

## 1. Price points of tools Roblox developers already pay for

### Takeaway
Discord bots used by Roblox communities sit at about $3–12 per server per month. Many direct "Roblox game <-> Discord" alternatives are free or freemium (reports, bans, verification, stats). The paid anchors closest to $29–$99/month come from developer tooling and analytics: GameAnalytics Pro is $99/mo for indies, and Creator Store plugins sell for $4.99–$249.99 one-time. ReAdmin, a Roblox game/staff management SaaS, charges $8 + $0.0008 per tracked CCU. No tool aimed at Roblox developers was found at a $29/month entry price.

### Cited Findings

**Discord bots in the Roblox ecosystem**
- **Blox.report** (moderation for Roblox games: reports, appeals, evidence upload, bans via Roblox's API, "Invite Bot" to Discord). Free: $0/mo with unlimited reports, appeals and users, a 50MB file limit and a watermarked report page. Premium: $7.99/mo for custom branding, no watermark, larger uploads and automatic video-evidence archiving. The annual plan says "Save 17%". Large games can get a free 30-day Premium trial. Page undated, fetched 30 Nov 2026 — [Blox.report pricing](https://blox.report/pricing)
  - This is the closest functional competitor for the "in-game reports -> Discord + bans" part of the product, and its core is free.
- **Bloxlink** (verification, the de facto standard). Its official wiki FAQ (undated, likely 2020–2023) lists Basic Premium at $5.99/month and Bloxlink Pro (a separate, "more reliable" bot instance) at $9.99/month. A license is held by the server owner and can be transferred — [Bloxlink wiki FAQ (GitHub)](https://github.com/bloxlink/wiki/blob/master/bloxlink/faq.md). A third-party blog (16 Apr 2026, updated 9 May 2026) says "around $3.33/month as of 2026", which may be an annual plan amortised. Unverified — [PeakBot blog](https://peakbot.pro/blog/best-discord-bots-for-roblox-servers-2026). A 2023 Bloxlink post priced "API Premium" at $2.99/mo and said it was free for Premium/Pro servers — [Bloxlink on X, 2023](https://x.com/bloxlink/status/1675950166828806175). Subscriptions became transferable between servers in 2023 — [Bloxlink on X](https://x.com/bloxlink/status/1645858282911813632). The official premium page (blox.link) returned HTTP 403, so the current price was not verified.
- **Scale of Bloxlink:** its DevForum post claims more than 200,000 servers and 4M verified users (undated) — [DevForum](https://devforum.roblox.com/t/bloxlink-a-roblox-discord-bot/758400). DiscordBotList shows 1.6M servers — [DiscordBotList](https://discordbotlist.com/bots/bloxlink). The two figures conflict, and neither is dated.
- **RoWifi:** premium is linked through a `/premium patreon` command and redeemed per server with `/premium redeem`. The price was not found — [alternative.me RoWifi commands](https://alternative.me/discord/bots/rowifi/commands). One blog calls RoWifi "free for most features" — [PeakBot](https://peakbot.pro/blog/best-discord-bots-for-roblox-servers-2026).
- **RoVer:** described as free and open source, self-hosted (2026 blog) — [PeakBot](https://peakbot.pro/blog/best-discord-bots-for-roblox-servers-2026).
- **ERM** (Emergency Response: Liberty County roleplay communities): used in 27,800 Discord servers — [DiscordBotList ERM](https://discordbotlist.com/bots/erm). No premium price was found, and ermbot.xyz/premium redirects to an "export" subdomain. A public GitHub repo of ERM was archived on 22 Nov 2025 — [GitHub](https://github.com/mikeyusersrec/erm).
- **Melonly:** free, with a premium tier called "Melonly Plus". Billing runs through a Stripe billing portal. Bulk discounts apply to yearly or lifetime plans of 4+ subscriptions. The docs were last modified 15 May 2026, and the price table did not render — [Melonly docs](https://docs.melonly.xyz/docs/Guides/plus).
- **RoLive** (live Roblox game/group stats channels in Discord, launched on DevForum 19 May 2021): a free tier "for as long as you'd like" plus paid "Pro" plans (price not retrieved) — [DevForum RoLive](https://devforum.roblox.com/t/rolive-%E2%88%8E-a-roblox-game-group-stats-tracking-discord-bot/1237679).
- **Technified** (free all-in-one Roblox + Discord system, DevForum 16 May 2026): bans, mutes, kicks and warns across Discord and the game from one place, a live-servers dashboard, and reports that can be accepted on Discord (v10.1, Nov 2026). It says "It is free, and it stays free", with per-server limits. It had only 60 servers at the time of the thread — [DevForum Technified](https://devforum.roblox.com/t/technified-a-free-all-in-one-system-for-roblox-discord-communities/4639430).
- **Other free Roblox <-> Discord bots:** Link2Ro ("all commands and features… 100% free") — [DiscordBotList Link2Ro](https://discordbotlist.com/bots/link2ro). RoPulse ("[FREE]" verification, ranks, stats) — [DevForum RoPulse](https://devforum.roblox.com/t/free-ropulse-%E2%80%93-advanced-roblox-%E2%86%94-discord-management-bot-verification-ranks-stats-more/4533734). RBXBolt sells premium via Patreon — [DevForum RBXBolt](https://devforum.roblox.com/t/rbxbolt-roblox-group-management-solutions/859003).

**General Discord bots popular with Roblox communities (per server)**
- **MEE6** (article dated 1 Aug 2026): $11.99/mo, $49.99/yr or $89.99 lifetime per server. Promos bring the first month to $8.39 and the first year to $34.99 — [VibeBot blog](https://www.vibebot.gg/blog/mee6-pricing-explained).
- **Dyno:** sources conflict. One review gives Standard $49.99/yr, Premium $59.99/yr and Custom $99.99/yr per server. Others give $39.99/yr or $4.99/mo — [dbotmaker review](https://dbotmaker.io/review/dyno); [PeakBot comparison](https://peakbot.pro/blog/discord-bot-comparison-chart-2026). The official dyno.gg/premium page did not render.
- **Ticket Tool:** conflicting figures of $8/mo or $66/yr per server versus "$4". Unverified, and the official page did not render — [CommunityOne blog](https://blog.communityone.io/best-discord-bots/); [PeakBot comparison](https://peakbot.pro/blog/discord-bot-comparison-chart-2026).
- **Sapphire:** "all features… available to every server at no cost", funded by donations — [PeakBot Carl-bot alternatives](https://peakbot.pro/blog/best-carl-bot-alternatives-2026).
- **PeakBot** (generic AI bot): Pro at $8.25/mo or $69/yr per server (2026) — [PeakBot](https://peakbot.pro/blog/best-discord-bots-for-roblox-servers-2026).

**Roblox game/staff management SaaS (closest B2B comps)**
- **ReAdmin** (remote admin: view and join servers, kick/ban/notify players remotely, staff tracking, Discord integrations). Pricing formula on 1 Jul 2024: "8.00 USD + (.0008 USD per one concurrent user we track)", so 500 CCU = $8.40/mo, 1,000 = $8.80 and 5,000 = $12.00. The base price was cut from $12/mo to $8/mo. Extra charges for player-time tracking and Remote Admin were mentioned but not quantified. ReAdmin started free and went paid-only on 18 Nov 2023 — [DevForum ReAdmin](https://devforum.roblox.com/t/readmin-manage-your-games-staff-activity-more/3046977).
- **Hyra** (Roblox group/staff management): a paid product. Its docs justify charging on funding, support, abuse deterrence and security — [Hyra docs](https://docs.hyra.io/good-to-know/billing/why-does-hyra-cost-money). A forum user reported about $6 to create a workspace (unverified). Users also made unverified forum claims that Hyra shut down after a DDoS — [DevForum Hyra thread](https://devforum.roblox.com/t/hyra-free-application-centres-activity-tracking/905513?page=7).

**Studio plugins / Creator Store**
- Since 2024, plugins sell for USD on the Creator Store, at $4.99 minimum and $249.99 maximum (models $2.99–$49.99). Sellers get 100% of net proceeds, with only taxes and payment processing deducted. Each sale sits in 30-day escrow, and payouts go out monthly via Stripe — [Roblox docs: Selling on the Creator Store](https://create.roblox.com/docs/production/publishing/selling-on-the-creator-store); [DevForum announcement](https://devforum.roblox.com/t/creator-store-buy-and-sell-plug-ins-with-real-world-currency/2923445).
- **Moon Animator 2:** "$29.99" one-time per a blog (unverified against the Creator Store listing) — [thetoolstrunk](https://thetoolstrunk.com/how-much-is-moon-animator/). Older DevForum posts cite "1.7k" Robux from the Robux era — [DevForum "Is Moon Animator worth it?"](https://devforum.roblox.com/t/is-moon-animator-worth-it/2477738).
- Robux-only plugins were set to private until their creators set USD prices. This came from forum commentary summarised in search results — [DevForum announcement thread](https://devforum.roblox.com/t/creator-store-buy-and-sell-plug-ins-with-real-world-currency/2923445).

**Analytics / backend**
- **GameAnalytics** has a native Roblox SDK — [GameAnalytics llms.txt](https://www.gameanalytics.com/llms.txt). It has a free tier. Through its Indie Program, "the full suite of GameAnalytics Pro features for just $99 per month", locked for a year — [GameAnalytics Indie Program](https://gameanalytics.com/indie-program). Aggregators conflict on the entry paid plan ($29 or $49/mo) and list a top tier of $499/mo — [Toolradar (checked 18 Nov 2026)](https://toolradar.com/tools/gameanalytics/pricing).
- **Super Biz (formerly Bloxbiz):** an in-game ad network that pays developers, plus Super Biz Analytics, which takes "3 lines of code". Its pricing and revenue-share terms were not found — [DevForum Super Biz Analytics](https://devforum.roblox.com/t/super-biz-analytics-%E2%80%93-custom-events-product-insights/1771583); [superbiz.gg/developers](https://superbiz.gg/developers). Super League Gaming bought Bloxbiz on 7 Oct 2021, when it reached "over 25 million monthly active users" — [GlobeNewswire](https://www.globenewswire.com/news-release/2021/10/07/2310361/0/en/Super-League-Gaming-Acquires-Metaverse-Ad-Platform-Bloxbiz.html).
- **Rolimon's game analytics:** free — [DevForum](https://devforum.roblox.com/t/rolimons-game-analytics-free-statistics-for-roblox-games/491663).

**Talent Hub:** no official fee schedule found. Forum threads complain about scams, the lack of escrow and low pay, and Robux payment friction — [DevForum: Talent Hub quality](https://devforum.roblox.com/t/its-way-too-hard-finding-quality-projects-on-the-talent-hub/1747965); [DevForum: escrow request](https://devforum.roblox.com/t/payment-system-specifically-for-freelance-commissioners/1319821).

**Consumer anchor:** Roblox Plus at $4.99/month replaced Premium for new subscribers from 30 Apr 2026 — [Roblox newsroom](https://about.roblox.com/newsroom/2026/04/introducing-roblox-plus-subscription).

| Tool | Model | Price (date) |
|---|---|---|
| Blox.report | freemium / month | $0 / $7.99 mo (page fetched 30 Nov 2026) |
| Bloxlink | per server owner license | $5.99 / $9.99 mo (wiki, undated); "~$3.33/mo" (blog, 2026, unverified) |
| MEE6 | per server | $11.99 mo / $49.99 yr / $89.99 lifetime (Aug 2026) |
| ReAdmin | base + per CCU | $8 + $0.0008/CCU (Jul 2024) |
| PeakBot | per server | $8.25 mo / $69 yr (2026) |
| GameAnalytics Pro (Indie) | monthly | $99 mo (official, undated) |
| Creator Store plugins | one-time USD | $4.99–$249.99 (docs, current) |
| Moon Animator 2 | one-time | $29.99 (blog, unverified) |
| Technified, Link2Ro, RoPulse, Sapphire, Rolimon's | free | $0 |

### Inferences
- $29/month is 2.5–5x what Roblox communities pay for a premium Discord bot ($6–12). If Pro is pitched as a "moderation / Discord bot", buyers will compare it with Blox.report ($0 / $7.99), ReAdmin ($8–12) and Bloxlink ($6–10), and it will look expensive. At $29 the product has to be sold as LiveOps / game-operations tooling (promo codes, scheduled events, live stats), which none of the comps found here offer.
- $99/month matches GameAnalytics Pro for indie studios, so a $99 developer-tool budget line is plausible for studios. "Bot under the studio's name" alone is a weak justification: the market prices a dedicated or custom bot instance at about $10/month (Bloxlink Pro at $9.99/mo; a "Custom" Dyno tier at $99.99/yr per one review).
- Bans and report forwarding are being commoditised by free tools (Technified, Blox.report Free) and by Roblox's native Ban API (section 2). They should probably sit in Free/low tiers as hooks, not be the paywall.

### Gaps
- Current official Bloxlink, RoWifi, ERM, Melonly Plus, Dyno and Ticket Tool prices could not be verified: pages returned 403/404 or rendered no price table. Third-party blogs conflict.
- No pricing found for RoMonitor Stats, Super Biz Analytics, or Roblox backend hosting add-ons.
- No examples found of B2B developer tools still priced in Robux, apart from historic plugin prices such as Moon Animator's "1.7k".

---

## 2. Monetization models used

### Takeaway
The dominant model is per-server freemium subscriptions, billed monthly, yearly or lifetime through Stripe or Patreon. ReAdmin's base fee plus a per-CCU charge is the one Roblox-specific example of usage-based pricing. Discord Premium Apps (guild subscriptions) costs 15% on a team's first $1M in sales, then 30%, and requires price parity. Roblox has moved developer-tool sales from Robux to USD. No sanctioned way to sell an off-platform SaaS for Robux was found.

### Cited Findings
- **Per-server licensing:** Bloxlink Premium/Pro work only where the server owner holds a license, and the license is transferable — [Bloxlink FAQ](https://github.com/bloxlink/wiki/blob/master/bloxlink/faq.md). MEE6 is "per server, not per account", with a lifetime licence transferable to one other server at a time — [VibeBot](https://www.vibebot.gg/blog/mee6-pricing-explained).
- **Monthly / yearly / lifetime mix:** MEE6 yearly is $49.99 against $143.88 for twelve monthly payments, a heavy annual discount — [VibeBot](https://www.vibebot.gg/blog/mee6-pricing-explained). Blox.report's annual plan is "Save 17%" — [Blox.report](https://blox.report/pricing). Melonly sells yearly and lifetime plans and bulk-discounts 4+ subscriptions — [Melonly docs](https://docs.melonly.xyz/docs/Guides/plus).
- **Per-CCU usage pricing:** ReAdmin charges $8 + $0.0008 per tracked concurrent user — [DevForum ReAdmin](https://devforum.roblox.com/t/readmin-manage-your-games-staff-activity-more/3046977).
- **Free trials targeted at big games:** Blox.report offers 30 days of Premium to "large games" — [Blox.report](https://blox.report/pricing).
- **Patreon:** RoWifi (`/premium patreon`) — [alternative.me](https://alternative.me/discord/bots/rowifi/commands). RBXBolt — [DevForum](https://devforum.roblox.com/t/rbxbolt-roblox-group-management-solutions/859003).
- **Stripe direct:** Melonly Plus — [Melonly docs](https://docs.melonly.xyz/docs/Guides/plus).
- **Discord Premium Apps:**
  - Supports user subscriptions and guild subscriptions. A guild subscription "entitle[s] all members of the purchaser's guild". It also supports durable and consumable one-time SKUs — [Discord docs: Monetization overview](https://docs.discord.com/developers/monetization/overview).
  - Discord handles billing, fraud detection and receipts. Monetized apps get an App Directory store page where users can buy without installing the app first — [Discord docs: App monetization](https://docs.discord.com/developers/platform/app-monetization).
  - Fees (Discord blog, 6 Jun 2024): the standard platform fee is 30%. The "Growth Tier" cuts it to 15% on a team's first $1M of cumulative gross sales. Monetization is open to developer teams in the US, UK and EU, and buyers can be anywhere. Policy text: developers must adopt Premium Apps for supported offerings, and those offerings can't be priced higher than through other payment options (policy effective 8 Jul 2024, implementation deadline 7 Oct 2024) — [Discord blog](https://discord.com/blog/feast-your-moniteyes-on-todays-exciting-developer-updates).
  - The payout help page says developers receive 85% "less applicable payment processing and transaction fees" — [Discord Dev Support: payouts](https://support-dev.discord.com/hc/articles/17299902720919) (HTTP 403 on fetch; this comes from the search snippet).
  - The earlier 2023 split was 70/30 — [Game Developer](https://gamedeveloper.com/business/discord-will-let-developers-monetize-their-apps).
- **Creator Store (USD):** 100% of net proceeds, 30-day escrow, payouts on the 1st of each month via Stripe. Group-owned assets can't be sold. Refunds and chargebacks are deducted from the seller — [Roblox docs](https://create.roblox.com/docs/production/publishing/selling-on-the-creator-store). Roblox said at RDC24 that Creator Store sellers earned 2.5x more net income with real-world currency than with Robux — [DevForum announcement, via search summary](https://devforum.roblox.com/t/creator-store-buy-and-sell-plug-ins-with-real-world-currency/2923445).
- **Robux:**
  - The Robux path loses value: the DevEx rate was $0.0035/Robux and rose to $0.0038 on 5 Sep 2025 — [AxeeTech DevEx rates](https://axeetech.com/roblox-devex-rates/) (secondary). An 18+ US rate of $0.0054 applies in eligible games from 8 Jun 2026 — [Roblox newsroom](https://about.roblox.com/newsroom/2026/04/roblox-fuels-high-fidelity-games-over-18-players-increases-qualifying-devex-rate-42); [Roblox docs](https://create.roblox.com/docs/production/monetization/18-plus-devex-rate).
  - Roblox says USD pricing lets Creator Store sellers avoid "the platform fees (30%) and the DevEx rate" — [DevForum](https://devforum.roblox.com/t/creator-store-buy-and-sell-plug-ins-with-real-world-currency/2923445).
  - Selling Discord perks for Robux via a gamepass needs custom verification. A DevForum commenter warned it "may violate Roblox's terms" (unverified) — [DevForum thread](https://devforum.roblox.com/t/2520383).
  - Third-party "revenue" bots read group revenue using a Roblox cookie, which is a security red flag — [BuiltByBit](https://builtbybit.com/resources/revenue-roblox-discord-bot.97967/updates).
- **Revenue share / ads (not SaaS):** Super Biz pays developers for in-game ads — [superbiz.gg](https://superbiz.gg/developers). Roblox itself keeps a large share of game revenue. Naavik cites Roblox "justif[ying] its 72% share", meaning developers net roughly a third of gross player spend — [Naavik Blox Fruits/Adopt Me deep dive](https://naavik.co/deep-dives/roblox-blox-fruits-brookhaven-adopt-me/); [Naavik unit economics](https://naavik.co/digest/roblox-developer-unit-economics/). Matthew Ball says Roblox pays out about a quarter of its revenue to developers — [MatthewBall.co](https://www.matthewball.co/all/roblox2024).
- **Platform substitution risk:** Roblox's Open Cloud Ban API (user restrictions, in beta) is a native, free way to ban, rate-limited to 10 req/s per universe — [Roblox docs: Bans and blocks](https://create.roblox.com/docs/cloud/reference/features/bans-and-blocks); [DevForum: Ban API announcement](https://devforum.roblox.com/t/introducing-the-ban-api-and-alt-account-detection/3039740).

### Inferences
- A revenue-share model (taking a % of game revenue) would be very hard to sell and to enforce. Developers already see Roblox take about 70% of gross. The product also cannot see the studio's DevEx revenue, only what Open Cloud exposes.
- Discord Premium Apps is a credible secondary checkout if the company is US/UK/EU-based. It offers guild subscriptions, a store page in the App Directory and no tax handling burden, at 15% on the first $1M. But the 2024 parity rule means that if the bot's subscription is a "supported offering", it may have to be sold via Discord at no higher price than on the website. That would compress margin on Discord-originated sales, so it needs checking against current Discord policy (see Gaps).
- Robux checkout for a B2B SaaS looks like a dead end. Roblox steered tool sales to USD, Robux cash-out loses value through the 30% fee and the DevEx rate, and ToS risk is unclear.

### Gaps
- Current (2026) Discord developer policy text on mandatory Premium Apps adoption and price parity was not re-verified (the support pages returned 403). Also unknown: whether it applies to a SaaS sold mainly through a web dashboard.
- No Ko-fi examples were found among Roblox dev tools.
- No official Roblox statement found on selling off-platform B2B services for Robux.

---

## 3. Evidence of willingness to pay and affordability (game revenue benchmarks)

### Takeaway
Willingness to pay is concentrated. The top 1,000 Roblox developers averaged $820k in 2024, while the median DevEx participant received $1,575 for the year. Rough benchmarks put developer earnings at about $0.05–$10 per average CCU per month, depending on monetization. At those rates, $29/mo is affordable (under about 2% of earnings) for a reasonably monetized game from roughly 300–500 CCU, and $99/mo from roughly 1,000 CCU. Small or weakly monetized games cannot justify either price. There is anecdotal evidence that Roblox devs resist the move from free to paid (ReAdmin backlash; USD-only Creator Store complaints), but tools that hold paid plans exist (Hyra, ReAdmin, Studio Elttob, ScriptMate).

### Cited Findings
**Platform-level economics**
- Creators earned over $1B through DevEx between Mar 2024 and Mar 2025 (+31% YoY). In 2024 the top 1,000 developers earned an average of $820,000, the top 100 averaged $6M and the top 10 averaged $33.9M. More than 24,500 creators are in DevEx, and the median participant received $1,575 in the 12 months to 31 Dec 2024 — [Roblox Annual Economic Impact Report (Sep 2025)](https://about.roblox.com/newsroom/2025/09/roblox-annual-economic-impact-report).
- Press figures for the top-1,000 average conflict: $1.1M (Outlook Respawn) and $1.3M for 2025 (GamesHub, unverified) — [Outlook Respawn](https://respawn.outlookindia.com/gaming/gaming-news/robloxs-top-developers-average-339-million-in-annual-earnings); [GamesHub](https://www.gameshub.com/news/article/roblox-creator-earnings-2025-report-millionaire-developers-2856170/).
- Headline: "Roblox paid creators $1.5 billion in 2025" (dated 3 Sep 2026; headline only, article not fetched) — [Tubefilter](https://tubefilter.com/2026/09/03/roblox-creator-earnings-2025-usa-gdp-game-item-sales).
- **Q3 2026** (reported 29 Oct 2026; secondary sources):
  - Bookings $1.697B (−12% YoY) and revenue $1.572B (+16%).
  - Average DAU 138M (−9%) and average bookings per DAU $12.29 (−3%).
  - Monthly unique payers 30.3M (−16%).
  - Hours engaged: about 34B per one source, 29B per Quartr.
  - DevEx fees: $363M per one summary, $403M per another.
  - Q4 bookings guidance: −10% to −15%.
  — [Gaming.net](https://gaming.net/roblox-q3-revenue-rises-16-as-bookings-fall-12-to-1-7-billion); [Quartr](https://quartr.com/events/roblox-rblx-q3-2026_ozGBemPh); [GamesBeat](https://gamesbeat.com/roblox-grows-revenues-in-q3-by-16-but-stock-falls-in-after-hours-trading/).
  - These figures were not checked against the shareholder letter.

**Game-level benchmarks (weak, mostly community-sourced)**
- DevForum (21 Mar 2025): a physics-simulator game averaging 60–78 CCU over a year earned about 25K Robux per year, roughly $95/yr at $0.0038. Another reply (7 Apr 2026): a "700 ccu game getting 300 robux per day" (anecdotal). A reply also gives genre benchmarks of 0.68%/1.94% payer conversion (50th/90th percentile) and ARPPU of 187/600 Robux — [DevForum](https://devforum.roblox.com/t/my-game-with-a-60-78-ccu-yearly-average-generates-25k-robux-a-year/3560194).
- Rodex estimator defaults: 25-minute sessions, 2 sessions a day (DAU ≈ 28.8 × CCU), 2% payers, 100 Robux per payer per day, 70% kept, $0.0038/Robux. The result is about $4,596/month at 1,000 CCU, or $4.60 per CCU per month. These are assumptions, not data — [Rodex earnings estimator](https://rodex.gg/tools/game-earnings-estimator?mode=ccu&ccu=1000).
- Unsourced estimate: a 10K CCU game earns "$5,000–$15,000 monthly" with average monetization — [RoLearn](https://rolearn.dev/insights/roblox-10k-ccu-milestone-guide/). Community revenue per visit: obbies 0.1–0.4, typical games 0.6–1.2, simulators 2–6 Robux per visit — [CalcBrew](https://calcbrew.com/roblox-earnings-calculator).
- Naavik (24 Jul 2022): about $120k development cost per game; marketing $25k–$120k, with about $20k per YouTuber promotion; breakeven about $180k revenue, roughly a top-250 game; "Only the top 1000 developers make $35,000 or more" — [Naavik unit economics](https://naavik.co/digest/roblox-developer-unit-economics/).

**Behavioural signals of willingness to pay**
- **ReAdmin** went from free to paid (announced 18 Nov 2023). Users criticised the move "without notice". The team claims its retained subscriber count "continues to rise" but gives no figures. It cut the base price from $12 to $8 (Jul 2024) — [DevForum ReAdmin](https://devforum.roblox.com/t/readmin-manage-your-games-staff-activity-more/3046977).
- **Hyra** chose paid-only, arguing that charging "limits the user base" to serious users and funds security — [Hyra docs](https://docs.hyra.io/good-to-know/billing/why-does-hyra-cost-money).
- **Plugin Pros roundtable** (19 Apr 2024): Elttob runs Studio Elttob as a full-time business after "experiment[ing] with pricing". jotslo moved ScriptMate from free to "a small fee" and kept a free "Lite" as a trial. No revenue figures were shared. Commenters asked "Will people even buy it?" and claimed USD pricing made plugins inaccessible to most (unverified) — [DevForum Plugin Pros](https://devforum.roblox.com/t/plugin-pros-a-creator-spotlight-roundtable-with-elttob-prepsure-and-jotslo/2937749).
- **Creator Store:** Roblox claims sellers earned 2.5x more net income after the switch to USD (RDC24). A commenter guessed plugin sales fell about 20% (speculation) — [DevForum Creator Store analytics thread](https://devforum.roblox.com/t/analytics-top-selling-and-grossing-plugins-and-models-for-creator-store/3187401); [DevForum announcement](https://devforum.roblox.com/t/creator-store-buy-and-sell-plug-ins-with-real-world-currency/2923445).
- **Free alternatives draw users:** Technified had 60 servers. Bloxlink and ERM, both freemium, have large installed bases — [DevForum Technified](https://devforum.roblox.com/t/technified-a-free-all-in-one-system-for-roblox-discord-communities/4639430); [DiscordBotList ERM](https://discordbotlist.com/bots/erm).

### Inferences
**Revenue per average CCU per month (my arithmetic on the sources above)**

Platform-wide average:
- Monthly DevEx: $363–403M per quarter ÷ 3 ≈ $121–134M per month.
- Average concurrency: 34B or 29B hours per quarter ÷ 92 days ÷ 24 ≈ 13.1–15.4M CCU, which implies DAU ≈ 9–10.5 × CCU.
- Result: roughly $8–10 of DevEx per average CCU per month.
- This is skewed by top games, uses average rather than peak CCU, and rests on secondary Q3 figures.

Other estimates:
- Rodex defaults: about $4.60 per CCU per month.
- The weakly monetized DevForum anecdotes: about $0.05–0.11 per CCU per month.

**Tool price as a share of developer earnings (inference)**

| Avg CCU | Earnings/mo, weak monetization | Earnings/mo, Rodex default | Earnings/mo, platform avg | $29 as % of earnings | $99 as % of earnings |
|---|---|---|---|---|---|
| 50 | $2.5–6 | $230 | $390–510 | 5.7–12.6% | 19–43% |
| 100 | $5–11 | $460 | $790–1,025 | 2.8–6.3% | 9.7–21.5% |
| 500 | $25–57 | $2,300 | $3,930–5,125 | 0.6–1.3% | 1.9–4.3% |
| 1,000 | $49–115 | $4,600 | $7,860–10,250 | 0.3–0.6% | 1.0–2.2% |
| 10,000 | $490–1,150 | $46,000 | $78.6k–102.5k | <0.07% | <0.22% |

The % columns use the Rodex and platform-average estimates only. For weakly monetized games, $29/mo exceeds total earnings below roughly 300–600 CCU.

**What this means for the planned tiers**
- $29 Pro is easy to justify for monetized games from a few hundred CCU. It is not justified for the median DevEx creator: $1,575/yr is about $131/mo, so $29 would be 22% of income and $99 would be 75%.
- $99 Studio is trivial for the top 1,000 developers (average about $68k/month, so 0.15%). These are the natural Studio/Custom buyers.
- The paying market is likely the top few thousand developers/studios plus well-run hobby games at 300+ CCU. The long tail of tiny games will expect free.
- The ROI story for $29–$99 is strongest where the features move revenue: promo codes, live events that drive concurrency spikes, and retention. Moderation alone is weaker because it competes with free tools.
- Market headwind: Q3 2026 bookings −12% YoY and payers −16% may make studios more cost-conscious in late 2026/2027. On the other side, the 18+ DevEx rate of $0.0054 boosts revenue for adult-skewed games.

### Gaps
- No reliable, official revenue-per-CCU data. No disclosed revenues for any Roblox dev-tool business (Bloxlink, GameAnalytics' Roblox segment, Moon Animator, ReAdmin, Hyra).
- No developer spending survey found that covers tool budgets of Roblox studios.
- No count of games by CCU band, which would be needed to size the paying market.
- No "is X worth $Y/month" thread found specifically for a Roblox <-> Discord bot.

---

## 4. Acquisition channels for Roblox developer tools

### Takeaway
DevForum "Community Resources" posts are the standard launch venue for Roblox dev tools: Bloxlink, RoWifi, RoLive, ReAdmin, Technified and Super Biz Analytics all launched there. A post alone does not guarantee traction (Technified had 60 servers). Tutorial-led YouTube/TikTok content drove at least one paid plugin (ScriptMate). Vertical beachheads work for Discord bots: ERM is in 27.8K servers by serving one game's roleplay communities. Very large dev Discords (HiddenDevs about 287K members) are reachable audiences. RDC is invite-only, and no sponsor program for vendors was found.

### Cited Findings
- **DevForum Community Resources launches:**
  - Bloxlink: post claims 200K+ servers — [DevForum Bloxlink](https://devforum.roblox.com/t/bloxlink-a-roblox-discord-bot/758400).
  - RoWifi: "2nd gen" launch thread — [DevForum RoWifi](https://devforum.roblox.com/t/introducing-rowifi-2nd-gen-roblox-discord-verification-bot/648477/12).
  - RoLive (May 2021) — [DevForum RoLive](https://devforum.roblox.com/t/rolive-%E2%88%8E-a-roblox-game-group-stats-tracking-discord-bot/1237679).
  - ReAdmin (Jun 2024, promotional post with sign-up/Discord/docs links) — [DevForum ReAdmin](https://devforum.roblox.com/t/readmin-manage-your-games-staff-activity-more/3046977).
  - Technified (May 2026, 60 servers) — [DevForum Technified](https://devforum.roblox.com/t/technified-a-free-all-in-one-system-for-roblox-discord-communities/4639430).
  - Super Biz Analytics — [DevForum](https://devforum.roblox.com/t/super-biz-analytics-%E2%80%93-custom-events-product-insights/1771583).
  - Rolimon's game analytics — [DevForum](https://devforum.roblox.com/t/rolimons-game-analytics-free-statistics-for-roblox-games/491663).
- **YouTube / TikTok:** for ScriptMate, "the YouTube series itself pushed people to get the plugin", with TikToks and Shorts adding reach. Elttob relied on community discussion and separate personal and product Twitter accounts — [DevForum Plugin Pros](https://devforum.roblox.com/t/plugin-pros-a-creator-spotlight-roundtable-with-elttob-prepsure-and-jotslo/2937749).
- **YouTuber sponsorship cost:** a third-party estimate puts GnomeCode (Roblox dev YouTuber) at $57–$114 per video, with one detected sponsor (inferred, not confirmed) — [SponsorRadar](https://sponsorradar.com/channels/gnomecode). For games aimed at players (not tools), Naavik (2022) estimated about $20k per YouTuber promotion — [Naavik](https://naavik.co/digest/roblox-developer-unit-economics/).
- **Developer Discord communities:**
  - HiddenDevs: 287.5K members on its Discord listing, about 279K per the Hive Index — [Discord](https://discord.com/servers/hiddendevs-roblox-211228845771063296); [Hive Index](https://thehiveindex.com/communities/hiddendevs-roblox/).
  - RoDevs: 160,318 on its listing, but describes itself as "over 55k" (inconsistent) — [Discord](https://discord.com/servers/rodevs-roblox-developers-601117178896580608).
  - Roblox Developers: 86,014 — [Discord](https://discord.com/servers/roblox-developers-489424959270158356).
- **Bot directories:**
  - Top.gg and DiscordBotList listings carry Roblox bots, e.g. ERM 27,800 servers and Bloxlink 1.6M — [DiscordBotList ERM](https://discordbotlist.com/bots/erm); [DiscordBotList Bloxlink](https://discordbotlist.com/bots/bloxlink).
  - The Discord App Directory gives monetized apps a store page where users can buy without installing — [Discord docs](https://docs.discord.com/developers/platform/app-monetization).
- **Vertical beachhead:** ERM targets Emergency Response: Liberty County (ER:LC) server communities and reached 27,800 servers — [DiscordBotList ERM](https://discordbotlist.com/bots/erm).
- **Distribution via an existing integration:** Technified ships an optional in-game loader that "works with Adonis" (the popular free admin system), i.e. it rides on an admin-system install base — [DevForum Technified](https://devforum.roblox.com/t/technified-a-free-all-in-one-system-for-roblox-discord-communities/4639430).
- **RDC 2026:** 10–12 Sep 2026, San Jose, invite-only for eligible creators; no sponsor info found — [Roblox docs: RDC](https://create.roblox.com/docs/en-us/creator-programs/rdc); [DevForum Save the Date RDC26](https://devforum.roblox.com/t/save-the-date-rdc26/4556064); [Backyard Drunkard](https://backyarddrunkard.com/game-news/roblox-developer-conference-rdc-2026/).
- **Creator-influencer marketplaces:** an attempt (Social Seed) to connect devs with Roblox YouTubers/TikTokers had non-standard rates — [DevForum](https://devforum.roblox.com/t/marketplace-connecting-roblox-developers-to-roblox-youtubers/2798564).
- **SEO / content:** bot vendors (PeakBot, VibeBot, CommunityOne) publish "best Discord bots for Roblox servers 2026" and pricing-explainer articles that rank for these queries, which is evidence the SEO channel is contested by bot vendors — [PeakBot](https://peakbot.pro/blog/best-discord-bots-for-roblox-servers-2026); [VibeBot](https://www.vibebot.gg/blog/mee6-pricing-explained); [CommunityOne](https://blog.communityone.io/best-discord-bots/).

### Inferences
- The most evidence-backed sequence:
  1. Launch on DevForum Community Resources with a free tier and open docs/SDK.
  2. List on top.gg, DiscordBotList and the Discord App Directory.
  3. Seed in HiddenDevs/RoDevs and on X.
  4. Make tutorial-style YouTube/TikTok content ("how to run a promo-code event in your Roblox game") rather than buy ads.
- Because the paying segment is concentrated (the top few thousand developers), direct outreach to studios with live games above about 500 CCU will likely beat broad community marketing for Pro/Studio revenue. Reach them through their public Discord servers and community managers, using public CCU data to find them.
- A vertical beachhead (e.g. one genre such as roleplay/ER:LC, simulators, or games that run frequent codes and events) mirrors ERM's path. A partnership or loader with a free admin system (Adonis, HD Admin, Kohl's) mirrors Technified's.
- RDC is not a buyable channel. It is useful only for in-person networking if invited.

### Gaps
- No quantified case study (CAC, conversion rate, signups per DevForum post) for any Roblox dev tool.
- No data on the conversion of the Discord App Directory or top.gg into paid users for Roblox bots.
- No verified sponsorship rates for Roblox *developer-education* YouTubers beyond one third-party estimate.

---

## 5. Payment friction (minors, payment methods, VAT, chargebacks)

### Takeaway
The buyers who matter (studios and top developers) are mostly adults. Over 90% of the top 1,000 experiences by hours engaged were owned by 18+ developers in 2023, and Roblox puts the average top developer at about 25 years old. Developers under 18 are numerous in the long tail and cannot easily pay by card. USD-only pricing on the Creator Store drew "excludes minors" complaints. A merchant of record (about 5% + $0.50) or Discord Premium Apps (15%/30%) offloads VAT, fraud and chargebacks. Roblox's own rules show that chargeback risk in this audience is real.

### Cited Findings
- More than 90% of the top 1,000 experiences by hours engaged (2023) belonged to developers aged 18+. Roblox said the average age of top developers is about 25, and that "the overwhelming majority" of DevEx creators are over 18. It declined to say how many started before 18 — [PSU](https://www.psu.com/news/roblox-either-cant-defend-itself-on-questions-of-its-alleged-exploitation-of-child-labour-or-doesnt-want-to); [GameSpot](https://gamespot.com/articles/roblox-boss-talks-teens-making-money-on-the-game-disputes-exploitation-claims/1100-6522420/).
- User base among age-checked users: 27% are 18+, 38% are 13–17, 35% are under 13 (secondary). Roblox cautions that its estimates are extrapolated — [HostingAdvice](https://www.hostingadvice.com/studies/roblox-statistics/); [Roblox docs: user base](https://create.roblox.com/docs/en-us/production/roblox-user-base).
- Creator Store sellers must be 18+, or 13–17 with a guardian. They need 2-Step Verification, a Stripe-supported country (not Brazil, China, India or Russia), and an individual account, since group-owned assets can't be sold — [Roblox docs](https://create.roblox.com/docs/production/publishing/selling-on-the-creator-store).
- Forum users complained that the USD switch "cut out most small developers and most people under 18" (opinion) — [DevForum announcement thread](https://devforum.roblox.com/t/creator-store-buy-and-sell-plug-ins-with-real-world-currency/2923445).
- **Chargebacks:** on the Creator Store, refunds and chargebacks are deducted from the seller. Payouts can be frozen if an asset has a very high share of sales from accounts with a poor chargeback history — [Roblox docs](https://create.roblox.com/docs/production/publishing/selling-on-the-creator-store).
- **Discord Premium Apps:** Discord handles billing, fraud detection and receipts — [Discord docs](https://docs.discord.com/developers/platform/app-monetization). Buyers can be anywhere, but developer teams must be in the US, UK or EU — [Discord blog (Jun 2024)](https://discord.com/blog/feast-your-moniteyes-on-todays-exciting-developer-updates).
- **Merchants of record:** Paddle charges about 5% + 50¢ per transaction and handles sales tax/VAT in 200+ jurisdictions and chargebacks. Lemon Squeezy charges about 5% + 50¢ (+1.5% international per one source) and is owned by Stripe, which launched "Stripe Managed Payments" (MoR) in Jan 2026 per one blog. These are secondary sources — [Checkoutpage: Paddle pricing](https://checkoutpage.com/blog/paddle-pricing); [Rework: Paddle vs Lemon Squeezy](https://resources.rework.com/tools/billing-revenue/paddle-vs-lemon-squeezy); [alexcloudstar blog](https://alexcloudstar.com/md/blog/merchant-of-record-indie-saas-2026/).
- **Existing Roblox-bot billing rails:** Stripe (Melonly) — [Melonly docs](https://docs.melonly.xyz/docs/Guides/plus). Patreon (RoWifi, RBXBolt) — [alternative.me RoWifi](https://alternative.me/discord/bots/rowifi/commands); [DevForum RBXBolt](https://devforum.roblox.com/t/rbxbolt-roblox-group-management-solutions/859003).
- **Robux:** no sanctioned route. A forum warning says it may breach Roblox terms (unverified) — [DevForum](https://devforum.roblox.com/t/2520383).
- **Talent Hub payment friction:** freelancers report difficulty paying and getting paid, and no escrow — [DevForum](https://devforum.roblox.com/t/better-payment-method-for-robux-hopefully-on-the-talent-hub/2394229); [DevForum](https://devforum.roblox.com/t/payment-system-specifically-for-freelance-commissioners/1319821).

### Inferences
- Selling to the studio entity (Pro/Studio) through a merchant of record with card and PayPal avoids most minor-buyer issues and EU VAT/US sales-tax work. Adding Discord Premium Apps guild subscriptions captures impulse buys inside Discord and handles fraud and chargebacks.
- Teen solo developers in the long tail are a conversion risk: they have no card and parents can charge back. Mitigations: a generous Free tier, annual prepaid plans, and possibly parent-paid checkout. Robux checkout is not a safe substitute.
- Studios are often organised as Roblox groups, while billing identities are individuals. Plan for seat- and organisation-based billing with transferable ownership, as Bloxlink's transferable licence shows.

### Gaps
- No data on chargeback or fraud rates for Roblox-oriented Discord bots.
- The DevEx minimum age (reported in search summaries as 13) was not confirmed on a primary Roblox page.
- No primary source on Discord's minimum purchaser age for Premium Apps, or on parental controls for app subscriptions.
- The current Lemon Squeezy and Stripe Managed Payments fees were not verified on their official pages.

---

## 6. Recommended pricing structure (based on the evidence)

### Takeaway
The plan's shape (Free / Pro / Studio / Custom) is credible, but the price ladder should be tied to game scale (peak CCU and number of games) rather than to bot branding. The paid tiers should rest on LiveOps value (promo codes, scheduled events, live stats), with moderation features used as free hooks. Consider a cheaper entry tier near the $8–12 market anchor, and charge $99+ for multi-game, high-CCU studios.

### Cited Findings
- Market anchors for Roblox-community bots are $6–12 per server per month: Bloxlink $5.99/$9.99 (wiki, undated), Blox.report $7.99, MEE6 $11.99, ReAdmin $8+ — [Bloxlink FAQ](https://github.com/bloxlink/wiki/blob/master/bloxlink/faq.md); [Blox.report](https://blox.report/pricing); [VibeBot](https://www.vibebot.gg/blog/mee6-pricing-explained); [DevForum ReAdmin](https://devforum.roblox.com/t/readmin-manage-your-games-staff-activity-more/3046977).
- The CCU-based pricing precedent is ReAdmin's $8 + $0.0008/CCU — [DevForum ReAdmin](https://devforum.roblox.com/t/readmin-manage-your-games-staff-activity-more/3046977).
- The $99 developer-tool anchor is GameAnalytics Pro for indies — [GameAnalytics](https://gameanalytics.com/indie-program).
- Free competitors already cover bans and reports: Technified, Blox.report Free and the native Ban API — [DevForum Technified](https://devforum.roblox.com/t/technified-a-free-all-in-one-system-for-roblox-discord-communities/4639430); [Blox.report](https://blox.report/pricing); [Roblox docs](https://create.roblox.com/docs/cloud/reference/features/bans-and-blocks).
- The market uses trials for big games (Blox.report, 30 days), annual discounts (17% at Blox.report, about 65% at MEE6) and multi-licence discounts (Melonly, 4+) — [Blox.report](https://blox.report/pricing); [VibeBot](https://www.vibebot.gg/blog/mee6-pricing-explained); [Melonly docs](https://docs.melonly.xyz/docs/Guides/plus).
- Earnings are concentrated: the top 1,000 developers average $820k a year, against a $1,575 median for DevEx participants — [Roblox Economic Impact Report](https://about.roblox.com/newsroom/2025/09/roblox-annual-economic-impact-report).
- Discord Premium Apps: 15% fee on the first $1M, guild subscriptions, a price-parity requirement (2024) — [Discord blog](https://discord.com/blog/feast-your-moniteyes-on-todays-exciting-developer-updates).

### Inferences
These are recommendations, not evidence.
- **Free:** 1 game, live stats, basic in-game report -> Discord thread and basic bans, capped at 2–3 promo codes per month or similar. Free tools already offer bans and reports, so keeping them free removes an objection. Paywall depth (history, automation, multi-moderator workflows, audit logs) rather than existence.
- **Add an entry tier at about $9–12/mo (e.g. "Indie", up to about 500 peak CCU, 1 game)** to sit next to Bloxlink, Blox.report, MEE6 and ReAdmin. Without it, many 100–500 CCU hobby games will churn to free tools.
- **Pro at about $29/mo:** 1–3 games, up to about 2,000–5,000 peak CCU, unlimited promo codes, scheduled live events, advanced stats and alerts. That is about 0.3–1.3% of estimated earnings for a monetized 500–1,000 CCU game (section 3 table), so it is defensible on ROI if events and codes lift concurrency or revenue.
- **Studio at $99/mo:** 5+ games, higher CCU bands (e.g. up to 20–25K), team seats/roles, a white-label bot, API/webhooks and priority support. Present white-labeling as one of several benefits, since the market values a custom bot instance at about $10/mo.
- **Custom ($300+/mo):** top-100/top-1,000 studios (top-100 average is $6M/yr) with SLAs, a custom data-retention policy and dedicated hosting.
- **Price metric:** peak CCU band plus number of games. Roblox devs already think in CCU, it correlates with both revenue and Open Cloud/API load, and ReAdmin set a precedent. Avoid revenue share.
- **Packaging:** annual plans at about 2 months free; a 14–30 day Pro/Studio trial unlocked automatically for games above a CCU threshold (Blox.report-style); multi-game discounts.
- **Billing:** a merchant of record (Paddle/Stripe MoR) for web checkout. Optionally list guild subscriptions via Discord Premium Apps if the company is US/UK/EU-based, after checking the parity rule. No Robux.

### Gaps
- No direct price testing or survey data for this product category (Roblox LiveOps via Discord). The thresholds above (500 / 2–5K / 20–25K CCU) are judgement calls derived from the affordability arithmetic, not observed market data.
- No competitor found that monetizes promo codes or scheduled live events for Roblox games as a SaaS, so there is no direct price comparison for the core differentiator.
