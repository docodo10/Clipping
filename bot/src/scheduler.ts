/**
 * Tâches de fond. Le jeu n'en dépend pas : il suit lui-même le programme des événements et l'échéance des codes.
 * Elles tiennent les messages Discord à jour (statut, compteurs, panneau de stats).
 */
import type { Client } from "discord.js";
import { allGuilds } from "./store";
import { expireCodes, refreshUses } from "./features/codes";
import { tickEvents } from "./features/events";
import { pollStats } from "./features/stats";

function every(ms: number, name: string, task: () => Promise<void>) {
  let busy = false;
  const run = async () => {
    if (busy) return;
    busy = true;
    try {
      await task();
    } catch (err) {
      console.error(`[${name}]`, err);
    } finally {
      busy = false;
    }
  };
  setTimeout(run, 5_000);
  return setInterval(run, ms);
}

/** Chaque serveur à son tour : une erreur chez l'un n'arrête pas les autres. */
const eachGuild = (name: string, task: (guildId: string) => Promise<void>) => async () => {
  for (const [guildId] of allGuilds()) await task(guildId).catch((err) => console.error(`[${name} ${guildId}]`, err));
};

export function startScheduler(client: Client) {
  every(
    15_000,
    "events",
    eachGuild("events", async (id) => {
      await tickEvents(client, id);
      await expireCodes(client, id);
    }),
  );
  every(60_000, "stats", () => pollStats(client));
  every(180_000, "uses", eachGuild("uses", (id) => refreshUses(client, id)));
}
