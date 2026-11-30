"use client";

import { useEffect, useRef, useState } from "react";
import type { Dict } from "@/content/types";
import { asset } from "@/lib/site";
import Glyph, { type GlyphName } from "./Glyph";
import { frame, frameStyle } from "./template/classes";

/** Repères de la boucle (ms). */
const TYPE_START = 900;
const CHAR_MS = 36;
const SEND = 3300;
const CARD = 4300;
const COUNT_START = 5000;
const COUNT_END = 10200;
const FADE = 12600;
const LOOP = 13200;
const FINAL_USES = 128;
const TICK = 50;

const easeOut = (x: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);

type P = { className?: string };
const icon = (d: string, size = "size-5") =>
  function Icon({ className }: P) {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false" className={className ?? size}>
        <path d={d} fill="currentColor" />
      </svg>
    );
  };

/* Pictos de la barre d'outils du template (tracés d'origine). */
const Back = icon(
  "M13.793 5.29289C14.1835 4.90237 14.8165 4.90237 15.207 5.29289C15.5976 5.68342 15.5976 6.31643 15.207 6.70696L9.91406 11.9999L15.207 17.2929C15.5976 17.6834 15.5976 18.3164 15.207 18.707C14.8165 19.0975 14.1835 19.0975 13.793 18.707L7.79297 12.707C7.40245 12.3164 7.40245 11.6834 7.79297 11.2929L13.793 5.29289Z",
);
const Forward = icon(
  "M8.79295 5.29289C9.18348 4.90237 9.81649 4.90237 10.207 5.29289L16.207 11.2929C16.5975 11.6834 16.5975 12.3164 16.207 12.707L10.207 18.707C9.81649 19.0975 9.18348 19.0975 8.79295 18.707C8.40243 18.3164 8.40243 17.6834 8.79295 17.2929L14.0859 11.9999L8.79295 6.70696C8.40243 6.31643 8.40243 5.68342 8.79295 5.29289Z",
);
const Reload = icon(
  "M2.97168 12C2.97168 7.02944 7.00111 3.00001 11.9717 3C14.5244 3 16.3773 3.92433 18 5.42676V4C18 3.44772 18.4477 3 19 3C19.5523 3 20 3.44772 20 4V7C20 8.10455 19.1046 9 18 9H15C14.4477 9 14 8.55228 14 8C14 7.44772 14.4477 7 15 7H16.7559C15.3725 5.6802 13.9451 5 11.9717 5C8.10567 5.00001 4.97168 8.13401 4.97168 12C4.97168 15.866 8.10567 19 11.9717 19C15.0179 19 17.6117 17.0531 18.5732 14.333C18.7574 13.8125 19.329 13.5398 19.8496 13.7236C20.3703 13.9077 20.643 14.4793 20.459 15C19.2238 18.494 15.8918 21 11.9717 21C7.00111 21 2.97168 16.9706 2.97168 12Z",
  "size-4",
);
const Minimize = icon("M3 12C3 11.4477 3.44772 11 4 11H20C20.5523 11 21 11.4477 21 12C21 12.5523 20.5523 13 20 13H4C3.44772 13 3 12.5523 3 12Z", "size-3");
const Maximize = icon(
  "M19 7C19 5.89542 18.1046 5 17 5H7C5.89543 5 5 5.89543 5 7V17C5 18.1046 5.89542 19 7 19H17C18.1046 19 19 18.1046 19 17V7ZM21 17C21 19.2092 19.2092 21 17 21H7C4.79088 21 3 19.2092 3 17V7C3 4.79087 4.79087 3 7 3H17C19.2092 3 21 4.79088 21 7V17Z",
  "size-3",
);
const CloseWin = icon(
  "M16.793 5.79289C17.1835 5.40237 17.8165 5.40237 18.207 5.79289C18.5975 6.18342 18.5975 6.81643 18.207 7.20696L13.414 11.9999L18.207 16.7929C18.5975 17.1834 18.5975 17.8164 18.207 18.207C17.8165 18.5975 17.1835 18.5975 16.793 18.207L12 13.414L7.20702 18.207C6.81649 18.5975 6.18348 18.5975 5.79295 18.207C5.40243 17.8164 5.40243 17.1834 5.79295 16.7929L10.5859 11.9999L5.79295 7.20696C5.40243 6.81643 5.40243 6.18342 5.79295 5.79289C6.18348 5.40237 6.81649 5.40237 7.20702 5.79289L12 10.5859L16.793 5.79289Z",
  "size-3",
);
const Caret = icon(
  "M7.29297 9.29289C6.90245 9.68342 6.90245 10.3164 7.29297 10.707L11.2929 14.7069C11.6834 15.0974 12.3166 15.0974 12.7071 14.7069L16.707 10.707L16.7082 10.7058C17.0976 10.3152 17.0972 9.68304 16.707 9.29289C16.3165 8.90237 15.6835 8.90237 15.293 9.29289L12 12.5859L8.70703 9.29289C8.31651 8.90237 7.68349 8.90237 7.29297 9.29289Z",
  "size-3 shrink-0",
);
/** Dièse des salons (dessiné ici). */
const Hash = icon(
  "M10.08 3.01a1 1 0 0 1 .91 1.07L10.7 7.5h3.99l.31-3.58a1 1 0 1 1 1.99.17L16.7 7.5H19a1 1 0 1 1 0 2h-2.47l-.35 4H18.5a1 1 0 1 1 0 2h-2.49l-.32 3.58a1 1 0 1 1-1.99-.17l.3-3.41h-3.99l-.31 3.58a1 1 0 1 1-1.99-.17L8 15.5H5.5a1 1 0 1 1 0-2h2.67l.35-4H6a1 1 0 1 1 0-2h2.69l.32-3.58a1 1 0 0 1 1.07-.91ZM10.53 9.5l-.35 4h3.99l.35-4h-3.99Z",
);

