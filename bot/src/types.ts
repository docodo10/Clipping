export type MessageRef = { channelId: string; messageId: string };

export type PromoCode = {
  code: string;
  rewardAmount: number;
  reward: string;
  createdBy: string;
  createdAt: number;
  /** null : sans date de fin */
  expiresAt: number | null;
  uses: number;
  status: "active" | "ended";
  endedBy?: string;
  endedAt?: number;
  message?: MessageRef;
  announcement?: MessageRef;
};

export type GameEvent = {
  id: string;
  /** Identifiant envoyé au jeu, ex. « double-xp » */
  kind: string;
  /** Nom affiché, ex. « Double XP » */
  name: string;
  startsAt: number;
  durationSec: number;
  status: "scheduled" | "live" | "ended" | "cancelled";
  createdBy: string;
  message?: MessageRef;
  announcement?: MessageRef;
};

export type Report = {
  id: number;
  reportedId: number;
  reportedName: string;
  reporterId: number;
  reporterName: string;
  reason: string;
  comment?: string;
  /** Libellé court du serveur de jeu (début du JobId) */
  server: string;
  placeId?: number;
  jobId?: string;
  createdAt: number;
  status: "open" | "banned" | "dismissed";
  handledBy?: string;
  handledAt?: number;
  message?: MessageRef;
  /** Fil de discussion ouvert pour ce signalement */
  threadId?: string;
};

export type Ban = {
  userId: number;
  userName: string;
  /** null : définitif */
  durationSec: number | null;
  reason: string;
  by: string;
  at: number;
};

export type StatsSnapshot = {
  online: number;
  peakToday: number;
  record: number;
  recordAt?: number;
  /** Pic de joueurs de chaque heure sur 24 h, le plus récent en dernier ; null : pas encore mesuré */
  history: (number | null)[];
  /** Version du lieu envoyée par le module, ex. « v214 » */
  version?: string;
  /** Dernière mise à jour publiée du jeu (API publique de Roblox) */
  versionAt?: number;
  updatedAt: number;
};

export type GuildConfig = {
  /** Première commande sur ce serveur : on y propose un fuseau d'après la langue de Discord */
  firstSeenAt?: number;
  /** Message de bienvenue publié à l'arrivée du bot */
  welcomedAt?: number;
  /** Fuseau IANA utilisé pour lire « samedi 15h » */
  timezone: string;
  universeId?: string;
  /** Nom de l'expérience, lu sur Open Cloud à la connexion */
  gameName?: string;
  /** Clé Open Cloud chiffrée (AES-256-GCM, voir lib/crypto) */
  apiKey?: string;
  /** Secret partagé avec le module en jeu pour les signalements et les stats */
  moduleSecret?: string;
  /** Premier contact du module en jeu (démarrage d'un serveur) */
  moduleSeenAt?: number;
  channels: { announcements?: string; stats?: string; reports?: string; modlog?: string; /** Journal de développement : notes de mise à jour, nouvelles erreurs du jeu */ dev?: string };
  /** Dates de la clé Open Cloud et de la clé du module, pour rappeler de les renouveler */
  apiKeyAt?: number;
  moduleKeyAt?: number;
  /** Secret des webhooks Roblox (/webhooks), chiffré ; dernière notification reçue */
  webhookSecret?: string;
  webhookSeenAt?: number;
  /** Roblox Studio relié par le plugin : on ne garde que l'empreinte du jeton */
  studio?: StudioLink;
  statsMessage?: MessageRef;
  /** Salons et rôle créés par /template : on les retrouve pour les renommer ou recréer ceux qui manquent */
  layout?: ServerLayout;
};

/** Style des noms de salons : « 📢｜announcements », « 📢・announcements », « ┃announcements », « announcements ». */
export type TemplateStyle = "bar" | "dot" | "line" | "plain";

export type ServerLayout = {
  style: TemplateStyle;
  roleId?: string;
  /** clé du modèle → identifiant Discord */
  categories: Record<string, string>;
  channels: Record<string, string>;
};

/** Valeur de configuration lue par le jeu (LiveOps.Config). */
export type ConfigValue = string | number | boolean;

/** Erreurs de script du jeu, regroupées par message et script. */
export type ErrorGroup = {
  id: string;
  text: string;
  script: string;
  trace: string;
  count: number;
  firstAt: number;
  lastAt: number;
  /** Version du lieu où l'erreur a été vue en dernier */
  version?: number;
  ref?: MessageRef;
};

export type AuditEntry = { at: number; /** Identifiant Discord, ou « studio » */ by: string; action: string; detail: string };

export type StudioLink = {
  /** SHA-256 du jeton : le jeton lui-même n'est jamais stocké */
  tokenHash: string;
  pairedBy: string;
  pairedAt: number;
  /** Compte Roblox et lieu annoncés par le plugin à l'appairage */
  user?: string;
  place?: string;
  seenAt?: number;
};
