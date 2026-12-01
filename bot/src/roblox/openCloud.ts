/**
 * Client Roblox Open Cloud, réduit à ce dont le bot a besoin.
 * Clés API créées par le studio sur le Creator Dashboard, limitées à son expérience.
 * Références : create.roblox.com/docs/cloud (messaging, data stores v2, user restrictions).
 */
const BASE = "https://apis.roblox.com";

/** Noms partagés avec le module en jeu (roblox/LiveOps.server.luau). Neutres : ils ne dépendent pas du nom du produit. */
export const GAME = {
  codesStore: "LiveOps_Codes",
  codeUsesStore: "LiveOps_CodeUses",
  eventsStore: "LiveOps_Events",
  metaStore: "LiveOps_Meta",
  scheduleEntry: "schedule",
  codesTopic: "liveops.codes",
  eventsTopic: "liveops.events",
  pingTopic: "liveops.ping",
  /** Ordres immédiats : annonce, expulsion, redémarrage, relecture de la configuration */
  controlTopic: "liveops.control",
  configStore: "LiveOps_Config",
  configEntry: "values",
} as const;

export class OpenCloudError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

async function call<T>(apiKey: string, method: string, path: string, body?: unknown): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: { "x-api-key": apiKey, "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(10_000),
  });
  const text = await res.text();
  if (!res.ok) throw new OpenCloudError(res.status, `Open Cloud ${method} ${path} → ${res.status} ${text.slice(0, 300)}`);
  return (text ? JSON.parse(text) : undefined) as T;
}

const seg = encodeURIComponent;

export function openCloud(universeId: string, apiKey: string) {
  const u = seg(universeId);
  return {
    /** Nom de l'expérience (sert aussi à vérifier la clé). */
    async universe() {
      return call<{ displayName?: string }>(apiKey, "GET", `/cloud/v2/universes/${u}`);
    },
    /** Message vers tous les serveurs en ligne. Sans garantie de livraison : le module relit aussi les data stores. */
    async publish(topic: string, message: Record<string, unknown>) {
      const data = JSON.stringify(message);
      if (data.length > 1000) throw new Error("Message trop long pour MessagingService (1 Ko)");
      await call(apiKey, "POST", `/cloud/v2/universes/${u}:publishMessage`, { topic, message: data });
    },
    /** Crée ou remplace une entrée de data store. */
    async setEntry(store: string, entry: string, value: unknown) {
      await call(apiKey, "PATCH", `/cloud/v2/universes/${u}/data-stores/${seg(store)}/entries/${seg(entry)}?allowMissing=true`, { value });
    },
    async getEntry<T>(store: string, entry: string): Promise<T | undefined> {
      try {
        return (await call<{ value?: T }>(apiKey, "GET", `/cloud/v2/universes/${u}/data-stores/${seg(store)}/entries/${seg(entry)}`)).value;
      } catch (err) {
        if (err instanceof OpenCloudError && err.status === 404) return undefined;
        throw err;
      }
    },
    /** La clé peut-elle bannir ? (lecture d'une restriction : 200 ou 404 si oui, 403 sinon) */
    async canRestrict() {
      try {
        await call(apiKey, "GET", `/cloud/v2/universes/${u}/user-restrictions/1`);
        return true;
      } catch (err) {
        if (err instanceof OpenCloudError && err.status === 404) return true;
        if (err instanceof OpenCloudError && (err.status === 401 || err.status === 403)) return false;
        throw err;
      }
    },
    /** Ban ou déban dans toute l'expérience. durationSec null : définitif. */
    async restrict(userId: number, r: { active: boolean; durationSec?: number | null; displayReason?: string; privateReason?: string }) {
      await call(apiKey, "PATCH", `/cloud/v2/universes/${u}/user-restrictions/${seg(String(userId))}?updateMask=gameJoinRestriction`, {
        gameJoinRestriction: {
          active: r.active,
          duration: r.active && r.durationSec ? `${r.durationSec}s` : undefined,
          displayReason: r.displayReason?.slice(0, 400),
          privateReason: r.privateReason?.slice(0, 1000),
          excludeAltAccounts: false,
        },
      });
    },
  };
}

