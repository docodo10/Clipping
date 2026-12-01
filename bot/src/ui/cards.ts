/**
 * Cartes image (PNG) générées à la volée : c'est là qu'on choisit la police, Discord imposant la sienne dans le texte.
 * Police : Geist et Geist Mono (OFL). Icônes : les pictos des emojis du bot (SVG), recolorés en gris.
 */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Resvg } from "@resvg/resvg-js";
import satori from "satori";
import { ROOT } from "../env";
import { EMOJIS, type EmojiName } from "./emoji-manifest";

type Node = { type: string; props: Record<string, unknown> };
type Child = Node | string | number | null | false | undefined;
type Style = Record<string, string | number>;

const FONT_DIR = join(ROOT, "assets/fonts");
const font = (file: string) => readFileSync(join(FONT_DIR, file));
const FONTS = [
  { name: "Geist", data: font("Geist-500.ttf"), weight: 500 as const, style: "normal" as const },
  { name: "Geist", data: font("Geist-600.ttf"), weight: 600 as const, style: "normal" as const },
  { name: "Geist", data: font("Geist-700.ttf"), weight: 700 as const, style: "normal" as const },
  { name: "Geist", data: font("Geist-800.ttf"), weight: 800 as const, style: "normal" as const },
  { name: "Geist Mono", data: font("GeistMono-500.ttf"), weight: 500 as const, style: "normal" as const },
  { name: "Geist Mono", data: font("GeistMono-700.ttf"), weight: 700 as const, style: "normal" as const },
];

