/**
 * Tous les textes affichés par le bot, en anglais.
 * Règle : un titre, une ou deux lignes utiles, des boutons. Pas de sous-titre, pas d'info en double.
 */
export function num(n: number) {
  return new Intl.NumberFormat("en-US").format(n);
}

const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);

export const t = {
  // General
  cancel: "Cancel",
  refresh: "Refresh",
  profile: "Profile",
  by: (who: string) => `by ${who}`,
  notConnected: "Connect your game first with `/setup`.",
  noPermission: "You need the Manage Server permission for this.",
  noBanPermission: "You need the Ban Members permission for this.",
  somethingWrong: "Something went wrong.",
  tryAgain: "Try again in a moment. If it keeps failing, check the game connection in `/setup`.",
  expired: "This confirmation expired. Run the command again.",
  gone: "This doesn't exist anymore.",

  // Codes
  codeLiveTitle: (code: string) => `\`${code}\` is live`,
  codeEndedTitle: (code: string) => `\`${code}\` ended`,
  codeExpiredTitle: (code: string) => `\`${code}\` expired`,
  codeEnds: (at: string) => `ends ${at}`,
  codeNoExpiry: "no end date",
  codeUses: (n: string, count: number) => `${n} ${plural(count, "use", "uses")}`,
  codePosted: (ch: string) => `Posted in ${ch}`,
  codeNotPosted: (ch: string) => `Couldn't post in ${ch}. Check my permissions there.`,
  codeNoChannel: "Pick an announcement channel in `/setup` to post codes there.",
  codeForEveryone: (reward: string) => `**${reward}** for everyone`,
  codeRedeem: (code: string) => `Redeem in game with \`/code ${code}\``,
  codeEndedAt: (at: string) => `Ended ${at}`,
  codeCopy: "Copy code",
  codeEnd: "End code",
  codeListTitle: "Codes",
  codeListEmpty: "No active codes. Create one with `/code create`.",
  codeListEnded: (n: number, last: string, uses: string) => `${n} ended · last \`${last}\`, ${uses} uses`,
  codeExists: (code: string) => `Code \`${code}\` already exists.`,
  codeBadName: "Use 3 to 20 letters, digits, dashes or underscores.",
  codeBadDuration: "Write the duration like `48h`, `2d` or `30m`.",
  codeNotFound: (code: string) => `No active code named \`${code}\`.`,
  codeCard: { label: "Promo code", active: "Active", ended: "Ended", valid: (d: string) => `Valid ${d}`, noExpiry: "No end date" },

  // Events
  eventSchedule: "Schedule",
  eventStartNow: "Start now",
  eventCancel: "Cancel event",
  eventEndNow: "End now",
  eventScheduled: "Scheduled",
  eventLive: "Live",
  eventLiveNow: "Live now",
  eventEnded: "Ended",
  eventCancelled: "Cancelled",
  eventEndsIn: (rel: string) => `ends ${rel}`,
  eventEndedAt: (rel: string) => `Ended ${rel}`,
  eventBadWhen: "I couldn't read that date. Try `saturday 3pm` or `tomorrow 18:00`.",
  eventPast: "That time has already passed.",
  eventBadDuration: "Write the duration like `2h`, `90m` or `1d`.",
  eventCard: { label: "Live event", scheduled: "Scheduled", live: "Live", ended: "Ended", cancelled: "Cancelled", servers: "Every server" },

  // Stats
  statsTitle: "Live stats",
  statsWaiting: "Waiting for the first numbers from Roblox. They show up within a minute.",
  statsPanelPosted: (ch: string) => `Live stats posted in ${ch}.`,
  statsAlt: (n: string, game: string) => `${game}: ${n} players online`,
  statsCard: { title: "Live stats", online: "players online", peak: "Peak today", record: "Record", version: "Version", updated: "Updated", live: "Live", hours: "Last 24h" },

  // Reports
  reportTitle: (id: number, name: string) => `#${id} · ${name}`,
  reportBy: (name: string, at: string) => `reported by ${name} ${at}`,
  reportBan: "Ban",
  reportDismiss: "Dismiss",
  reportJoin: "Join server",
  reportBanned: (who: string, at: string) => `Banned by ${who} ${at}`,
  reportDismissed: (who: string, at: string) => `Dismissed by ${who} ${at}`,
  reportAlso: (name: string, reason: string) => `**${name}** also reported this player: ${reason}`,

  // Bans
  banConfirmTitle: (name: string) => `Ban ${name}?`,
  banPermanent: "Permanent",
  banAction: "Ban",
  banDoneTitle: (name: string) => `${name} banned`,
  unbanDoneTitle: (name: string) => `${name} unbanned`,
  unban: "Unban",
  banUnknownPlayer: (name: string) => `No Roblox player named \`${name}\`.`,
  banBadDuration: "Write the duration like `1d`, `7d` or `perm`.",
  banModalTitle: (name: string) => `Ban ${name}`.slice(0, 45),
  banModalDuration: "Duration",
  banModalDurationHint: "Like 1d, 7d, or perm for permanent.",
  banModalReason: "Reason shown to the player",
  banModalReasonHint: "Up to 400 characters.",

  // Setup
  setupTitle: "Setup",
  setupConnect: "**Connect your game**",
  setupConnected: (id: string) => `**Game connected** · \`${id}\``,
  setupConnectBtn: "Connect",
  setupChangeBtn: "Change",
  setupModule: "**Game module**",
  setupModuleDone: "**Game module** · installed",
  setupModuleBtn: "Get module",
  setupChannels: "**Channels**",
  setupAnnPh: "Announcements channel",
  setupStatsPh: "Live stats channel",
  setupReportsPh: "Reports channel",
  setupTzPh: "Time zone for events",
  setupChannelPerms: (ch: string, perms: string) => `I can't post in ${ch}. Give me these permissions there: ${perms}.`,
  perms: { view: "View Channel", send: "Send Messages", files: "Attach Files", threads: "Create Public Threads", threadSend: "Send Messages in Threads" },
  connectModalTitle: "Connect your game",
  connectUniverse: "Experience ID",
  connectUniverseHint: "On the Creator Dashboard, in the experience's URL.",
  connectKey: "Open Cloud API key",
  connectKeyHint: "Bans, messaging and data stores for this experience only.",
  moduleTitle: "Game module",
  moduleSteps: [
    "Add a **Script** to **ServerScriptService** and paste this file into it.",
    "Turn on **Allow HTTP Requests** in Game Settings › Security.",
    "**Publish** the game.",
  ],
  modulePrivate: "Keep this file private: it contains your server key.",
  moduleRotate: "New key",
  moduleNoUrl: "The bot has no public address yet.",
  moduleNoUrlHint: "Set PUBLIC_URL on the host, then try again.",
  errKeyInvalid: "Roblox refused this API key.",
  errKeyInvalidHint: "Copy the whole key again from the Creator Dashboard.",
  errKeyScope: "This key can't reach the experience.",
  errKeyScopeHint: "In the key's settings, add the experience to Messaging, Data stores and User restrictions, and allow the bot's IP address (or 0.0.0.0/0).",
  errUniverse: (id: string) => `Roblox can't find experience \`${id}\`.`,
  errUniverseHint: "Copy the ID from the experience's page on the Creator Dashboard.",
  errBadUniverse: "The experience ID is a number, like 1234567890.",

  // Server template
  templateTitle: "Server template",
  templateStylePh: "Channel name style",
  templateCreate: "Create channels",
  templateUpdate: "Update channels",
  templateDoneTitle: "Server ready",
  templateCreated: (n: number) => `${n} ${plural(n, "channel", "channels")} created`,
  templateRenamed: (n: number) => `${n} renamed`,
  templateRole: (role: string) => `${role} role added`,
  templateUpToDate: "Everything was already in place",
  templateWired: (ann: string, stats: string, reports: string) => `Codes and events post in ${ann} · stats in ${stats} · reports in ${reports}`,
  templateRenameLater: (n: number) => `${n} ${plural(n, "channel", "channels")} couldn't be renamed yet: Discord allows two renames per channel every 10 minutes.`,
  templateNeedsPerms: "I need the Manage Channels and Manage Roles permissions to build the server.",
  templateGrant: "Grant permissions",

  // Help
  helpTitle: "Commands",
  helpLines: [
    "`/template` Channels, roles and permissions, built for you",
    "`/code create` A promo code, live in game right away",
    "`/event create` An event that starts on schedule",
    "`/stats panel` Live player stats in a channel",
    "`/ban` `/unban` Bans in every server of the game",
    "`/setup` Connect your game and pick channels",
  ],
  helpSetup: "Open setup",
};

export type Strings = typeof t;