/** Pseudo Roblox → identifiant (ou identifiant → pseudo), par l'API publique des utilisateurs. */
export async function lookupPlayer(input: string): Promise<{ id: number; name: string } | null> {
  const value = input.trim();
  const opts = { signal: AbortSignal.timeout(8000) };
  if (/^\d{1,20}$/.test(value)) {
    const res = await fetch(`https://users.roblox.com/v1/users/${value}`, opts);
    if (!res.ok) return null;
    const j = (await res.json()) as { id: number; name: string };
    return { id: j.id, name: j.name };
  }
  const res = await fetch("https://users.roblox.com/v1/usernames/users", {
    ...opts,
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ usernames: [value], excludeBannedUsers: false }),
  });
  if (!res.ok) return null;
  const j = (await res.json()) as { data?: { id: number; name: string }[] };
  return j.data?.[0] ? { id: j.data[0].id, name: j.data[0].name } : null;
}

export type PublicGame = { id: number; rootPlaceId: number; name: string; playing: number; updated: string };

/** Nom, joueurs connectés et date de mise à jour de plusieurs expériences, par l'API publique (sans clé). */
export async function publicGames(universeIds: string[]): Promise<Map<string, PublicGame>> {
  const out = new Map<string, PublicGame>();
  for (let i = 0; i < universeIds.length; i += 50) {
    const batch = universeIds.slice(i, i + 50);
    const res = await fetch(`https://games.roblox.com/v1/games?universeIds=${batch.map(seg).join(",")}`, { signal: AbortSignal.timeout(10_000) });
    if (!res.ok) throw new Error(`games.roblox.com → ${res.status}`);
    const j = (await res.json()) as { data?: PublicGame[] };
    for (const game of j.data ?? []) out.set(String(game.id), game);
  }
  return out;
}

export type PlayerProfile = { id: number; name: string; displayName?: string; created?: string; isBanned?: boolean; avatar?: string };

/** Fiche publique d'un joueur : date de création du compte, compte fermé par Roblox, portrait. */
export async function playerProfile(player: { id: number; name: string }): Promise<PlayerProfile> {
  const opts = { signal: AbortSignal.timeout(8000) };
  const [user, thumb] = await Promise.all([
    fetch(`https://users.roblox.com/v1/users/${player.id}`, opts)
      .then((r) => (r.ok ? (r.json() as Promise<Partial<PlayerProfile>>) : null))
      .catch(() => null),
    fetch(`https://thumbnails.roblox.com/v1/users/avatar-headshot?userIds=${player.id}&size=150x150&format=Png`, opts)
      .then((r) => (r.ok ? (r.json() as Promise<{ data?: { imageUrl?: string; state?: string }[] }>) : null))
      .catch(() => null),
  ]);
  const avatar = thumb?.data?.[0]?.state === "Completed" ? thumb.data[0].imageUrl : undefined;
  return {
    id: player.id,
    name: user?.name ?? player.name,
    displayName: user?.displayName,
    created: user?.created,
    isBanned: user?.isBanned,
    avatar: avatar && /^https:\/\/[a-z0-9.-]+\.rbxcdn\.com\//.test(avatar) ? avatar : undefined,
  };
}

/** Identifiant de lieu (celui des liens roblox.com/games/…) → identifiant d'expérience. API publique, sans clé. */
export async function placeToUniverse(placeId: string): Promise<string | null> {
  const res = await fetch(`https://apis.roblox.com/universes/v1/places/${encodeURIComponent(placeId)}/universe`, { signal: AbortSignal.timeout(8000) });
  if (!res.ok) return null;
  const j = (await res.json()) as { universeId?: number | null };
  return j.universeId ? String(j.universeId) : null;
}
