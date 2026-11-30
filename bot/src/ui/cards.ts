/**
 * Cartes image (PNG) générées à la volée : c'est là qu'on choisit la police, Discord imposant la sienne dans le texte.
 * Police : Geist et Geist Mono (OFL). Icônes : les mêmes PNG que les emojis du bot.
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

const icons = new Map<string, string>();
function icon(name: EmojiName) {
  let uri = icons.get(name);
  if (!uri) {
    uri = `data:image/png;base64,${readFileSync(join(ROOT, "assets/emojis", `${name}.png`)).toString("base64")}`;
    icons.set(name, uri);
  }
  return uri;
}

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

function img(name: EmojiName, size: number, style: Style = {}): Node {
  return { type: "img", props: { src: icon(name), width: size, height: size, style: { width: size, height: size, ...style } } };
}

function glyph(name: EmojiName, size: number, color = "#f4f6fb"): Node {
  return { type: "img", props: { src: glyphUri(name, color), width: size, height: size, style: { width: size, height: size } } };
}

const INK = "#0d0f16";
const TEXT = "#f4f6fb";
const MUTED = "#a3abbd";

/** Fond commun : nuit, halo de la couleur de la fonction en haut à gauche, grande icône en filigrane à droite. */
function frame(accent: string, w: number, h_: number, decor: EmojiName | null, ...children: Child[]): Node {
  return h(
    "div",
    {
      position: "relative",
      width: w,
      height: h_,
      flexDirection: "column",
      justifyContent: "space-between",
      padding: "52px 60px",
      overflow: "hidden",
      backgroundColor: INK,
      backgroundImage: `radial-gradient(circle at 0% 0%, ${accent}55 0%, ${accent}00 46%), radial-gradient(circle at 100% 110%, ${accent}26 0%, ${accent}00 40%)`,
      fontFamily: "Geist",
      color: TEXT,
    },
    decor ? img(decor, 420, { position: "absolute", right: -70, bottom: -110, opacity: 0.13, transform: "rotate(-14deg)" }) : null,
    ...children,
  );
}

function chip(label: string, opts: { icon?: EmojiName; dot?: string; strong?: boolean } = {}): Node {
  return h(
    "div",
    {
      alignItems: "center",
      gap: 14,
      height: 64,
      padding: "0 26px",
      borderRadius: 999,
      backgroundColor: "rgba(255,255,255,0.07)",
      border: "2px solid rgba(255,255,255,0.10)",
      fontSize: 30,
      fontWeight: opts.strong ? 700 : 600,
      color: TEXT,
    },
    opts.icon ? glyph(opts.icon, 30) : null,
    opts.dot ? h("div", { width: 16, height: 16, borderRadius: 999, backgroundColor: opts.dot }) : null,
    label,
  );
}

function topRow(tile: EmojiName, label: string, right?: Node): Node {
  return h(
    "div",
    { alignItems: "center", justifyContent: "space-between", width: "100%" },
    h("div", { alignItems: "center", gap: 22 }, img(tile, 84), h("div", { fontSize: 34, fontWeight: 600, color: MUTED }, label)),
    right ?? null,
  );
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

export type CodeCardStrings = { label: string; active: string; ended: string; valid: (d: string) => string; noExpiry: string };

export async function codeCard(o: { code: string; reward: string; duration: string | null; active: boolean; s: CodeCardStrings }) {
  const size = fit(o.code.length, 1060, 168, 0.62);
  return render(
    frame(
      "#f5c518",
      1200,
      460,
      null,
      topRow("tile_codes", o.s.label, chip(o.active ? o.s.active : o.s.ended, { dot: o.active ? "#23a55a" : "#80848e" })),
      h("div", { fontFamily: "Geist Mono", fontWeight: 700, fontSize: size, letterSpacing: size * 0.04, lineHeight: 1, color: o.active ? TEXT : MUTED }, o.code),
      h(
        "div",
        { gap: 16 },
        chip(o.reward, { icon: "ic_coupon", strong: true }),
        // Image figée : on montre la durée de validité, pas le temps restant (le texte du message donne l'échéance exacte).
        o.active ? chip(o.duration ? o.s.valid(o.duration) : o.s.noExpiry, { icon: "ic_alarm" }) : null,
      ),
    ),
    1200,
    460,
  );
}

export type EventCardStrings = { label: string; scheduled: string; live: string; ended: string; cancelled: string; servers: string };

export async function eventCard(o: { name: string; duration: string; status: "scheduled" | "live" | "ended" | "cancelled"; s: EventCardStrings }) {
  const size = fit(o.name.length, 1080, 136, 0.56);
  const dot = o.status === "live" ? "#23a55a" : o.status === "scheduled" ? "#2f7cf6" : "#80848e";
  const label = o.s[o.status];
  return render(
    frame(
      "#2f7cf6",
      1200,
      460,
      null,
      topRow("tile_events", o.s.label, chip(label, { dot })),
      h("div", { fontWeight: 800, fontSize: size, letterSpacing: -size * 0.02, lineHeight: 1 }, o.name),
      h("div", { gap: 16 }, chip(o.duration, { icon: "ic_alarm", strong: true }), chip(o.s.servers, { icon: "ic_flow" })),
    ),
    1200,
    460,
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
  const max = Math.max(1, ...o.history.map((v) => v ?? 0));
  const bars = o.history.slice(-24);
  const box = (label: string, value: string, icon: EmojiName) =>
    h(
      "div",
      {
        flex: 1,
        flexDirection: "column",
        gap: 6,
        padding: "22px 26px",
        borderRadius: 26,
        backgroundColor: "rgba(255,255,255,0.06)",
        border: "2px solid rgba(255,255,255,0.09)",
      },
      h("div", { alignItems: "center", gap: 12, fontSize: 26, fontWeight: 600, color: MUTED }, glyph(icon, 26, MUTED), label),
      h("div", { fontFamily: "Geist Mono", fontWeight: 700, fontSize: 48, lineHeight: 1.1 }, value),
    );
  return render(
    frame(
      "#23a55a",
      1200,
      640,
      null,
      topRow("tile_stats", o.game ?? o.s.title, chip(o.s.live, { dot: "#23a55a" })),
      h(
        "div",
        { alignItems: "flex-end", justifyContent: "space-between", width: "100%" },
        h(
          "div",
          { flexDirection: "column", gap: 4 },
          h("div", { fontFamily: "Geist Mono", fontWeight: 700, fontSize: 148, lineHeight: 1, letterSpacing: -4 }, o.online),
          h("div", { fontSize: 34, fontWeight: 600, color: MUTED }, o.s.online),
        ),
        h(
          "div",
          { flexDirection: "column", alignItems: "flex-end", gap: 12 },
          h(
            "div",
            { alignItems: "flex-end", gap: 7, height: 170 },
            ...bars.map((v, i) =>
              h("div", {
                width: 15,
                height: v === null ? 8 : Math.max(8, Math.round((v / max) * 170)),
                borderRadius: 5,
                backgroundColor: v === null ? "rgba(255,255,255,0.07)" : i === bars.length - 1 ? "#23a55a" : "rgba(255,255,255,0.18)",
              }),
            ),
          ),
          h("div", { fontSize: 24, fontWeight: 500, color: MUTED }, o.s.hours),
        ),
      ),
      h("div", { gap: 18, width: "100%" }, box(o.s.peak, o.peak, "ic_live"), box(o.s.record, o.record, "ic_trophy"), box(o.version ? o.s.version : o.s.updated, o.version ?? o.updated ?? "—", "ic_bell")),
    ),
    1200,
    640,
  );
}
