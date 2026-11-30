/**
 * Fabrique les emojis du bot à partir des icônes de assets/icons (Streamline Core Solid).
 *   npm run emojis:build
 * Sorties :
 *   assets/emojis/<nom>.png    emoji 128 × 128, prêt à envoyer à Discord
 *   assets/emojis/_sheet.png   planche de contrôle aux tailles réelles, thèmes sombre et clair
 */
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { Resvg } from "@resvg/resvg-js";
import { EMOJIS, type EmojiSpec } from "../src/ui/emoji-manifest";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const GRID = 14;
const SIZE = 128;

function mix(hex: string, target: number, amount: number) {
  const n = parseInt(hex.slice(1), 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => Math.round(c + (target - c) * amount));
  return `#${ch.map((c) => c.toString(16).padStart(2, "0")).join("")}`;
}

const bodies = new Map<string, string>();
export function iconBody(icon: string) {
  let body = bodies.get(icon);
  if (!body) {
    const svg = readFileSync(join(ROOT, "assets/icons", `${icon}.svg`), "utf8");
    const match = svg.match(/<svg[^>]*viewBox="0 0 14 14"[^>]*>([\s\S]*)<\/svg>/);
    if (!match) throw new Error(`SVG inattendu pour ${icon} (grille 14 attendue)`);
    body = match[1].trim();
    bodies.set(icon, body);
  }
  return body;
}

const place = (size: number) => `translate(${(SIZE - size) / 2} ${(SIZE - size) / 2}) scale(${size / GRID})`;

/** SVG 128 × 128 d'un emoji. Les tuiles ont le glyphe découpé : on voit le fond du salon à travers. */
export function emojiSvg(spec: EmojiSpec) {
  const body = iconBody(spec.icon);
  if (spec.style === "tile") {
    const bg = spec.bg ?? "#3a3f4b";
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${SIZE}" height="${SIZE}" viewBox="0 0 ${SIZE} ${SIZE}">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix(bg, 255, 0.12)}"/><stop offset="1" stop-color="${mix(bg, 0, 0.08)}"/></linearGradient>
    <mask id="m" maskUnits="userSpaceOnUse" x="0" y="0" width="${SIZE}" height="${SIZE}">
      <rect width="${SIZE}" height="${SIZE}" fill="#ffffff"/>
      <g transform="${place(68)}" color="#000000">${body}</g>
    </mask>
  </defs>
  <g mask="url(#m)">
    <rect x="4" y="4" width="120" height="120" rx="32" fill="url(#g)"/>
    <rect x="4.75" y="4.75" width="118.5" height="118.5" rx="31.25" fill="none" stroke="#ffffff" stroke-opacity="0.18" stroke-width="1.5"/>
  </g>
</svg>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${SIZE}" height="${SIZE}" viewBox="0 0 ${SIZE} ${SIZE}">
  <g transform="${place(108)}" color="${spec.fg}">${body}</g>
</svg>`;
}

export function renderPng(svg: string, width = SIZE) {
  return new Resvg(svg, { fitTo: { mode: "width", value: width } }).render().asPng();
}

/** Planche : chaque emoji en 48 px et 22 px sur le fond sombre de Discord, puis 22 px sur fond clair. */
function sheet(pngs: { name: string; png: Buffer }[]) {
  const cols = 5;
  const cellW = 264;
  const cellH = 84;
  const rows = Math.ceil(pngs.length / cols);
  const parts: string[] = [];
  pngs.forEach(({ name, png }, i) => {
    const x = (i % cols) * cellW;
    const y = Math.floor(i / cols) * cellH;
    const uri = `data:image/png;base64,${png.toString("base64")}`;
    parts.push(`<rect x="${x}" y="${y}" width="${cellW - 76}" height="${cellH}" fill="#313338"/>`);
    parts.push(`<rect x="${x + cellW - 76}" y="${y}" width="76" height="${cellH}" fill="#ffffff"/>`);
    parts.push(`<image href="${uri}" x="${x + 12}" y="${y + 10}" width="48" height="48"/>`);
    parts.push(`<image href="${uri}" x="${x + 72}" y="${y + 23}" width="22" height="22"/>`);
    parts.push(`<text x="${x + 104}" y="${y + 39}" fill="#dbdee1" font-size="12" font-family="DejaVu Sans, sans-serif">${name}</text>`);
    parts.push(`<image href="${uri}" x="${x + cellW - 56}" y="${y + 23}" width="22" height="22"/>`);
    parts.push(`<image href="${uri}" x="${x + cellW - 30}" y="${y + 26}" width="16" height="16"/>`);
  });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${cols * cellW}" height="${rows * cellH}">${parts.join("")}</svg>`;
  return new Resvg(svg, { font: { loadSystemFonts: true } }).render().asPng();
}

function main() {
  const dir = join(ROOT, "assets/emojis");
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });

  const names = new Set<string>();
  const out: { name: string; png: Buffer }[] = [];
  for (const spec of EMOJIS) {
    if (names.has(spec.name)) throw new Error(`Nom en double : ${spec.name}`);
    if (!/^[a-z0-9_]{2,32}$/.test(spec.name)) throw new Error(`Nom refusé par Discord : ${spec.name}`);
    names.add(spec.name);
    const png = renderPng(emojiSvg(spec));
    if (png.length > 256 * 1024) throw new Error(`${spec.name} dépasse 256 Ko`);
    writeFileSync(join(dir, `${spec.name}.png`), png);
    out.push({ name: spec.name, png });
  }
  writeFileSync(join(dir, "_sheet.png"), sheet(out));
  console.log(`${out.length} emojis → assets/emojis`);
}

main();