/** Met en bleu les noms d'options (code:, reward:…), comme les pastilles de Discord. */
function Typed({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\b[a-z]+:)/).map((part, i) =>
        /^[a-z]+:$/.test(part) ? <em key={i}>{part}</em> : <span key={i}>{part}</span>,
      )}
    </>
  );
}

function Channel({ name, active, children }: { name: string; active?: boolean; children?: React.ReactNode }) {
  return (
    <div className={active ? frame.itemActive : frame.item}>
      <span className={frame.itemIcon}>
        <Hash className={frame.itemIconSvg} />
      </span>
      <span className={frame.itemLabel}>{name}</span>
      {children}
    </div>
  );
}

const tiles: GlyphName[] = ["home", "users", "megaphone", "calendar", "pie", "cog"];

export default function HeroDemo({ t }: { t: Dict }) {
  const d = t.hero.demo;
  const stage = useRef<HTMLDivElement>(null);
  const [time, setTime] = useState(0);
  const [still, setStill] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setStill(true);
      setTime(COUNT_END + 500);
      return;
    }
    let visible = false;
    let timer: ReturnType<typeof setInterval> | null = null;
    const run = () => {
      if (timer || !visible || document.hidden) return;
      timer = setInterval(() => setTime((v) => (v + TICK) % LOOP), TICK);
    };
    const stop = () => {
      if (timer) clearInterval(timer);
      timer = null;
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) run();
      else stop();
    });
    if (stage.current) io.observe(stage.current);
    const onVis = () => (document.hidden ? stop() : run());
    document.addEventListener("visibilitychange", onVis);
    return () => {
      stop();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  const typedChars = still ? 0 : Math.max(0, Math.min(d.command.length, Math.floor((time - TYPE_START) / CHAR_MS)));
  const typing = time >= TYPE_START && time < SEND;
  const sent = time >= SEND;
  const card = time >= CARD;
  const uses = Math.round(FINAL_USES * easeOut((time - COUNT_START) / (COUNT_END - COUNT_START)));
  const counting = time >= COUNT_START && time < COUNT_END;
  const fading = !still && time >= FADE;

  return (
    <div ref={stage} className={frame.stage}>
      <div className="relative h-full w-full" role="img" aria-label={t.hero.srDemo}>
        <div
          aria-hidden="true"
          className={frame.shadow}
          style={{
            background:
              "radial-gradient(48% 6% at 50% 88%, rgba(0, 0, 0, 0.28) 0%, rgba(0, 0, 0, 0.16) 42%, rgba(0, 0, 0, 0) 100%), radial-gradient(56% 10% at 50% 92%, rgba(0, 0, 0, 0.14) 0%, rgba(0, 0, 0, 0.07) 48%, rgba(0, 0, 0, 0) 100%)",
            WebkitMaskImage: "linear-gradient(to right, transparent 0%, black 80px, black calc(100% - 80px), transparent 100%)",
            maskImage: "linear-gradient(to right, transparent 0%, black 80px, black calc(100% - 80px), transparent 100%)",
          }}
        />
        <div className={`${frame.frameWrap} bx-enter-frame`} aria-hidden="true">
          <div style={frameStyle} data-browser-frame="true" className={frame.frame}>
            {/* Barre latérale en verre : serveur, raccourcis, salons. */}
            <div className={frame.sidebar}>
              <div className={frame.sideHead}>
                <div className={frame.sideHeadLeft}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- icône décorative */}
                  <img src={asset("/brand/tile-96.png")} alt="" width={20} height={20} className="size-5 shrink-0 rounded-full object-cover" />
                  <span className="truncate">{d.server}</span>
                  <Caret />
                </div>
                <div className={frame.sideHeadBtn}>
                  <Glyph name="bell" className="size-4" />
                </div>
              </div>
              <div className={frame.tileGrid}>
                {tiles.map((g) => (
                  <div key={g} className={frame.tile}>
                    <Glyph name={g} className="size-4" />
                  </div>
                ))}
              </div>
              <div className={frame.section}>
                <div className={frame.sectionHead}>{d.categories[0]}</div>
                {d.channels.info.map((c, i) => (
                  <Channel key={c} name={c}>
                    {i === 1 && sent && !card && (
                      <span className="text-muted-foreground">
                        <span className={frame.spinner} />
                      </span>
                    )}
                    {i === 1 && card && (
                      <span className="text-muted-foreground">
                        <span className={`${frame.dot} bx-pop`} />
                      </span>
                    )}
                  </Channel>
                ))}
              </div>
              <div className={frame.sectionRule}>
                <div className={frame.sectionHead}>{d.categories[2]}</div>
                {d.channels.staff.map((c) => (
                  <Channel key={c} name={c} active={c === d.active} />
                ))}
              </div>
              <div className={frame.sectionLast}>
                <div className={frame.sectionHead}>{d.categories[1]}</div>
                {d.channels.community.map((c) => (
                  <Channel key={c} name={c} />
                ))}
              </div>
            </div>

            {/* Panneau blanc : barre d'outils du template, puis le salon. */}
            <div className={frame.pane}>
              <div className={frame.toolbar}>
                <div className={frame.toolBtn}>
                  <Back />
                </div>
                <div className={frame.toolBtn}>
                  <Forward />
                </div>
                <div className={frame.toolBtn}>
                  <Reload />
                </div>
                <div className={frame.address}>
                  <Hash className="size-4 shrink-0" />
                  <span className="text-sm font-medium">{d.active}</span>
                  <div className={`${frame.addressRule} bx-hairline`} />
                  <span className="font-semimedium truncate text-sm">{d.topic}</span>
                </div>
                <div className={frame.toolBtn}>
                  <Glyph name="users" className="size-4" />
                </div>
                <div aria-hidden="true" className={frame.windowBtns}>
                  <div className={frame.windowBtn}>
                    <Minimize />
                  </div>
                  <div className={frame.windowBtn}>
                    <Maximize />
                  </div>
                  <div className={frame.windowBtn}>
                    <CloseWin />
                  </div>
                </div>
              </div>
              <div className="min-h-0 flex-1">
                <div className="relative h-full overflow-hidden">
                  <div className="absolute inset-0">
                    <div className={frame.paneBody}>
                      <div className={`bx-feed${fading ? " is-fading" : ""}`}>
                        <div className="bx-msg">
                          <div className="bx-avatar" style={{ background: "#e8833a" }}>
                            M
                          </div>
                          <div>
                            <div className="bx-msg-meta">
                              {d.earlierAuthor}
                              <small>{d.earlierTime}</small>
                            </div>
                            {d.earlierText}
                          </div>
                        </div>

                        <div className={`bx-msg${sent ? "" : " is-hidden"}`}>
                          <div className="bx-avatar">
                            {/* eslint-disable-next-line @next/next/no-img-element -- avatar décoratif */}
                            <img src={asset("/brand/tile-96.png")} alt="" width={40} height={40} />
                          </div>
                          <div className="min-w-0">
                            <div className="bx-used">
                              {d.you} {d.used} <code>/code create</code>
                            </div>
                            <div className="bx-msg-meta">
                              {d.botName}
                              <span className="bx-app-tag">{d.appTag}</span>
                              <small>{d.justNow}</small>
                            </div>
                            {!card && (
                              <div className="bx-typing">
                                <i />
                                <i />
                                <i />
                              </div>
                            )}
                            <div className={`bx-card${card ? "" : " is-hidden"}`}>
                              <div className="bx-card-title">
                                <span className="bx-tile">
                                  <Glyph name="coupon" />
                                </span>
                                <span>
                                  <code>{d.game.code}</code> {d.cardTitle[1]}
                                </span>
                              </div>
                              <hr />
                              <div className="bx-card-fields">
                                <div>
                                  <b>{d.fields.reward[0]}</b>
                                  {d.fields.reward[1]}
                                </div>
                                <div>
                                  <b>{d.fields.ends[0]}</b>
                                  {d.fields.ends[1]}
                                </div>
                                <div>
                                  <b>{d.fields.uses}</b>
                                  <span className={`bx-count${counting ? " is-bump" : ""}`}>{uses}</span>
                                </div>
                                <div>
                                  <b>{d.fields.posted[0]}</b>
                                  <span style={{ color: "var(--bx-blue)" }}>{d.fields.posted[1]}</span>
                                </div>
                              </div>
                              <div className="bx-card-btns">
                                <span>
                                  <Glyph name="cloud" />
                                  {d.buttons[0]}
                                </span>
                                <span>
                                  <Glyph name="copy" />
                                  {d.buttons[1]}
                                </span>
                                <span className="is-danger">{d.buttons[2]}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="bx-composer">
                        {typing && typedChars > 0 ? (
                          <span className="is-typed">
                            <Typed text={d.command.slice(0, typedChars)} />
                          </span>
                        ) : (
                          <span>{d.composer}</span>
                        )}
                        {typing && <span className="bx-caret" />}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
