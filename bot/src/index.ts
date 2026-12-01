/**
 * Démarrage : variables d'environnement, stockage, emojis, puis connexion à Discord et serveur HTTP.
 *   npm run dev     → relance à chaque modification
 *   npm start       → production
 */
import { Client, Events, GatewayIntentBits, type ApplicationCommand } from "discord.js";
import { COMMANDS } from "./commands";
import { setCommandIds } from "./ui/commands";
import { botSecret, extKey, loadEnv } from "./env";
import { startApi } from "./api";
import { handleInteraction } from "./interactions";
import { welcome } from "./features/setup";
import { initCrypto } from "./lib/crypto";
import { startHttp } from "./http";
import { startScheduler } from "./scheduler";
import { flushStore, loadStore } from "./store";
import { loadEmojiIds } from "./ui/emoji";

const env = loadEnv();
if (!env.DISCORD_TOKEN || !env.DISCORD_APP_ID) {
  console.error("Il manque DISCORD_TOKEN (portail développeur Discord › Bot › Reset Token) : ajoutez-le aux variables de l'hébergeur ou à .env.");
  process.exit(1);
}

const secret = botSecret(env);
if (secret.created) console.log("BOT_SECRET créé et gardé dans le dossier des données (bot-secret). Gardez ce dossier : il déchiffre les clés des jeux.");
initCrypto(secret.secret);
const configured = loadStore();
const emojis = loadEmojiIds(env.DISCORD_APP_ID!);
if (!emojis) console.warn("Emojis pas encore envoyés : lancez `npm run emojis:sync`. L'interface s'affiche sans icônes en attendant.");
if (!env.PUBLIC_URL) console.warn("PUBLIC_URL absent : signalements, /servers, /errors et le plugin Studio restent éteints (le reste marche).");

// Le bot n'a besoin que des événements de serveur : pas de lecture des messages.
const client = new Client({
  intents: [GatewayIntentBits.Guilds],
  rest: {
    // Discord limite les renommages de salon (2 par 10 minutes) : plutôt que d'attendre, on renonce et on le dit.
    rejectOnRateLimit: (limit) => limit.method === "PATCH" && limit.route === "/channels/:id" && Math.max(limit.timeToReset, limit.sublimitTimeout) > 15_000,
  },
});

/** Empreinte d'une commande : nom, description et options. Sert à ne renvoyer la liste à Discord que si elle a changé. */
const sig = (c: { name: string; description: string; options?: unknown }) => JSON.stringify([c.name, c.description, (c.options as { name: string }[] | undefined)?.map((o) => o.name) ?? []]);

client.once(Events.ClientReady, async (c) => {
  console.log(`Connecté : ${c.user.tag} · ${c.guilds.cache.size} serveur(s) · ${configured} configuré(s) · ${emojis} emojis`);
  startScheduler(c);
  // Après un déploiement, les commandes slash suivent le code toutes seules (Discord ne reçoit la liste que si elle a changé).
  try {
    const live = await c.application.commands.fetch();
    const have = new Set([...live.values()].map((cmd: ApplicationCommand) => sig({ name: cmd.name, description: cmd.description, options: cmd.options })));
    const want = COMMANDS.map((cmd) => sig({ name: cmd.name, description: cmd.description ?? "", options: cmd.options }));
    if (want.length !== have.size || want.some((s) => !have.has(s))) {
      setCommandIds((await c.application.commands.set(COMMANDS)).values());
      console.log(`Commandes slash mises à jour : ${COMMANDS.length}`);
    } else setCommandIds(live.values());
  } catch (err) {
    console.warn("Synchronisation des commandes impossible :", (err as Error).message);
  }
});
client.on(Events.InteractionCreate, (i) => void handleInteraction(i));
client.on(Events.GuildCreate, (server) => void welcome(server).catch((err) => console.warn("Bienvenue impossible :", (err as Error).message)));
client.on(Events.Error, (err) => console.error("Discord :", err));

startHttp(client, Number(env.HTTP_PORT) || Number(process.env.PORT) || 8080);
// API d'extensions pour vos scripts (Python, Rust…), sur 127.0.0.1 seulement. Voir sdk/README.md.
if (env.API_PORT !== "off") startApi(client, Number(env.API_PORT) || 8081, extKey(env));

const stop = () => {
  flushStore();
  void client.destroy();
  process.exit(0);
};
process.on("SIGINT", stop);
process.on("SIGTERM", stop);

await client.login(env.DISCORD_TOKEN);
