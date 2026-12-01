/**
 * Maquette HTML d'un salon Discord (thème sombre) pour l'aperçu local des messages du bot.
 * Rend le JSON exact envoyé à Discord : conteneurs, sections, textes, séparateurs, galeries, boutons, menus.
 * C'est une approximation : la police réelle de Discord (gg sans) n'est pas libre, Inter la remplace.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ButtonStyle, ComponentType } from "discord.js";
import { ROOT } from "../src/env";
import type { MessagePayload } from "../src/ui/kit";

export type MockContext = {
  locale: "en" | "fr";
  now: number;
  timeZone: string;
  users: Record<string, string>;
  channels: Record<string, string>;
  /** Dossier des PNG d'emojis, relatif à la page */
  emojiDir: string;
  /** Pièce jointe → chemin de l'image, relatif à la page */
  images: Record<string, string>;
  /** Pièce jointe non image → taille en octets (composant « fichier ») */
  files?: Record<string, number>;
  roles?: Record<string, string>;
};

type C = { type: number; [key: string]: any };

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function relative(ms: number, ctx: MockContext) {
  const rtf = new Intl.RelativeTimeFormat(ctx.locale === "fr" ? "fr-FR" : "en-US", { numeric: "always" });
  const diff = (ms - ctx.now) / 1000;
  const abs = Math.abs(diff);
  if (abs < 45) return ctx.locale === "fr" ? (diff >= 0 ? "dans quelques secondes" : "il y a quelques secondes") : diff >= 0 ? "in a few seconds" : "a few seconds ago";
  if (abs < 45 * 60) return rtf.format(Math.round(diff / 60), "minute");
  if (abs < 22 * 3600) return rtf.format(Math.round(diff / 3600), "hour");
  if (abs < 26 * 86400) return rtf.format(Math.round(diff / 86400), "day");
  if (abs < 320 * 86400) return rtf.format(Math.round(diff / (30 * 86400)), "month");
  return rtf.format(Math.round(diff / (365 * 86400)), "year");
}

function timestamp(ms: number, style: string, ctx: MockContext) {
  if (style === "R") return relative(ms, ctx);
  const opts: Record<string, Intl.DateTimeFormatOptions> = {
    t: { hour: "numeric", minute: "2-digit" },
    T: { hour: "numeric", minute: "2-digit", second: "2-digit" },
    d: { year: "numeric", month: "2-digit", day: "2-digit" },
    D: { year: "numeric", month: "long", day: "numeric" },
    f: { year: "numeric", month: "long", day: "numeric", hour: "numeric", minute: "2-digit" },
    F: { weekday: "long", year: "numeric", month: "long", day: "numeric", hour: "numeric", minute: "2-digit" },
  };
  return new Intl.DateTimeFormat(ctx.locale === "fr" ? "fr-FR" : "en-US", { timeZone: ctx.timeZone, ...opts[style] }).format(new Date(ms));
}

