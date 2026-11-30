/**
 * Enregistre les commandes slash auprès de Discord.
 *   npm run commands:register             → sur DEV_GUILD_ID s'il est défini (immédiat), sinon partout
 *   npm run commands:register -- --global → partout (jusqu'à une heure de propagation)
 */
import { REST, Routes } from "discord.js";
import { COMMANDS } from "../src/commands";
import { loadEnv } from "../src/env";

const env = loadEnv();
if (!env.DISCORD_TOKEN || !env.DISCORD_APP_ID) {
  console.error("DISCORD_TOKEN et DISCORD_APP_ID sont requis (.env).");
  process.exit(1);
}
const global = process.argv.includes("--global") || !env.DEV_GUILD_ID;
const route = global ? Routes.applicationCommands(env.DISCORD_APP_ID) : Routes.applicationGuildCommands(env.DISCORD_APP_ID, env.DEV_GUILD_ID!);
const rest = new REST().setToken(env.DISCORD_TOKEN);
const saved = (await rest.put(route, { body: COMMANDS })) as { name: string }[];
console.log(`${saved.length} commandes enregistrées ${global ? "partout" : `sur le serveur ${env.DEV_GUILD_ID}`} : ${saved.map((c) => `/${c.name}`).join(" ")}`);
