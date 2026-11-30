# Technical feasibility and platform risks: a Discord bot that controls live Roblox games through Open Cloud (as of 30 Nov 2026)

Scope: what Roblox Open Cloud, the Roblox engine and Discord provide for each planned feature (promo codes, scheduled events, live stats, reports to threads, bans from Discord, "Studio" white-label tier), the limits on each, and the platform and policy risks. Research done 30 Nov 2026. Most Roblox doc pages carry no "last updated" date, so the status (STABLE/BETA) is the label shown on the page at fetch time. Forum posts are user reports unless the notes say Roblox staff wrote them.

## 1. Which Roblox Open Cloud APIs enable each feature, and their limits?

### Takeaway
Everything the product needs has an official Open Cloud path: Messaging publish to live servers, Data Stores v2 (stable), Ordered Data Stores v2 (stable), Memory Stores (stable), User Restrictions/bans (endpoints labelled BETA), Analytics Query (BETA) and restart servers. Two gaps matter. MessagingService is best-effort, with a 1 KiB message limit. No official real-time "players online now" endpoint exists: the closest is the beta Analytics metric `PeakConcurrentPlayers` at one-minute granularity. Luau Execution can't touch live servers, because it runs in a separate headless server.

### Cited Findings
**Messaging Service API (events, instant pushes to all running servers)**
- Endpoint: `POST https://apis.roblox.com/cloud/v2/universes/{universe}:publishMessage`. Scope: `universe-messaging-service:publish`, available on API keys and on OAuth 2.0. A successful call returns HTTP 200 with an empty body. The API "can only target live game servers", and topics can currently only be defined in Studio. — [Messaging usage guide](https://create.roblox.com/docs/cloud/guides/usage-messaging.md)
- Limits are shared with the engine MessagingService, and "usage from both APIs is counted against the same limits":
  - Messages sent per game server: 600 + 240 × players per minute.
  - Messages received per topic: 40 + 80 × servers per minute.
  - Messages received for the whole game: 400 + 200 × servers per minute.
  - Subscriptions per server: 20 + 8 × players.
  - Subscribe requests per server: 240 per minute.
  - Topic size: 80 characters.
  - Message size: 1,024 characters (1 KiB).
  - Source: [Messaging usage guide](https://create.roblox.com/docs/cloud/guides/usage-messaging.md)
- The page says "Third-party app support through OAuth 2.0 is a beta feature that might be subject to changes". It gives no delivery guarantee (at-least-once, ordering, and so on). — [Messaging usage guide](https://create.roblox.com/docs/cloud/guides/usage-messaging.md)
- Older documentation and forum posts give different, lower limits, such as "150 + 60 × players". A Roblox staff reply said MessagingService limits are per universe and that placeId is not considered. — [DevForum: Enhanced MessagingService limits](https://devforum.roblox.com/t/enhanced-messagingservice-limits/2835576); [DevForum: limit per universe](https://devforum.roblox.com/t/messagingservice-limit-doesnt-apply-to-within-a-universe/848881/3)
- Reported problems (user reports):
  - Open Cloud publishing stays "forever exceeding" the allowed limit. — [DevForum thread 3608129](https://devforum.roblox.com/t/messagingservice-forever-exceeding-the-allowed-limit-when-using-open-cloud-publishing/3608129)
  - The API returns 200 even when a message is not delivered. — [DevForum: Announcing Messaging Service API for Open Cloud](https://devforum.roblox.com/t/announcing-messaging-service-api-for-open-cloud/1863229/14)
  - The effective payload is about 991 bytes for a string. This came from search-result snippets on [DevForum payload discussion](https://devforum.roblox.com/t/messagingservice-is-not-working/2645777?page=2) and was not verified.

**Data Stores v2, Ordered Data Stores, Memory Stores (promo codes, use counters, event schedules, records)**
- Open Cloud v2 Data Store entry endpoints are all STABLE: create (`POST .../data-stores/{id}/entries`), get, update (PATCH) and `:increment`. Scopes are `universe-datastores.objects:create/read/update`. The documented limit is "perApiKeyOwner: 1000000/minute", but "Data stores requests are subject to additional throttling limits." — [Storage reference](https://create.roblox.com/docs/cloud/reference/features/storage.md)
- Ordered Data Store v2 endpoints are all STABLE: list, create, get, update, delete and `:increment`. Scope: `universe.ordered-data-store.scope.entry:read/write`. — [Storage reference](https://create.roblox.com/docs/cloud/reference/features/storage.md)
- Memory Stores are exposed via Open Cloud and STABLE:
  - Sorted map items: list, create, get, update and delete, with scopes `memory-store.sorted-map:read/write`.
  - Queues: add, read and discard.
  - Source: [Storage reference](https://create.roblox.com/docs/cloud/reference/features/storage.md)
- Legacy v1 Open Cloud data store limits are per universe "regardless of the number of API keys used". They do not scale with player count ("Unlike the Engine API, these limits do not scale based on user count"):
  - Standard data store writes: 300 requests/min and 10 MB/min.
  - Standard data store reads: 300 requests/min and 20 MB/min.
  - Ordered data store reads: 300 requests/min. Ordered data store writes: 300 requests/min.
  - Source: [Data store throttling](https://create.roblox.com/docs/cloud/guides/data-stores/throttling.md)
- The game server and Open Cloud share a data store budget, so Open Cloud traffic can be throttled by in-experience usage, and the reverse. This is a search summary of Roblox's throttling and error-code docs. — [Data store error codes and limits](https://create.roblox.com/docs/cloud-services/data-stores/error-codes-and-limits); [Throttling](https://create.roblox.com/docs/cloud/guides/data-stores/throttling)
- Data Stores v2 Open Cloud APIs entered public beta in 2024 ([DevForum announcement](https://devforum.roblox.com/t/data-stores-v2-open-cloud-apis-are-now-in-public-beta/3075752)). The current reference labels them STABLE ([Storage reference](https://create.roblox.com/docs/cloud/reference/features/storage.md)).

**User Restrictions API (bans from Discord)**
- Seven endpoints, all labelled [BETA]:
  - Universe-level: `GET/PATCH /cloud/v2/universes/{universe_id}/user-restrictions[/{id}]` and `:listLogs`.
  - Place-level: `/cloud/v2/universes/{u}/places/{p}/user-restrictions`.
  - A universe-level ban applies to all places. `inherited` is true when a place-level restriction comes from the universe.
  - Source: [Bans and blocks reference](https://create.roblox.com/docs/cloud/reference/features/bans-and-blocks.md)
- Fields on `gameJoinRestriction`:
  - `active`.
  - `duration`: omit it for a permanent ban. Otherwise it runs from 1 to 315,576,000,000 seconds, in whole seconds.
  - `privateReason`: not shown to the user, up to 1,000 characters.
  - `displayReason`: shown to the user, up to 400 characters.
  - `excludeAltAccounts`: defaults to false, which means the ban propagates to alt accounts.
  - `:listLogs` records the moderator, which can be a Roblox user or a game server script.
  - Source: [Bans and blocks reference](https://create.roblox.com/docs/cloud/reference/features/bans-and-blocks.md)
- Scopes: `universe.user-restriction:read` and `universe.user-restriction:write`. Rate limits:
  - perApiKeyOwner: 150/s.
  - perOauth2Authorization: 30/s.
  - Get, List and ListLogs: 50 req/s per universe.
  - Update: 10 req/s per universe.
  - Update for the same user: 2 req/min per universe.
  - Source: [Bans and blocks reference](https://create.roblox.com/docs/cloud/reference/features/bans-and-blocks.md)
- Roblox's announcement says suspected alts are banned in real time. Unbanning the main account unbans its alts, but unbanning an alt unbans only that alt. — [DevForum: Introducing the Ban API and Alt Account Detection](https://devforum.roblox.com/t/introducing-the-ban-api-and-alt-account-detection/3039740)
- Developers report that alt detection rarely works, for example "out of the hundreds we've banned ... yet to see it work with a single alt account." — [Ban API thread](https://devforum.roblox.com/t/introducing-the-ban-api-and-alt-account-detection/3039740?page=25). Other threads report the Open Cloud API returning the wrong ban status. — [DevForum 4580795](https://devforum.roblox.com/t/opencloud-api-incorrectly-reports-player-ban-status/4580795); [DevForum 4820268](https://devforum.roblox.com/t/alt-account-game-bans-returning-no-active-restriction-via-api/4820268)

**Universes / restart servers**
- `POST /cloud/v2/universes/{universe_id}:restartServers` requires the `universe:write` scope. It works like the "Restart servers for updates" button, so it does nothing unless a new version has been published. — [DevForum: Open Cloud Universes API](https://devforum.roblox.com/t/open-cloud-universes-api/2865540?page=2); [Universe reference](https://create.roblox.com/docs/cloud/reference/Universe)
- Developers report silent failures, where the call returned success but servers did not restart. They also say there is no delay option: all servers restart immediately. — [DevForum: Universes API](https://devforum.roblox.com/t/open-cloud-universes-api/2865540); [Feature request 4225856](https://devforum.roblox.com/t/opencloud-api-restartuniverseservers-feature-request/4225856)

**Luau Execution API**
- Execution tasks run in a separate headless server: "A server launches, loads the place, and executes your code." Physics and place scripts do not run, and data-model changes are not persisted unless you call `SavePlaceAsync`. Scripts can call cloud-data APIs such as DataStores. — [Luau execution reference](https://create.roblox.com/docs/cloud/reference/features/luau-execution.md)
- All endpoints are [STABLE]. Limits:
  - Task creation: 5 per minute per API key owner.
  - At most 10 incomplete tasks per place.
  - Timeout: 5 minutes.
  - Scripts and return values: up to 4 MB each.
  - Scope: `universe.place.luau-execution-session:write`. Each endpoint's listed auth is API key only, so OAuth support is unclear.
  - Source: [Luau execution reference](https://create.roblox.com/docs/cloud/reference/features/luau-execution.md)
- It launched as a beta in September 2024. — [DevForum: [Beta] Open Cloud Engine API for Executing Luau](https://devforum.roblox.com/t/beta-open-cloud-engine-api-for-executing-luau/3172185)

**Analytics / live player counts**
- The Analytics Query API (`POST /analytics-query-api/v1/universes/{universeId}/metrics`) is marked beta. It needs the `universe.analytics:read` scope and is limited to 3,000/min per API key owner. Large queries run as long-running operations that you poll. — [Analytics guide](https://create.roblox.com/docs/cloud/guides/analytics.md); [Analytics reference](https://create.roblox.com/docs/cloud/reference/features/analytics.md)
- There is no metric called "CCU". The closest is `PeakConcurrentPlayers`, available at OneMinute, HalfHour, OneHour and OneDay granularity with 28 days of retention. Other metrics include DAU/MAU, Visits ("Sessions"), revenue and `TotalAbuseReports`. The page does not state data freshness or latency. — [Analytics metrics](https://create.roblox.com/docs/cloud/guides/analytics/metrics.md)
- A community workaround reads live CCU from the legacy web endpoint `games.roblox.com/v1/games?universeIds=` ("playing" field). It is not Open Cloud and not officially documented for this use. — [DevForum: concurrent/total players](https://devforum.roblox.com/t/need-help-finding-concurrenttotal-players-in-my-game/3672359)
- A community post says the Analytics Query API is "Live (Beta)". — [DevForum 4753664](https://devforum.roblox.com/t/open-cloud-analytics-query-api-is-live-beta-%E2%80%94-tested-documented-with-a-client/4753664)

**Notifications API (optional: announce events to players outside the game)**
- Experience notifications reach only users who are eligible and opted in. Each user can receive 1 notification per day per experience, and going over returns 429. Global throughput is not published; staff suggested keeping under 100 req/s. — [Experience notifications guide](https://create.roblox.com/docs/cloud/guides/experience-notifications.md); [DevForum: Introducing Experience Notifications](https://devforum.roblox.com/t/introducing-experience-notifications/2826474/125)

### Inferences
- **Promo codes:** store each code as a Data Store v2 entry with reward, expiry and max uses. Create codes with Open Cloud. Redemption and the use counter should be enforced in-game, with `UpdateAsync` on the data store or a Memory Store counter, so that the check and the decrement are atomic. Open Cloud `:increment` exists, but redemptions happen in-game. Publish a MessagingService message on creation so running servers drop their cached code list immediately. The first in-game lookup also works without that message, so delivery doesn't have to be guaranteed.
- **Scheduled events:** don't rely on a MessagingService publish at the start time alone, because delivery is best-effort, returns 200 even when lost, and servers that start later miss it. Persist the schedule (start and end timestamps) in a Data Store or Memory Store entry that servers read on startup and poll periodically. Use MessagingService only as a fast-path nudge.
- **Live stats:** Open Cloud gives no real-time "players online now". The most reliable design is for the in-game module to send a heartbeat to your backend through HttpService, with server id, player count and records, or to write to a Memory Store sorted map that the backend reads through Open Cloud. `PeakConcurrentPlayers` (beta, freshness unknown) can serve as a cross-check.
- **Luau Execution** is the wrong tool for live control: it runs off-line copies of the place, allows only 5 tasks per minute and has a 5-minute timeout.

### Gaps
- Exact Open Cloud v2 data store throttling numbers per universe. The throttling page covers only v1, and the error-codes page was not fully retrieved.
- Memory Store per-universe quotas when accessed through Open Cloud. Only the 1,000,000/min per-key figure was found.
- Which "per game server" send limit applies to a publish from Open Cloud, which has no server. The docs don't say.
- Developer Products and Subscriptions Open Cloud APIs were not researched for lack of time.
- Freshness of Analytics Query data.
- Whether Roblox offers an official Open Cloud endpoint that returns live CCU. None was found.

## 2. Authentication (API keys vs OAuth 2.0), app review, and Roblox terms on third-party tools, data and off-platform links

### Takeaway
A multi-tenant SaaS can work either with API keys that each creator generates and pastes in, or with a public OAuth 2.0 app. The OAuth app starts limited to 10 users and needs Roblox review: a demo video, a justification, scopes from a single category, and an ID-verified developer aged 13 or over. Roblox's April 2026 "Data Stewardship Principles" require official channels only (Open Cloud and the engine, not cookie APIs) and forbid user tracking and profile mining. Since early 2026, Discord invites and social links may not be shown inside experiences at all.

### Cited Findings
- **API key vs OAuth rate scoping:** API key limits "are shared across all API keys" of the same owner, which is a user or a group. OAuth limits apply per access token. — [Open Cloud rate limits](https://create.roblox.com/docs/cloud/reference/rate-limits)
- **OAuth private mode and review:**
  - A newly registered app "remains in private mode with a limit of 10 unique users". To go public you submit a review with a public demo video of at most 1 minute (starting signed out and showing the full authorization flow), HTTPS privacy and terms URLs, an App Category and a justification of the scopes.
  - Categories: Account Linking Tools, Creation & Productivity Tools, Analytics & Insights Tools, User Tools.
  - Scopes "must fall under a single app category listed in the Creator Third-Party App Policy". Roblox does not approve scopes for future functionality.
  - You can't edit the app while a review is pending. Once approved, the app cannot return to private mode.
  - Source: [OAuth 2.0 app registration](https://create.roblox.com/docs/cloud/auth/oauth2-registration.md)
- **Conflicting cap:** a feedback thread noted the docs once said 100 users in private mode while the in-app banner said 10. — [DevForum feedback](https://devforum.roblox.com/t/feedback-on-oauth-20-app-registration/3317410)
- **Eligibility and enforcement:** developers must be 13 or older and ID verified to register OAuth apps. Apps that violate the policy can get warnings or bans, and Roblox periodically re-checks approved apps. — [DevForum: [Public Beta] Building Your Applications with OAuth 2.0](https://devforum.roblox.com/t/public-beta-building-your-applications-with-oauth-20/2401354); [OAuth 2.0 overview](https://create.roblox.com/docs/cloud/auth/oauth2-overview.md)
- **OAuth went GA in 2023.** — [DevForum: Announcing general availability of Open Cloud OAuth 2.0](https://devforum.roblox.com/t/announcing-general-availability-of-open-cloud-oauth-20/2622212). Some feature pages, such as Messaging, still label third-party OAuth support as beta. — [Messaging usage guide](https://create.roblox.com/docs/cloud/guides/usage-messaging.md)
- **Data Stewardship Principles (DevForum, 15 April 2026):**
  - Cookie-based APIs are "officially for supporting Roblox website and application surface usage by humans only", and Roblox does "not recommend them for production". Most changes took effect on 4 May 2026.
  - "The official supported method of accessing data continues to be with Engine and Open Cloud APIs."
  - Planned policy: "Creators are not allowed to use data for user tracking", and "Creators are not allowed to mine and derive user profile data". This is described as an extension of the Third-Party App Policy.
  - Principle 2 is "Creators are responsible for the user data they collect."
  - Source: [DevForum 4579220](https://devforum.roblox.com/t/roblox-data-stewardship-principles-cookie-based-api-update/4579220)
- **Off-platform links (DevForum, 18 November 2025):**
  - "Early next year, we are prohibiting sharing or posting social media links/handles in experiences via the PolicyServiceAPI". `AllowedExternalLinkReferences` now returns an empty list.
  - "If you are displaying links inside a game in any other way, this is already prohibited by our Community Standards."
  - "Sending bug reports to an email address in-game has never been allowed."
  - Pointing players to "our social media links on our game's page" is allowed.
  - Source: [DevForum: Age Checks to Access Chat, Studio Team Create, and Links](https://devforum.roblox.com/t/age-checks-to-access-chat-studio-team-create-and-links-on-roblox/4079702)
- **Rules of Conduct:** "creating experiences solely to direct users off Roblox" is prohibited. — [Roblox Rules of Conduct](https://en.help.roblox.com/hc/en-us/articles/203313410-Roblox-Rules-of-Conduct)
- **Social links on experience and community pages:** they are visible only to age-checked users aged 16 and over, and only those users can add them (up to 3). — [Roblox Help: Social Media Links](https://en.help.roblox.com/hc/en-us/articles/360000910966-Social-Media-Links-for-Experiences-Communities), via search snippet because the page returned 403 to the fetch. A community guide dates the 16+ rule for community links to 8 August 2026. — [Cloudspress](https://www.cloudspress.com/how-to-add-social-links-to-a-community-on-roblox/)
- **In-game rewards for joining Discord:** no official ruling was found. DevForum users mostly read it as directing users off-platform, which is prohibited, and Roblox ties the Discord restriction to Discord's 13+ age minimum. — [DevForum: rewards for joining a Discord group](https://devforum.roblox.com/t/is-awarding-the-player-with-in-game-rewards-for-joinning-a-discord-group-allowed/1814996); [DevForum: Reminder Regarding Permissible Links](https://devforum.roblox.com/t/reminder-regarding-permissible-links/61736)

### Inferences
- **OAuth category conflict:** the creator-side scopes (messaging, data stores, user restrictions, analytics) probably fit "Creation & Productivity Tools" or "Analytics & Insights". If the bot also links Discord members to Roblox accounts, for example to verify the identity of reporters or banned users, that likely falls under "Account Linking Tools". Because scopes must sit in one category, this probably means two separate OAuth apps, each reviewed.
- **Fastest launch path:** use creator-generated API keys scoped to one universe, stored encrypted. Because API key quotas are shared per owner, each customer's quota is isolated, which suits multi-tenant use. The cost is a worse setup UX and responsibility for storing customers' secrets. OAuth is cleaner but gated by review, and some feature pages still call it beta.
- **Promo codes posted in Discord:** this is the product's main marketing value and a policy grey zone. Roblox now forbids showing Discord links or handles in-game and reads "rewards for joining Discord" as off-platform direction. Players under 16 can't even see the Discord link on the game page. Safer: also distribute codes on Roblox surfaces (game page description, in-game news board, Roblox community wall) and never mention Discord in the experience.
- **No Roblox cookie APIs:** avoid cookie APIs (for example username→userId lookups on users.roblox.com) and use Open Cloud equivalents wherever they exist, to comply with the data stewardship principles and avoid throttling.

### Gaps
- The full text of the "Creator Third-Party App Policy" help article was not retrieved, so prohibited uses, such as reselling or commercial SaaS on behalf of creators, are unconfirmed.
- No Roblox rule was found that explicitly allows or forbids a paid third-party service operating Open Cloud on creators' behalf. Nothing found prohibits it.
- OAuth refresh-token lifetime is not stated on the registration page.
- Whether Roblox auto-revokes leaked API keys, or offers IP allow-listing on keys, was not verified.
- Exact effective date of the 16+ social-links threshold: one DevForum announcement surfaced in search said "starting June 30", while Cloudspress says 8 August 2026. Neither was verified on an official dated page.

## 3. Rate limits and quotas that constrain a multi-tenant SaaS

### Takeaway
Roblox limits are mostly per universe, or per API-key owner and per OAuth token. That isolates tenants from each other, so one customer's traffic doesn't eat another's quota. The binding constraints are per universe: data store budgets shared with the game, MessagingService throughput that scales with servers and players, and 10 ban updates per second per universe. On Discord, one bot has a 50 req/s global limit (interaction responses exempt) plus per-route limits, and more can be requested.

### Cited Findings
- **Roblox:** API key limits are per owner (user or group) "regardless of where requests come from". OAuth limits are per access token. "Additional, undocumented limits may apply." Use the `x-ratelimit-*` headers and `retry-after`. — [Open Cloud rate limits](https://create.roblox.com/docs/cloud/reference/rate-limits)
- **Data stores:** Open Cloud v1 limits are per universe and don't scale with player count: 300 writes/min and 300 reads/min. — [Throttling](https://create.roblox.com/docs/cloud/guides/data-stores/throttling.md). The v2 reference shows 1,000,000/min per API key owner "subject to additional throttling limits". — [Storage reference](https://create.roblox.com/docs/cloud/reference/features/storage.md)
- **User restrictions:**
  - 150/s per key owner and 30/s per OAuth authorization.
  - Update: 10/s per universe.
  - Same user: 2/min per universe.
  - Source: [Bans and blocks reference](https://create.roblox.com/docs/cloud/reference/features/bans-and-blocks.md)
- **Other Roblox APIs:**
  - Luau Execution: 5 task creations per minute per key owner. — [Luau execution reference](https://create.roblox.com/docs/cloud/reference/features/luau-execution.md)
  - Analytics: 3,000/min per key owner. — [Analytics guide](https://create.roblox.com/docs/cloud/guides/analytics.md)
- **API Rate Limit Tuning (DevForum, 30 September 2026):** from 19 October 2026, cookie and unauthenticated web API limits were cut. Examples: users-api `/v1/users/` from 1,000 to 100 per second, and thumbnails from 10,000 to 100 per minute. "Open Cloud limits are not impacted." — [DevForum 4906160](https://devforum.roblox.com/t/api-update-api-rate-limit-tuning/4906160)
- **Discord global limit:** "All bots can make up to 50 requests per second". Interaction endpoints are "not bound to the bot's Global Rate Limit". IPs that send 10,000 invalid requests (401/403/429) in 10 minutes are temporarily restricted. High-volume bots can ask for higher limits at dis.gd/rate-limit. — [Discord rate limits](https://docs.discord.com/developers/topics/rate-limits.md)
- **Discord slash commands:**
  - 100 global CHAT_INPUT commands per app, plus 15 USER and 15 MESSAGE commands.
  - The same counts apply per guild.
  - 200 command creates per day per guild.
  - 25 options per command, 25 choices per option, one level of nesting.
  - `default_member_permissions` restricts who can use a command, for example admin-only.
  - Source: [Discord application commands](https://docs.discord.com/developers/interactions/application-commands.md)

### Inferences
- A shared bot serving many guilds needs a central queue with per-universe token buckets for Roblox and per-route buckets for Discord. Live stats every minute across hundreds of guilds will hit per-channel message limits before the 50 req/s global limit. Edit one pinned message instead of posting new ones.
- A white-label tier with one bot token per customer spreads the Discord global limit across apps. Using many apps specifically to get around limits would breach the Developer Policy (see section 5).
- Ban bursts, such as mass-banning exploiters after a raid, cap at 10 per second per universe, which is fine for moderation.

### Gaps
- Per-universe Memory Store request-unit quotas through Open Cloud.
- Discord per-route numbers are not published; they come back in the response headers at runtime.

## 4. In-game side: HttpService, in-game MessagingService, BanAsync, and Discord webhooks from Roblox

### Takeaway
The in-game module can send reports, heartbeats and stats to the SaaS backend through HttpService, with a limit of 500 requests per minute per game server. It should not post to Discord webhooks directly: Discord has blocked Roblox-origin webhook traffic in the past, and a direct webhook would expose the URL. In-game bans can use `Players:BanAsync`, which shares the same restriction model as the Open Cloud API.

### Cited Findings
- **HttpService:** in-game calls are limited to "500 HTTP requests per minute per Roblox game server". Open Cloud calls made from inside a game count toward this too. — [Open Cloud rate limits](https://create.roblox.com/docs/cloud/reference/rate-limits)
- **Discord webhook blocking:** many DevForum posts say Discord blocked webhook requests from Roblox game servers, blamed on webhook spam and reportedly matched on the Roblox user-agent. Webhooks worked in Studio but not live, and developers turned to proxies. Later posts disagree: one says requests are no longer blocked (95% success), while another says individual webhooks that break Discord's terms can still be blocked. No official Discord or Roblox statement was found. — [DevForum: Why we need a proxy for Discord webhooks](https://devforum.roblox.com/t/what-is-a-proxy-why-do-we-need-it-for-discord-webhooks-now/1499581); [DevForum: Discord Webhook Proxy](https://devforum.roblox.com/t/discord-webhook-proxy/1500688); [DevForum: Discord Integration guide](https://devforum.roblox.com/t/discord-integration-a-guide-on-using-discord-through-roblox-updated/47090?page=4)
- **In-game MessagingService:** same limits as Open Cloud and shared with it (see section 1). — [Messaging usage guide](https://create.roblox.com/docs/cloud/guides/usage-messaging.md)
- **Ban API:** in-game ban APIs (`Players:BanAsync`, `GetBanHistoryAsync`) and the Open Cloud User Restrictions API work on the same restrictions. Logs record whether the moderator was a user or a game server script. — [DevForum: Introducing the Ban API](https://devforum.roblox.com/t/introducing-the-ban-api-and-alt-account-detection/3039740); [Bans and blocks reference](https://create.roblox.com/docs/cloud/reference/features/bans-and-blocks.md)
- **In-game reporting rules:** Roblox says sending bug reports to an email address in-game "has never been allowed", and in-game links are prohibited. — [DevForum 4079702](https://devforum.roblox.com/t/age-checks-to-access-chat-studio-team-create-and-links-on-roblox/4079702)

### Inferences
- **Reports to threads:** the module sends report data (reporter id, target id, category, server id, optionally a recent chat excerpt) to the SaaS backend through HttpService with a per-game secret. The backend creates the Discord thread or forum post. No Discord URL or text should be shown in the in-game UI. The backend must authenticate game servers with a secret stored in server-only code, such as ServerScriptService and Secrets, never in the client, or anyone could forge reports.
- **Report text and privacy:** reports will contain user-generated text and usernames of minors. Exporting chat excerpts off-platform probably engages the data stewardship principles ("Creators are responsible for the user data they collect") and child-privacy law. Keep data to a minimum, set a retention period and publish a privacy policy.
- **Bans from Discord:** call Open Cloud PATCH user-restriction at the universe level with a `displayReason` and `privateReason`. To kick a banned player who is already online right away, also publish a MessagingService message so the module kicks them. Whether a ban kicks players who are already in a server was not verified (see Gaps).

### Gaps
- Whether an Open Cloud ban immediately removes a player already in a live server, or only blocks future joins, was not verified in the docs.
- No official, dated statement on whether Discord still blocks Roblox-origin webhook traffic in 2026.

## 5. Discord side: verification, intents, commands, monetization (Premium Apps), white-label bots, threads

### Takeaway
A slash-command-only bot needs no privileged intents. Since 10 June 2026, the privileged-intent review is triggered at 10,000 unique users, not 100 servers, and it is separate from app verification. Discord-native monetization (Premium Apps) requires a verified app, a team owner aged 18 or over, and a developer based in the US, EU or UK. White-label "one bot per customer" is common industry practice, with the customer creating the app and handing over its token, but no Discord policy clause explicitly covers it. The general bans on impersonation and on circumventing API limits apply.

### Cited Findings
- **Privileged intents:**
  - "As of June 10th, 2026" the privileged-intent threshold is based on unique users across servers: above 10,000, you must apply. Below it, you toggle intents on in the Developer Portal.
  - You have 90 days to apply after notification, and approved apps reapply every year.
  - The privileged intents are Guild Presences, Guild Members and Message Content.
  - Source: [Discord: privileged intent review](https://docs.discord.com/developers/gateway/getting-started-with-privileged-intent-review.md)
- Under the new model, app verification and the privileged-intent review are separated, and apps can keep joining servers while under review. Discord suggests using application commands instead of the Message Content intent. — [Discord: privileged intent review](https://docs.discord.com/developers/gateway/getting-started-with-privileged-intent-review)
- **Monetization eligibility:**
  - The app must be verified and owned by a team whose owner is 18 or over, with verified emails and 2FA.
  - It must use slash commands or have approval for Message Content.
  - It must link to its Terms of Service and Privacy Policy, and payouts go through Stripe.
  - Payout onboarding covers the US, EU and UK: "Premium Apps is not currently available outside of these regions".
  - You become eligible for payout after your first $100.
  - Source: [Discord: Enabling monetization](https://docs.discord.com/developers/monetization/enabling-monetization.md); [Discord Help: Premium Apps payouts](https://support-dev.discord.com/hc/articles/17299902720919)
- **Revenue share:** the current Discord page states no percentage. A 2022 report said Discord takes 10%, which may be out of date. — [TechCrunch 2022](https://techcrunch.com/2022/12/01/discord-opens-up-paid-subscriptions-so-servers-can-sell-premium-perks)
- **Developer Policy:** developers agree not to circumvent documented API limits, and going beyond them needs Discord's written consent. Developers whose apps were removed "may not recreate the same or substantially similar Applications". Impersonating other applications or Discord partners is prohibited. Every app must have a privacy policy. The version found is effective 8 July 2024 and was not fully re-fetched, because the live page returned 403. — [Discord Developer Policy](https://support-dev.discord.com/hc/articles/8563934450327); [Developer Policy (GitHub mirror)](https://raw.githubusercontent.com/discord/discord-api-docs/48d3c2d324796d8236355262ace3b22c1d29acb0/docs/policies_and_agreements/Developer_Policy.md); [Discord Developer Terms](https://support-dev.discord.com/hc/articles/8562894815383)
- **White-label in practice:** established bots offer white-label bots where the customer creates their own application in the Developer Portal and submits its token to the operator's dashboard. — [Tickets bot whitelabel guide](https://docs.ticketsbot.net/premium/whitelabel-setup-guide); [InHouseQueue white-label docs](https://docs.inhousequeue.xyz/docs/premium/create-white-label-bot); [Guild Butler](https://guild-butler.com/features/dashboard/)
- **Discord age assurance:** teen-by-default settings were announced globally in February 2026. — [Discord press release](https://discord.com/press-releases/discord-launches-teen-by-default-settings-globally); [TechCrunch, 9 Feb 2026](https://techcrunch.com/2026/02/09/discord-to-roll-out-age-verification-next-month-for-full-access-to-its-platform/). Reports of the rollout timing conflict: one says global checks began 22 September, while others say it was delayed to the second half of 2026. — [TNW](https://thenextweb.com/news/discord-global-age-checks-teen-default). Discord's developer note says it does not expect developers to need to take any action. — [Discord dev support: Age Assurance Changes](https://support-dev.discord.com/hc/en-us/articles/38338398970263-Upcoming-Discord-Age-Assurance-Changes-What-You-Need-To-Know)

### Inferences
- **Shared bot:** stats posting, report threads and slash commands need no privileged intents. Thread and forum-post creation uses standard REST endpoints. Mapping Discord moderators to Roblox accounts doesn't need Guild Members either if it is handled through your own account-link flow.
- **"Studio" tier:**
  - With customer-owned apps, the customer is the Discord developer of record. Their app stays well under 100 servers and 10,000 users, so it needs no verification or intent review.
  - Each customer bot is its own gateway connection and token, which adds operational load: sharding, token rotation, and outages when a customer resets their token.
  - Discord-native Premium Apps SKUs can't be sold through a customer-owned app on your behalf, so the Studio tier has to be billed off-Discord (Stripe on your website).
  - Each white-label app needs its own privacy policy and terms URLs. The customer must not impersonate other apps or Roblox.
- **Premium Apps for the main bot** are available only if the company is based in the US, EU or UK. A French or EU company qualifies. Otherwise, bill on your website.
- **Roblox branding:** on the Roblox side, players never see which API key or OAuth app performed an action, so white-label is mostly a Discord-side concern. Do not use the Roblox logo or name in a way that implies endorsement. This is inferred from general trademark practice and wasn't researched.

### Gaps
- Whether app verification is still required at 100 servers after the June 2026 change: the 2026 page doesn't say, and the help article returned 403.
- Discord's current revenue share for Premium Apps.
- No official Discord statement on white-label bots, and no limit found on how many apps a developer or team may create. A third-party claim of "75 applications per team" could not be verified.
- How Discord's age assurance affects bot visibility in age-restricted channels.

## 6. Known incidents and policy changes that could break the product

### Takeaway
The biggest risks come from policy, not APIs:
1. Roblox's steady tightening of anything that directs minors to Discord: links banned in-game from early 2026, social links 16+ only, chat age checks.
2. The data-stewardship push against unofficial cookie APIs and against tracking or mining user data.
3. Beta labels and reliability issues on the exact APIs used: bans BETA, Messaging returning 200 without delivery, alt detection.

Open Cloud itself has been expanding, not shrinking.

### Cited Findings
- **Chat age check:** live globally from 7 January 2026. Without it, users can't use chat, and age-checked users chat only within similar age bands. — [DevForum: Age Check Requirement to Chat Now Live Globally](https://devforum.roblox.com/t/age-check-requirement-to-chat-now-live-globally/4226101/print); [Roblox newsroom, Nov 2025](https://corp.roblox.com/newsroom/2025/11/roblox-requires-age-checks-limits-minor-and-adult-chat)
- **Links:** in-experience social links and handles prohibited from early 2026, and social links on Roblox pages limited first to 13+ age-checked users, later to 16+. — [DevForum 4079702](https://devforum.roblox.com/t/age-checks-to-access-chat-studio-team-create-and-links-on-roblox/4079702); [Roblox Help: Social Media Links](https://en.help.roblox.com/hc/en-us/articles/360000910966-Social-Media-Links-for-Experiences-Communities)
- **Cookie APIs:** the 15 April 2026 Data Stewardship update reduced cookie API access from 4 May 2026, and the 30 September 2026 rate limit tuning cut further from 19 October 2026. Open Cloud is unaffected, and Roblox plans "additional Open Cloud capabilities" later in 2026. — [DevForum 4579220](https://devforum.roblox.com/t/roblox-data-stewardship-principles-cookie-based-api-update/4579220); [DevForum 4906160](https://devforum.roblox.com/t/api-update-api-rate-limit-tuning/4906160)
- **Ban API reliability:** forum reports of alt detection not working and the API reporting the wrong ban status. — [DevForum 3039740 p.25](https://devforum.roblox.com/t/introducing-the-ban-api-and-alt-account-detection/3039740?page=25); [DevForum 4580795](https://devforum.roblox.com/t/opencloud-api-incorrectly-reports-player-ban-status/4580795)
- **MessagingService over Open Cloud:** "forever exceeding" the limit, and 200 OK without delivery. — [DevForum 3608129](https://devforum.roblox.com/t/messagingservice-forever-exceeding-the-allowed-limit-when-using-open-cloud-publishing/3608129); [DevForum 1863229/14](https://devforum.roblox.com/t/announcing-messaging-service-api-for-open-cloud/1863229/14)
- **Luau Execution beta:** Roblox planned to remove the `luau-execution-session:write` scope from existing keys unless owners opted out, which shows scopes can be withdrawn. — [DevForum: Luau Execution beta](https://devforum.roblox.com/t/beta-open-cloud-engine-api-for-executing-luau/3172185)
- **Historical:** Discord blocked Roblox-origin webhook traffic around 2021. — [DevForum 1499581](https://devforum.roblox.com/t/what-is-a-proxy-why-do-we-need-it-for-discord-webhooks-now/1499581)
- **Discord age assurance (2026):** see section 5. Discord's minimum age is 13, which is part of why Roblox restricts Discord links. — [DevForum: Reminder Regarding Permissible Links](https://devforum.roblox.com/t/reminder-regarding-permissible-links/61736)

### Inferences
- **Marketing risk:** the product's pitch ("drive players to your Discord") rubs against Roblox's direction of travel. Position it as "operate your game from your team's Discord" (staff tooling: moderation, live-ops, stats) rather than as "grow your Discord from your game", and never put Discord prompts in the in-game module.
- **Minors as end users:** players who report, redeem codes or get banned are often under 13. The bot should never need a player's Discord account. Any Roblox↔Discord account linking for players needs 13+ on Discord, and probably the Account Linking OAuth category on Roblox.
- **Platform dependence:** APIs labelled BETA (User Restrictions, Analytics Query, OAuth on some features) can change, so build an abstraction layer and keep an in-game fallback (`BanAsync` through MessagingService or a Data Store flag).

### Gaps
- Press coverage of Roblox lawsuits and regulatory actions on child safety in 2025–2026, and their effect on third-party tools, was not researched in depth.
- No incident was found of Discord banning Roblox-related bots as a category.
- COPPA, GDPR-K and the EU DSA as they apply to a SaaS processing minors' usernames and report text were not researched. Legal review is recommended.

## 7. Overall verdict per feature

### Takeaway
All five core features can be built on official APIs today, three of them with workarounds. Policy risk is highest for promo codes distributed through Discord and for player reports, because of minors' data. White-label is feasible on Discord by operational convention, not by explicit policy.

### Cited Findings
- **/code create (promo codes, use counter):** feasible today. Data Store v2 and Memory Store via Open Cloud are STABLE ([Storage reference](https://create.roblox.com/docs/cloud/reference/features/storage.md)), and MessagingService handles instant cache invalidation ([Messaging guide](https://create.roblox.com/docs/cloud/guides/usage-messaging.md)). Policy risk: "rewards for joining Discord" is read as directing users off-platform, and in-game Discord mentions are prohibited ([DevForum 4079702](https://devforum.roblox.com/t/age-checks-to-access-chat-studio-team-create-and-links-on-roblox/4079702); [DevForum 1814996](https://devforum.roblox.com/t/is-awarding-the-player-with-in-game-rewards-for-joinning-a-discord-group-allowed/1814996)).
- **/event (scheduled events in all servers):** feasible with a workaround. Messaging is best-effort and limited to 1 KiB, so persist the schedule in a Data Store or Memory Store and use Messaging as a nudge. — [Messaging guide](https://create.roblox.com/docs/cloud/guides/usage-messaging.md); [DevForum 1863229/14](https://devforum.roblox.com/t/announcing-messaging-service-api-for-open-cloud/1863229/14)
- **Live stats:** feasible with a workaround.
  - No real-time CCU endpoint in Open Cloud. `PeakConcurrentPlayers` is beta at one-minute granularity with unknown freshness. — [Analytics metrics](https://create.roblox.com/docs/cloud/guides/analytics/metrics.md)
  - Use module heartbeats through HttpService (500 req/min per server). — [Rate limits](https://create.roblox.com/docs/cloud/reference/rate-limits)
  - The legacy `games.roblox.com` count is unofficial. — [DevForum 3672359](https://devforum.roblox.com/t/need-help-finding-concurrenttotal-players-in-my-game/3672359)
- **Reports → Discord threads:** feasible today through the module, HttpService and the SaaS backend, then Discord REST. Avoid direct webhooks from Roblox. — [DevForum 1499581](https://devforum.roblox.com/t/what-is-a-proxy-why-do-we-need-it-for-discord-webhooks-now/1499581). Privacy and minor-data risk: [DevForum 4579220](https://devforum.roblox.com/t/roblox-data-stewardship-principles-cookie-based-api-update/4579220)
- **/ban from Discord:** feasible today through the User Restrictions API. It is labelled BETA, works at universe or place scope, supports temporary or permanent bans with private and displayed reasons, and propagates to alts by default, though reportedly unreliably. Limits are 10 updates/s per universe and 2/min per user. — [Bans and blocks reference](https://create.roblox.com/docs/cloud/reference/features/bans-and-blocks.md)
- **"Studio" white-label tier:** feasible with a workaround, following the industry pattern of customer-created apps and tokens. — [Tickets bot whitelabel](https://docs.ticketsbot.net/premium/whitelabel-setup-guide). Not billable through Discord Premium Apps, and no explicit Discord policy covers it. — [Discord monetization](https://docs.discord.com/developers/monetization/enabling-monetization.md)
- **Blocked:** nothing in scope. Luau Execution can't drive live servers ([Luau execution reference](https://create.roblox.com/docs/cloud/reference/features/luau-execution.md)), and restart-servers only works after a new publish ([DevForum 2865540](https://devforum.roblox.com/t/open-cloud-universes-api/2865540?page=2)), so "live control" has to go through Messaging plus the module.

### Inferences
- **Recommended v1 architecture:**
  - Creator-generated, universe-scoped Open Cloud API keys (fast start, isolated quotas), or a reviewed OAuth app in the "Creation & Productivity" category.
  - The in-game module handles cache invalidation, events, kicks, heartbeats and reports.
  - The backend is the only component that talks to Discord.
  - Zero Discord mentions in-game.
- **Two items to validate with Roblox before launch:**
  1. Whether a paid third-party service may operate Open Cloud for creators under the Creator Third-Party App Policy.
  2. Whether codes distributed primarily in Discord comply with the off-platform rules.

### Gaps
- Not verified: whether an Open Cloud ban kicks players already in a live server, the exact v2 data store and Memory Store per-universe quotas, current Discord app-verification rules after June 2026, and Discord's Premium Apps fee.