function inline(src: string, ctx: MockContext) {
  const codes: string[] = [];
  const escaped: string[] = [];
  let s = src.replace(/`([^`]+)`/g, (_, c: string) => `\u0000${codes.push(c) - 1}\u0000`);
  // « \_ », « \* »… : Discord affiche le caractère tel quel, sans mise en forme.
  s = s.replace(/\\([\\*_~|`>#\-\[\]()<:.])/g, (_, c: string) => `\u0001${escaped.push(c) - 1}\u0001`);
  s = esc(s);
  s = s.replace(/&lt;a?:([a-zA-Z0-9_]+):(\d+)&gt;/g, (_, name: string) => `<img class="emoji" src="${ctx.emojiDir}/${name}.png" alt=":${name}:">`);
  s = s.replace(/&lt;t:(\d+)(?::([tTdDfFR]))?&gt;/g, (_, sec: string, style?: string) => `<span class="ts">${esc(timestamp(Number(sec) * 1000, style ?? "f", ctx))}</span>`);
  s = s.replace(/&lt;\/([a-z -]+):\d+&gt;/g, (_, name: string) => `<span class="command">/${esc(name)}</span>`);
  s = s.replace(/&lt;#(\d+)&gt;/g, (_, id: string) => `<span class="mention">#${esc(ctx.channels[id] ?? "salon")}</span>`);
  s = s.replace(/&lt;@&amp;(\d+)&gt;/g, (_, id: string) => `<span class="mention">@${esc(ctx.roles?.[id] ?? "role")}</span>`);
  s = s.replace(/&lt;@!?(\d+)&gt;/g, (_, id: string) => `<span class="mention">@${esc(ctx.users[id] ?? "user")}</span>`);
  s = s.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  s = s.replace(/(^|[^*\w])\*(?!\s)(.+?)\*(?!\w)/g, "$1<em>$2</em>");
  s = s.replace(/~~(.+?)~~/g, "<s>$1</s>");
  s = s.replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2">$1</a>');
  s = s.replace(/\u0000(\d+)\u0000/g, (_, i: string) => `<code>${esc(codes[Number(i)])}</code>`);
  s = s.replace(/\u0001(\d+)\u0001/g, (_, i: string) => esc(escaped[Number(i)]));
  return s;
}

export function markdown(content: string, ctx: MockContext) {
  const lines = content.split("\n");
  let html = "";
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.startsWith("```")) {
      const block: string[] = [];
      for (i++; i < lines.length && !lines[i].startsWith("```"); i++) block.push(lines[i]);
      html += `<pre><code>${esc(block.join("\n"))}</code></pre>`;
      continue;
    }
    if (line.startsWith("### ")) html += `<h3>${inline(line.slice(4), ctx)}</h3>`;
    else if (line.startsWith("## ")) html += `<h2>${inline(line.slice(3), ctx)}</h2>`;
    else if (line.startsWith("# ")) html += `<h1>${inline(line.slice(2), ctx)}</h1>`;
    else if (line.startsWith("-# ")) html += `<div class="sub">${inline(line.slice(3), ctx)}</div>`;
    else if (line.startsWith("> ")) html += `<blockquote>${inline(line.slice(2), ctx)}</blockquote>`;
    else if (/^[-*] /.test(line)) html += `<div class="li">${inline(line.slice(2), ctx)}</div>`;
    else if (!line.trim()) html += `<div class="blank"></div>`;
    else html += `<div class="p">${inline(line, ctx)}</div>`;
  }
  return `<div class="md">${html}</div>`;
}

const LINK_ICON = `<svg class="ext" viewBox="0 0 24 24" width="16" height="16"><path fill="currentColor" d="M15 2a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v6a1 1 0 1 1-2 0V4.41l-7.3 7.3a1 1 0 1 1-1.4-1.42L19.58 3H16a1 1 0 0 1-1-1Z"/><path fill="currentColor" d="M5 2a3 3 0 0 0-3 3v14a3 3 0 0 0 3 3h14a3 3 0 0 0 3-3v-6a1 1 0 1 0-2 0v6a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h6a1 1 0 1 0 0-2H5Z"/></svg>`;
const CHEVRON = `<svg viewBox="0 0 24 24" width="20" height="20"><path fill="currentColor" d="M5.3 9.3a1 1 0 0 1 1.4 0l5.3 5.29 5.3-5.3a1 1 0 1 1 1.4 1.42l-6 6a1 1 0 0 1-1.4 0l-6-6a1 1 0 0 1 0-1.42Z"/></svg>`;

function button(b: C, ctx: MockContext) {
  const style = { [ButtonStyle.Primary]: "primary", [ButtonStyle.Secondary]: "secondary", [ButtonStyle.Success]: "success", [ButtonStyle.Danger]: "danger", [ButtonStyle.Link]: "secondary" }[b.style as number] ?? "secondary";
  const emoji = b.emoji?.name ? `<img class="bemoji" src="${ctx.emojiDir}/${b.emoji.name}.png" alt="">` : "";
  const label = b.label ? `<span>${esc(b.label)}</span>` : "";
  return `<span class="btn ${style}${b.disabled ? " disabled" : ""}">${emoji}${label}${b.style === ButtonStyle.Link ? LINK_ICON : ""}</span>`;
}

