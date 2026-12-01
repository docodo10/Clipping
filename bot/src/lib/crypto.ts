import { createCipheriv, createDecipheriv, createHash, randomBytes, timingSafeEqual } from "node:crypto";

let key: Buffer | null = null;

/** BOT_SECRET : 32 caractères au moins. Sert à chiffrer les clés Open Cloud des serveurs. */
export function initCrypto(secret: string | undefined) {
  if (!secret || secret.length < 32) throw new Error("BOT_SECRET manquant ou trop court (32 caractères au moins, voir .env.example).");
  key = createHash("sha256").update(secret).digest();
}

function k() {
  if (!key) throw new Error("initCrypto() n'a pas été appelé");
  return key;
}

/** Chiffre avec AES-256-GCM : « v1.iv.tag.données », en base64url. */
export function seal(plain: string) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", k(), iv);
  const data = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  return ["v1", iv, cipher.getAuthTag(), data].map((p) => (typeof p === "string" ? p : p.toString("base64url"))).join(".");
}

export function unseal(sealed: string) {
  const [version, iv, tag, data] = sealed.split(".");
  if (version !== "v1" || !iv || !tag || !data) throw new Error("Clé chiffrée illisible");
  const decipher = createDecipheriv("aes-256-gcm", k(), Buffer.from(iv, "base64url"));
  decipher.setAuthTag(Buffer.from(tag, "base64url"));
  return Buffer.concat([decipher.update(Buffer.from(data, "base64url")), decipher.final()]).toString("utf8");
}

export const newSecret = () => randomBytes(24).toString("base64url");
export const newId = () => randomBytes(6).toString("base64url");

export function safeEqual(a: string, b: string) {
  const A = Buffer.from(a);
  const B = Buffer.from(b);
  return A.length === B.length && timingSafeEqual(A, B);
}

/** Empreinte SHA-256 en base64url (jetons Studio : on compare les empreintes, jamais les jetons). */
export const sha256 = (value: string) => createHash("sha256").update(value).digest("base64url");

/** Code d'appairage lisible : 8 caractères sans 0/O/1/I, tirés au hasard (32^8 possibilités). */
export function newPairingCode() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return Array.from(randomBytes(8), (b) => alphabet[b % 32]).join("");
}
