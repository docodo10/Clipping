"use client";

import { useEffect, useRef, useState } from "react";
import type { Dict } from "@/content/types";
import Glyph from "./Glyph";
import { ChevronDown } from "./template/icons";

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
    <div ref={stage} className="bx-stage" role="img" aria-label={t.hero.srDemo}>
      <div className="bx-window bx-enter-window" aria-hidden="true">
        <div className="bx-rail">
          <div className="bx-rail-item">
            <Glyph name="home" className="size-4" />
          </div>
          <div className="bx-rail-sep" />
          <div className="bx-rail-item is-active" style={{ background: "var(--bx-grad)", color: "#fff" }}>
            <Glyph name="controller" className="size-5" />
          </div>
          <div className="bx-rail-item">A</div>
          <div className="bx-rail-item">R</div>
          <div className="bx-rail-item">
            <Glyph name="add" className="size-4" />
          </div>
        </div>

        <aside className="bx-side">
          <div className="bx-side-head">
            {d.server}
            <ChevronDown className="size-4" />
          </div>
          {(
            [
              [d.categories[0], d.channels.info],
              [d.categories[1], d.channels.community],
              [d.categories[2], d.channels.staff],
            ] as const
          ).map(([cat, chans]) => (
            <div key={cat}>
              <div className="bx-side-cat">{cat}</div>
              {chans.map((c) => (
                <div key={c} className={`bx-side-ch${c === d.active ? " is-active" : ""}`}>
                  <b>#</b>
                  {c}
                </div>
              ))}
            </div>
          ))}
        </aside>

        <div className="bx-chat">
          <div className="bx-chat-head">
            <span style={{ fontSize: 18 }}>#</span>
            {d.active}
            <span>· {d.topic}</span>
          </div>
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
                {/* eslint-disable-next-line @next/next/no-img-element -- petit avatar décoratif */}
                <img src="/brand/tile-96.png" alt="" width={40} height={40} />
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
  );
}
