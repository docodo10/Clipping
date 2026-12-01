/**
 * Commandes slash, en anglais.
 * Réservées par défaut à « Manage Server » (codes, événements, stats, installation) et « Ban Members » (bans) ;
 * chaque serveur peut changer ça dans Server Settings › Integrations.
 */
import {
  ApplicationCommandOptionType as Opt,
  ApplicationCommandType,
  ApplicationIntegrationType,
  InteractionContextType,
  PermissionFlagsBits,
  type APIApplicationCommandBasicOption,
  type APIApplicationCommandSubcommandOption,
  type RESTPostAPIChatInputApplicationCommandsJSONBody,
} from "discord.js";

const str = (
  name: string,
  description: string,
  o: { required?: boolean; max?: number; min?: number; autocomplete?: boolean } = {},
): APIApplicationCommandBasicOption => ({
  type: Opt.String,
  name,
  description,
  required: o.required ?? false,
  max_length: o.max,
  min_length: o.min,
  autocomplete: o.autocomplete,
});

const sub = (name: string, description: string, options: APIApplicationCommandBasicOption[] = []): APIApplicationCommandSubcommandOption => ({
  type: Opt.Subcommand,
  name,
  description,
  options,
});

const choice = (name: string, description: string, choices: [string, string][], required = true): APIApplicationCommandBasicOption => ({
  type: Opt.String,
  name,
  description,
  required,
  choices: choices.map(([label, value]) => ({ name: label, value })),
});

const MANAGE = PermissionFlagsBits.ManageGuild.toString();
const BAN = PermissionFlagsBits.BanMembers.toString();
const KICK = PermissionFlagsBits.KickMembers.toString();

const base = (name: string, description: string, permissions: string | null) => ({
  type: ApplicationCommandType.ChatInput as const,
  name,
  description,
  default_member_permissions: permissions,
  contexts: [InteractionContextType.Guild],
  integration_types: [ApplicationIntegrationType.GuildInstall],
});

export const COMMANDS: RESTPostAPIChatInputApplicationCommandsJSONBody[] = [
  {
    ...base("code", "Promo codes for your game", MANAGE),
    options: [
      sub("create", "Create a code, live in game right away", [
        str("code", "What players type, like XMAS", { required: true, min: 3, max: 20 }),
        str("reward", "What each player gets, like 500 gems", { required: true, max: 60 }),
        str("duration", "How long it works, like 48h or 7d. Empty: no end", { max: 20 }),
      ]),
      sub("list", "Active and ended codes"),
      sub("end", "End a code now", [str("code", "The code to end", { required: true, max: 20, autocomplete: true })]),
    ],
  },
  {
    ...base("event", "Live events in every server", MANAGE),
    options: [
      sub("create", "Schedule an event, like Double XP on Saturday", [
        str("name", "Event name, like Double XP", { required: true, max: 40 }),
        str("when", "When it starts, like saturday 3pm or now", { required: true, max: 60 }),
        str("duration", "How long, like 2h. Default: 1h", { max: 20 }),
      ]),
    ],
  },
  {
    ...base("stats", "Live stats in a channel", MANAGE),
    options: [sub("panel", "Post the live stats panel")],
  },
  {
    ...base("ban", "Ban a player from every server of the game", BAN),
    options: [
      str("player", "Roblox username or user ID", { required: true, max: 40 }),
      str("duration", "Like 1d, 7d or perm", { required: true, max: 20 }),
      str("reason", "Shown to the player", { required: true, max: 400 }),
    ],
  },
  {
    ...base("unban", "Lift a ban", BAN),
    options: [str("player", "Roblox username or user ID", { required: true, max: 40, autocomplete: true })],
  },
  {
    ...base("kick", "Remove a player from the server they are in", KICK),
    options: [str("player", "Roblox username or user ID", { required: true, max: 40 }), str("reason", "Shown to the player", { max: 200 })],
  },
  {
    ...base("player", "Look up a Roblox player: account, reports, ban", BAN),
    options: [str("name", "Roblox username or user ID", { required: true, max: 40 })],
  },
  {
    ...base("announce", "Show a message to every player in every server", MANAGE),
    options: [str("message", "What players read on screen", { required: true, min: 2, max: 200 })],
  },
  { ...base("servers", "Live servers, players and versions", MANAGE) },
  {
    ...base("restart", "Move players to fresh servers on the latest version", MANAGE),
    options: [
      choice("servers", "Which servers to restart", [
        ["Outdated servers only", "old"],
        ["Every server", "all"],
      ]),
    ],
  },
  {
    ...base("config", "Live config your game reads, no update needed", MANAGE),
    options: [
      sub("set", "Set a key, live in every server", [
        str("key", "Like xp_multiplier", { required: true, max: 32, autocomplete: true }),
        str("value", "A number, on/off, or text", { required: true, max: 200 }),
      ]),
      sub("list", "Every key and its value"),
      sub("remove", "Remove a key", [str("key", "The key to remove", { required: true, max: 32, autocomplete: true })]),
    ],
  },
  { ...base("errors", "Script errors from your live servers", MANAGE) },
  { ...base("studio", "Pair Roblox Studio with this server", MANAGE) },
  { ...base("webhooks", "Roblox notifications: data deletion requests, subscriptions", MANAGE) },
  { ...base("status", "Check that everything works", MANAGE) },
  { ...base("audit", "Who did what: codes, events, bans, settings", MANAGE) },
  { ...base("setup", "Connect your game and pick channels", MANAGE) },
  { ...base("template", "Build the server for you: channels, roles and permissions", MANAGE) },
  { ...base("help", "How the bot works", null) },
];