/** Le picto seul, en blanc, pour les pastilles des cartes (fond sombre) : tracé d'origine, recoloré. */
const glyphs = new Map<string, string>();
function glyphUri(name: EmojiName, color: string) {
  const key = `${name}:${color}`;
  let uri = glyphs.get(key);
  if (!uri) {
    const file = EMOJIS.find((e) => e.name === name)!.icon;
    const svg = readFileSync(join(ROOT, "assets/icons", `${file}.svg`), "utf8").replace(/currentColor/g, color);
    uri = `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
    glyphs.set(key, uri);
  }
  return uri;
}

function h(type: string, style: Style, ...children: Child[]): Node {
  const kids = children.filter((c) => c !== null && c !== false && c !== undefined);
  return { type, props: { style: { display: "flex", boxSizing: "border-box", ...style }, children: kids.length === 1 ? kids[0] : kids } };
}

function glyph(name: EmojiName, size: number, color = "#f4f6fb"): Node {
  return { type: "img", props: { src: glyphUri(name, color), width: size, height: size, style: { width: size, height: size } } };
}

/** Les mêmes cartes reviennent souvent (code, événement) : on garde les 120 derniers rendus en mémoire. */
const cache = new Map<string, Buffer>();

async function render(node: Node, width: number, height: number) {
  const key = createHash("sha1").update(JSON.stringify(node)).digest("base64");
  const hit = cache.get(key);
  if (hit) return hit;
  const svg = await satori(node as never, { width, height, fonts: FONTS });
  const png = new Resvg(svg, { fitTo: { mode: "width", value: width } }).render().asPng();
  cache.set(key, png);
  if (cache.size > 120) cache.delete(cache.keys().next().value!);
  return png;
}

/** Taille de police qui fait tenir `chars` caractères dans `room` pixels. */
const fit = (chars: number, room: number, max: number, ratio: number) => Math.round(Math.min(max, room / Math.max(chars, 1) / ratio));

/*
 * Mise en page sobre, comme les cartes du bot : fond gris uni, aucun dégradé ni filigrane,
 * une seule couleur (le point vert de « en cours »), et une hiérarchie par la typographie :
 * petit titre en capitales grises, la donnée en grand, le reste en gris.
 */
const BG = "#202125";
const TEXT = "#f2f3f5";
const MUTED = "#949ba4";
const FAINT = "rgba(255,255,255,0.08)";
const LIVE = "#23a55a";

function canvas(w: number, h_: number, ...children: Child[]): Node {
  return h("div", { width: w, height: h_, backgroundColor: BG, fontFamily: "Geist", color: TEXT }, ...children);
}

/** Petit titre en capitales : « PROMO CODE », « LIVE EVENT », le nom du jeu. */
function eyebrow(label: string): Node {
  return h("div", { fontSize: 26, fontWeight: 600, letterSpacing: 3.5, color: MUTED }, label.toUpperCase());
}

/** État : un point (vert si en cours, gris sinon) et le mot. */
function status(label: string, live: boolean): Node {
  return h(
    "div",
    { alignItems: "center", gap: 12, fontSize: 28, fontWeight: 600, color: live ? TEXT : MUTED },
    h("div", { width: 14, height: 14, borderRadius: 999, backgroundColor: live ? LIVE : "#6d717a" }),
    label,
  );
}

/** Ligne d'infos en gris : icône, texte, et un point médian entre les éléments. */
function meta(...items: [EmojiName, string][]): Node {
  const parts: Child[] = [];
  items.forEach(([icon, label], i) => {
    if (i) parts.push(h("div", { width: 6, height: 6, borderRadius: 999, backgroundColor: "#4e5058", margin: "0 6px" }));
    parts.push(h("div", { alignItems: "center", gap: 12 }, glyph(icon, 28, MUTED), label));
  });
  return h("div", { alignItems: "center", gap: 14, fontSize: 30, fontWeight: 500, color: MUTED }, ...parts);
}

/** Récompense coupée en nombre et unité (« 500 » / « gems ») quand elle commence par un nombre. */
function splitReward(reward: string) {
  const m = /^\s*([\d][\d,.\s]*[kKmM]?)\s+(.+)$/.exec(reward);
  return m ? { amount: m[1].trim(), unit: m[2].trim() } : { amount: reward.trim(), unit: "" };
}

export type CodeCardStrings = { label: string; active: string; ended: string; valid: (d: string) => string; noExpiry: string; reward: string };

/** Le code comme un ticket : le code à gauche, la récompense sur le talon, séparés par une perforation. */
export async function codeCard(o: { code: string; reward: string; duration: string | null; active: boolean; s: CodeCardStrings }) {
  const W = 1200;
  const H = 400;
  const STUB = 380;
  const { amount, unit } = splitReward(o.reward);
  const codeSize = fit(o.code.length, W - STUB - 140, 150, 0.62);
  const amountSize = fit(amount.length, STUB - 110, 120, 0.6);
  return render(
    canvas(
      W,
      H,
      h(
        "div",
        { flex: 1, flexDirection: "column", justifyContent: "space-between", padding: "54px 64px" },
        h("div", { alignItems: "center", justifyContent: "space-between" }, eyebrow(o.s.label), status(o.active ? o.s.active : o.s.ended, o.active)),
        h(
          "div",
          { fontFamily: "Geist Mono", fontWeight: 700, fontSize: codeSize, letterSpacing: codeSize * 0.06, lineHeight: 1, color: o.active ? TEXT : MUTED },
          o.code,
        ),
        // Terminé : l'état en haut suffit.
        o.active ? meta(["ic_alarm", o.duration ? o.s.valid(o.duration) : o.s.noExpiry]) : h("div", { height: 30 }),
      ),
      // Perforation du ticket.
      h("div", { flexDirection: "column", justifyContent: "space-between", width: 4, padding: "26px 0" }, ...Array.from({ length: 14 }, () => h("div", { width: 4, height: 14, borderRadius: 2, backgroundColor: FAINT }))),
      h(
        "div",
        { width: STUB, flexDirection: "column", justifyContent: "space-between", padding: "54px 52px" },
        eyebrow(o.s.reward),
        h(
          "div",
          { flexDirection: "column", gap: 8 },
          h("div", { fontWeight: 700, fontSize: unit ? amountSize : Math.min(amountSize, 64), letterSpacing: -2, lineHeight: 1, color: o.active ? TEXT : MUTED }, amount),
          unit ? h("div", { fontSize: 34, fontWeight: 600, color: MUTED }, unit) : null,
        ),
      ),
    ),
    W,
    H,
  );
}

export type EventCardStrings = { label: string; scheduled: string; live: string; ended: string; cancelled: string; servers: string };

export async function eventCard(o: { name: string; duration: string; status: "scheduled" | "live" | "ended" | "cancelled"; s: EventCardStrings }) {
  const W = 1200;
  const H = 400;
  const size = fit(o.name.length, W - 128, 132, 0.66);
  const over = o.status === "ended" || o.status === "cancelled";
  return render(
    canvas(
      W,
      H,
      h(
        "div",
        { flex: 1, flexDirection: "column", justifyContent: "space-between", padding: "54px 64px" },
        h("div", { alignItems: "center", justifyContent: "space-between" }, eyebrow(o.s.label), status(o.s[o.status], o.status === "live")),
        h("div", { fontWeight: 800, fontSize: size, letterSpacing: -size * 0.025, lineHeight: 1, whiteSpace: "nowrap", color: over ? MUTED : TEXT }, o.name),
        meta(["ic_alarm", o.duration], ["ic_flow", o.s.servers]),
      ),
    ),
    W,
    H,
  );
}

export type StatsCardStrings = { title: string; online: string; peak: string; record: string; version: string; updated: string; live: string; hours: string };

/** `version` : « v214 » si le module l'a envoyée ; sinon `updated` : date de la dernière mise à jour du jeu. */
export async function statsCard(o: {
  online: string;
  peak: string;
  record: string;
  version?: string;
  updated?: string;
  history: (number | null)[];
  game?: string;
  s: StatsCardStrings;
}) {
  const W = 1200;
  const H = 560;
  const max = Math.max(1, ...o.history.map((v) => v ?? 0));
  const bars = o.history.slice(-24);
  const stat = (label: string, value: string, first = false) =>
    h(
      "div",
      { flex: 1, flexDirection: "column", gap: 10, paddingLeft: first ? 0 : 40, borderLeft: first ? "none" : `2px solid ${FAINT}` },
      h("div", { fontSize: 26, fontWeight: 600, color: MUTED }, label),
      h("div", { fontFamily: "Geist Mono", fontWeight: 700, fontSize: 46, lineHeight: 1 }, value),
    );
  return render(
    canvas(
      W,
      H,
      h(
        "div",
        { flex: 1, flexDirection: "column", justifyContent: "space-between", padding: "54px 64px" },
        h("div", { alignItems: "center", justifyContent: "space-between" }, eyebrow(o.game ?? o.s.title), status(o.s.live, true)),
        h(
          "div",
          { alignItems: "flex-end", justifyContent: "space-between" },
          h(
            "div",
            { flexDirection: "column", gap: 10 },
            h("div", { fontFamily: "Geist Mono", fontWeight: 700, fontSize: 132, lineHeight: 1, letterSpacing: -4 }, o.online),
            h("div", { fontSize: 32, fontWeight: 600, color: MUTED }, o.s.online),
          ),
          h(
            "div",
            { flexDirection: "column", alignItems: "flex-end", gap: 14 },
            h(
              "div",
              { alignItems: "flex-end", gap: 6, height: 150 },
              ...bars.map((v, i) =>
                h("div", {
                  width: 14,
                  height: v === null ? 6 : Math.max(6, Math.round((v / max) * 150)),
                  borderRadius: 4,
                  backgroundColor: v === null ? FAINT : i === bars.length - 1 ? TEXT : "rgba(255,255,255,0.22)",
                }),
              ),
            ),
            h("div", { fontSize: 24, fontWeight: 500, color: MUTED }, o.s.hours),
          ),
        ),
        h(
          "div",
          { paddingTop: 34, borderTop: `2px solid ${FAINT}` },
          stat(o.s.peak, o.peak, true),
          stat(o.s.record, o.record),
          stat(o.version ? o.s.version : o.s.updated, o.version ?? o.updated ?? "—"),
        ),
      ),
    ),
    W,
    H,
  );
}