function select(s: C, ctx: MockContext) {
  const chosen = (s.default_values as { id: string }[] | undefined)?.[0];
  const option = (s.options as { label: string; default?: boolean }[] | undefined)?.find((o) => o.default);
  const value = chosen
    ? `<span class="chosen"><span class="hash">#</span>${esc(ctx.channels[chosen.id] ?? "salon")}</span>`
    : option
      ? `<span class="chosen">${esc(option.label)}</span>`
      : `<span class="ph">${esc(s.placeholder ?? "")}</span>`;
  return `<div class="select">${value}${CHEVRON}</div>`;
}

function component(c: C, ctx: MockContext): string {
  switch (c.type) {
    case ComponentType.Container: {
      return `<div class="container">${(c.components as C[]).map((k) => component(k, ctx)).join("")}</div>`;
    }
    case ComponentType.TextDisplay:
      return markdown(c.content as string, ctx);
    case ComponentType.Section: {
      const acc = c.accessory as C;
      const right =
        acc.type === ComponentType.Thumbnail
          ? `<img class="thumb" src="${esc(ctx.images[String(acc.media.url).replace("attachment://", "")] ?? acc.media.url)}" alt="">`
          : button(acc, ctx);
      return `<div class="section"><div class="stext">${(c.components as C[]).map((k) => component(k, ctx)).join("")}</div><div class="acc">${right}</div></div>`;
    }
    case ComponentType.Separator:
      return `<div class="sep${c.divider === false ? "" : " divider"}${c.spacing === 2 ? " large" : ""}"></div>`;
    case ComponentType.MediaGallery: {
      const items = c.items as { media: { url: string } }[];
      return `<div class="gallery n${items.length}">${items
        .map((i) => `<img src="${esc(ctx.images[i.media.url.replace("attachment://", "")] ?? i.media.url)}" alt="">`)
        .join("")}</div>`;
    }
    case ComponentType.File: {
      const name = String(c.file.url).replace("attachment://", "");
      const size = ctx.files?.[name];
      const kb = size === undefined ? "" : `${(size / 1024).toFixed(1)} KB`;
      return `<div class="file"><svg viewBox="0 0 24 24" width="30" height="30"><path fill="#949ba4" d="M6 2h8l6 6v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm7 1.5V9h5.5L13 3.5Z"/></svg><div><div class="fname">${esc(name)}</div><div class="fsize">${kb}</div></div></div>`;
    }
    case ComponentType.ActionRow:
      return `<div class="arow">${(c.components as C[]).map((k) => (k.type === ComponentType.Button ? button(k, ctx) : select(k, ctx))).join("")}</div>`;
    default:
      return "";
  }
}

export type MockMessage = {
  payload: MessagePayload;
  /** Message d'origine : « theo a utilisé /code create » */
  command?: { user: string; name: string };
  /** Message posté sans commande dans un salon public (annonce, panneau). */
  channel?: string;
};

/** Avatar du bot : la brique qui parle, sur fond bleu nuit (assets/brand/avatar.png en 128 px). */
const BOT_AVATAR = `data:image/png;base64,${readFileSync(join(ROOT, "assets/brand/avatar-128.png")).toString("base64")}`;

function avatar(name: string) {
  const colors = ["#e67e22", "#1abc9c", "#9b59b6", "#e91e63", "#3498db"];
  const c = colors[[...name].reduce((a, ch) => a + ch.charCodeAt(0), 0) % colors.length];
  return `data:image/svg+xml;base64,${Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><circle cx="20" cy="20" r="20" fill="${c}"/><text x="20" y="26" font-family="Arial" font-size="17" font-weight="700" fill="#fff" text-anchor="middle">${esc(name[0].toUpperCase())}</text></svg>`,
  ).toString("base64")}`;
}

export function page(messages: MockMessage[], ctx: MockContext, botName: string, width = 720) {
  const time = new Intl.DateTimeFormat(ctx.locale === "fr" ? "fr-FR" : "en-US", { timeZone: ctx.timeZone, hour: "numeric", minute: "2-digit" }).format(new Date(ctx.now));
  const today = ctx.locale === "fr" ? `Aujourd’hui à ${time}` : `Today at ${time}`;
  const body = messages
    .map((m) => {
      const ephemeral = (m.payload.flags & 64) !== 0;
      const ref = m.command
        ? `<div class="ref"><img src="${avatar(m.command.user)}" alt=""><span class="rname">${esc(m.command.user)}</span>${ctx.locale === "fr" ? " a utilisé " : " used "}<span class="rcmd">/${esc(m.command.name)}</span></div>`
        : "";
      const eph = ephemeral
        ? `<div class="eph"><svg viewBox="0 0 24 24" width="16" height="16"><path fill="currentColor" d="M12 5C5.6 5 2 12 2 12s3.6 7 10 7 10-7 10-7-3.6-7-10-7Zm0 11a4 4 0 1 1 0-8 4 4 0 0 1 0 8Z"/></svg>${ctx.locale === "fr" ? "Vous seul pouvez voir ceci · <a>Ignorer le message</a>" : "Only you can see this · <a>Dismiss message</a>"}</div>`
        : "";
      return `<div class="msg">${ref}<img class="avatar" src="${BOT_AVATAR}" alt=""><div class="meta"><span class="name">${esc(botName)}</span><span class="app">${ctx.locale === "fr" ? "APPLI" : "APP"}</span><span class="time">${today}</span></div>${m.payload.components
        .map((c) => component(c as unknown as C, ctx))
        .join("")}${eph}</div>`;
    })
    .join("");
  const channel = messages.find((m) => m.channel)?.channel ?? "game-ops";
  return `<!doctype html><html lang="${ctx.locale}"><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<style>${CSS(width)}</style></head><body><div class="chat"><div class="topbar"><span class="hashicon">#</span>${esc(channel)}</div>${body}</div></body></html>`;
}

const CSS = (width: number) => `
*{box-sizing:border-box}
body{margin:0;background:#313338;color:#dbdee1;font-family:Inter,"gg sans","Noto Sans",sans-serif;font-size:16px;line-height:1.375;-webkit-font-smoothing:antialiased}
.chat{width:${width}px;padding:0 0 18px}
.topbar{height:48px;display:flex;align-items:center;gap:8px;padding:0 16px;border-bottom:1px solid #26282c;color:#f2f3f5;font-weight:600;font-size:16px;margin-bottom:10px}
.hashicon{color:#80848e;font-size:22px;font-weight:400}
.msg{position:relative;padding:4px 16px 8px 72px;margin-top:8px}
.ref{display:flex;align-items:center;gap:4px;font-size:14px;color:#b5bac1;margin:0 0 4px;height:20px}
.ref img{width:16px;height:16px;border-radius:50%;margin-right:2px}
.rname{color:#f2f3f5;font-weight:500}.rcmd{color:#00a8fc}
.avatar{position:absolute;left:16px;width:40px;height:40px;border-radius:50%}
.msg .ref+.avatar{top:30px}
.meta{display:flex;align-items:center;gap:6px;margin-bottom:4px}
.name{color:#f2f3f5;font-weight:500}
.app{background:#5865f2;color:#fff;font-size:10px;font-weight:600;line-height:15px;padding:0 4px;border-radius:4px}
.time{font-size:12px;color:#949ba4;margin-left:2px}
.container{max-width:560px;background:#2b2d31;border:1px solid #232428;border-radius:8px;padding:16px;display:flex;flex-direction:column;gap:8px;margin-top:4px}
.md{min-width:0}
.md .p,.md .li{min-height:22px}
.md .li{padding-left:18px;position:relative}.md .li::before{content:"•";position:absolute;left:4px}
.md h1{font-size:24px;line-height:1.375;margin:4px 0 2px;color:#f2f3f5;font-weight:700}
.md h2{font-size:20px;line-height:1.375;margin:4px 0 2px;color:#f2f3f5;font-weight:700}
.md h3{font-size:16px;line-height:1.375;margin:2px 0 0;color:#f2f3f5;font-weight:700}
.md .sub{font-size:13px;color:#949ba4;line-height:1.3}
.md .sub .emoji{width:16px;height:16px}
.md blockquote{margin:2px 0;padding:0 0 0 12px;border-left:4px solid #4e5058;border-radius:2px}
.md pre{margin:0;background:#1e1f22;border:1px solid #1e1f22;border-radius:4px;padding:8px 10px;font-family:"JetBrains Mono",Consolas,monospace;font-size:14px}
.md code{font-family:Consolas,"Andale Mono",monospace;font-size:85%;background:#1e1f22;border-radius:4px;padding:1px 4px}
.md h1 code,.md h2 code{font-size:88%}
.md strong{color:#f2f3f5;font-weight:700}
.emoji{width:22px;height:22px;vertical-align:-5px;object-fit:contain;margin:0 1px}
h3 .emoji{width:22px;height:22px;vertical-align:-5px}
h2 .emoji{width:28px;height:28px;vertical-align:-6px}
h1 .emoji{width:32px;height:32px;vertical-align:-7px}
.ts{background:rgba(255,255,255,.06);border-radius:3px;padding:0 2px}
.mention{background:rgba(88,101,242,.3);color:#c9cdfb;border-radius:3px;padding:0 2px;font-weight:500}
.command{background:rgba(88,101,242,.15);color:#a5b4fc;border-radius:3px;padding:0 2px;font-weight:500}
.section{display:flex;align-items:center;justify-content:space-between;gap:16px}
.stext{display:flex;flex-direction:column;gap:2px;min-width:0}
.acc{flex:none}
.thumb{width:85px;height:85px;border-radius:8px;object-fit:cover}
.sep{height:0;margin:0}
.sep.divider{border-top:1px solid #3f4147;margin:4px 0}
.sep.large{margin:8px 0}
.sep:not(.divider){height:2px}
.sep.large:not(.divider){height:10px}
.gallery{display:grid;gap:4px;border-radius:8px;overflow:hidden;margin:2px 0}
.gallery img{width:100%;display:block}
.arow{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.file{display:flex;align-items:center;gap:10px;background:#2b2d31;border:1px solid #1e1f22;border-radius:8px;padding:10px 12px;margin:2px 0;max-width:432px}
.file .fname{color:#00a8fc;font-size:15px;font-weight:500}.file .fsize{color:#949ba4;font-size:12px}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;height:32px;padding:2px 14px;border-radius:8px;font-size:14px;font-weight:500;color:#fff;white-space:nowrap}
.btn.secondary{background:#4e5058}.btn.primary{background:#5865f2}.btn.success{background:#248046}.btn.danger{background:#da373c}
.btn .bemoji{width:20px;height:20px;object-fit:contain}
.btn .ext{opacity:.9}
.select{width:100%;height:40px;background:#1e1f22;border:1px solid #1e1f22;border-radius:8px;display:flex;align-items:center;justify-content:space-between;padding:0 8px 0 12px;color:#949ba4;font-size:15px}
.select .chosen{color:#dbdee1;display:flex;align-items:center;gap:6px}.select .hash{color:#80848e;font-size:18px}
.eph{display:flex;align-items:center;gap:6px;font-size:12px;color:#949ba4;margin-top:6px}.eph a{color:#00a8fc}
`;
