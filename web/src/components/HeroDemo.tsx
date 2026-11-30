"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { en } from "@/content/en";
import { fr } from "@/content/fr";
import type { Lang } from "@/content/types";
import { SITE_NAME } from "@/lib/site";
import { Icon, LogoMark } from "./icons";

const COMMAND = "/code create NOEL 500 gems 48h";
const COMMAND_HEAD = "/code create";
const FINAL_USES = 128;
const BARS = 12;
/** Incréments fixes : la montée paraît irrégulière mais reste identique à chaque lecture. */
const STEPS = [1, 0, 2, 1, 1, 3, 2, 0, 4, 2, 3, 1, 5, 2, 4, 3, 2, 6, 3, 4, 2, 5, 7, 3, 4, 6, 3, 5, 8, 4, 6, 3, 7, 5, 4, 6, 8, 5, 3, 6];

type Phase = "idle" | "typing" | "sent" | "creating" | "active";

function bucketsFor(ticks: number) {
  const bars = Array<number>(BARS).fill(0);
  let total = 0;
  for (let i = 0; i < ticks && i < STEPS.length; i++) {
    const inc = Math.min(STEPS[i], FINAL_USES - total);
    total += inc;
    bars[Math.floor((i / STEPS.length) * BARS)] += inc;
  }
  return { bars, total: ticks >= STEPS.length ? FINAL_USES : total };
}

const float = (dur: string, delay = "0s", r = "0deg") => ({ "--dur": dur, "--delay": delay, "--r": r }) as CSSProperties;

export default function HeroDemo({ lang }: { lang: Lang }) {
  const t = (lang === "fr" ? fr : en).hero.demo;
  const [typed, setTyped] = useState(0);
  const [phase, setPhase] = useState<Phase>("idle");
  const [ticks, setTicks] = useState(0);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setTyped(COMMAND.length);
      setPhase("active");
      setTicks(STEPS.length);
      return;
    }
    const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));
    let at = 1300;
    later(() => setPhase("typing"), at);
    for (let i = 1; i <= COMMAND.length; i++) {
      at += i <= COMMAND_HEAD.length ? 55 : 70;
      later(() => setTyped(i), at);
    }
    at += 500;
    later(() => setPhase("sent"), at);
    at += 700;
    later(() => setPhase("creating"), at);
    at += 800;
    later(() => setPhase("active"), at);
    at += 400;
    for (let i = 1; i <= STEPS.length; i++) {
      at += 110;
      later(() => setTicks(i), at);
    }
    const list = timers.current;
    return () => list.forEach((id) => window.clearTimeout(id));
  }, []);

  const { bars, total } = useMemo(() => bucketsFor(ticks), [ticks]);
  const maxBar = Math.max(8, ...bars);
  const sent = phase === "sent" || phase === "creating" || phase === "active";
  const created = phase === "creating" || phase === "active";
  const active = phase === "active";
  const draft = sent ? "" : COMMAND.slice(0, typed);
  const nf = new Intl.NumberFormat(lang === "fr" ? "fr-FR" : "en-US");

  return (
    <div className="relative mx-auto w-full max-w-[520px] md:h-[516px]">
      {/* Orbe du bot */}
      <div className="relative mx-auto -mb-11 size-[168px] md:absolute md:top-0 md:right-1 md:mb-0 md:size-[250px]">
        <span className="orb-ring" />
        <span className="orb-ring orb-ring-2" />
        <div className="orb grid size-full place-items-center rounded-full">
          <LogoMark className="size-[40%] text-white" cut="#0a5bd6" />
        </div>
        <span className="orb-status hidden md:block" />
      </div>

      {/* Tuiles flottantes et liaison vers le jeu */}
      <span className="tile tile-dark float absolute top-[322px] left-3 hidden size-12 md:grid" style={float("5s")}>
        <Icon name="hash" className="size-5 text-blue-hi" />
      </span>
      <span className="tile tile-yellow float absolute top-[440px] left-[112px] hidden size-10 md:grid" style={float("6.5s", "-2s", "-8deg")}>
        <Icon name="gem" className="size-5" />
      </span>
      <svg className="pointer-events-none absolute inset-0 hidden size-full md:block" viewBox="0 0 520 516" fill="none">
        <path className="wire" d="M120 244C120 356 170 400 232 400" />
        <circle cx="232" cy="400" r="3.5" fill="#4c9aff" />
      </svg>

      {/* Salon Discord */}
      <div className="glass relative z-10 md:absolute md:top-3 md:left-0 md:w-[310px]">
        <div className="flex h-10 items-center justify-between border-b border-line px-3.5">
          <span className="flex items-center gap-1.5 text-[13px] font-semibold text-white">
            <Icon name="hash" className="size-4 text-fg-3" />
            {t.channel}
          </span>
          <span className="chip">{t.demoTag}</span>
        </div>
        <div className="demo-log flex h-[130px] flex-col justify-end gap-2.5 overflow-hidden px-3.5 pb-1">
          <Line avatar={<Avatar color="#68cc58">M</Avatar>} author={t.earlierAuthor} time={t.earlierTime}>
            {t.earlierText}
          </Line>
          <div data-demo="sent" hidden={!sent} className="demo-in shrink-0">
            <Line avatar={<Avatar color="#4ea7fc">T</Avatar>} author={t.you} time={t.justNow}>
              <span className="kbd-cmd">{COMMAND_HEAD}</span> NOEL 500 gems 48h
            </Line>
          </div>
          <div data-demo="bot" hidden={!created} className="demo-in shrink-0">
            <Line
              avatar={
                <span className="grid size-[22px] shrink-0 place-items-center rounded-full bg-blue">
                  <LogoMark className="size-3 text-white" cut="#0668e6" />
                </span>
              }
              author={SITE_NAME}
              tag={t.bot}
              time={t.justNow}
            >
              {t.botActive("NOEL")}{" "}
              <span data-demo="announce" hidden={!active} className="text-fg-3">
                {t.botAnnounced}
              </span>
            </Line>
          </div>
        </div>
        <div className="m-2.5 mt-2 flex h-11 items-center gap-2 rounded-xl border border-line bg-card-2 pr-1.5 pl-3">
          <div data-demo="composer" data-placeholder={t.composerPlaceholder} className="min-w-0 flex-1 truncate text-[13.5px] leading-5">
            {draft.length === 0 ? (
              <span className="text-fg-3">
                {phase === "idle" || sent ? <span className="caret mr-px inline-block h-4 w-px translate-y-[3px] bg-white" /> : null}
                {t.composerPlaceholder}
              </span>
            ) : (
              <span className="text-white">
                {draft.length >= COMMAND_HEAD.length ? (
                  <>
                    <span className="kbd-cmd">{COMMAND_HEAD}</span>
                    {draft.slice(COMMAND_HEAD.length)}
                  </>
                ) : (
                  draft
                )}
                <span className="caret ml-px inline-block h-4 w-px translate-y-[3px] bg-white" />
              </span>
            )}
          </div>
          <span data-demo="send" className={`demo-send ${draft ? "on" : ""}`}>
            <Icon name="send" className="size-3.5" />
          </span>
        </div>
      </div>

      {/* Panneau du jeu */}
      <div className="glass relative z-10 mt-3 md:absolute md:right-0 md:bottom-0 md:mt-0 md:w-[288px]">
        <div className="flex h-10 items-center justify-between border-b border-line px-3.5">
          <span className="text-[13px] font-semibold text-white">{t.panelTitle}</span>
          <span className="flex gap-1.5">
            <i className="size-2 rounded-full bg-white/15" />
            <i className="size-2 rounded-full bg-white/15" />
            <i className="size-2 rounded-full bg-white/15" />
          </span>
        </div>
        <div className="p-3.5">
          <div className="h-[58px]">
            <div data-demo="empty" hidden={created} className="grid h-full place-items-center rounded-xl border border-dashed border-line-2 text-[12.5px] text-fg-3">
              {t.noCode}
            </div>
            <div data-demo="code" hidden={!created} className="demo-in flex h-full items-center justify-between rounded-xl border border-line bg-card-2 px-3.5">
              <div>
                <p className="font-mono text-[15px] leading-5 font-semibold tracking-wide text-white">NOEL</p>
                <p className="text-[11.5px] leading-4 text-fg-3">
                  {t.reward} · {t.expires}
                </p>
              </div>
              <span data-demo="status" data-state={active ? "active" : "creating"} data-active={t.active} data-creating={t.creating} className="status">
                <i />
                {active ? t.active : t.creating}
              </span>
            </div>
          </div>

          <p className="mt-4 text-[11.5px] leading-4 text-fg-3">{t.usesLabel}</p>
          <div className="mt-0.5 flex items-end justify-between gap-3">
            <div>
              <p data-demo="uses" className="font-mono text-[38px] leading-[42px] font-medium tracking-[-0.03em] text-white tabular-nums">
                {nf.format(created ? total : 0)}
              </p>
              <p className="text-[11.5px] leading-4 text-fg-3">{t.usesSince}</p>
            </div>
            <div data-demo="bars" className="flex h-11 items-end gap-[3px]">
              {bars.map((b, i) => (
                <span key={i} className={`demo-bar ${b ? "on" : ""}`} style={{ height: `${Math.max(3, (b / maxBar) * 44)}px` }} />
              ))}
            </div>
          </div>

          <p data-demo="live" data-on={active ? "" : undefined} className="live mt-4 flex items-center gap-2 border-t border-line pt-3 text-[12px] leading-4 text-fg-2">
            <i className="live-dot" />
            {t.allServers}
          </p>
        </div>
      </div>
    </div>
  );
}

function Avatar({ color, children }: { color: string; children: ReactNode }) {
  return (
    <span className="grid size-[22px] shrink-0 place-items-center rounded-full text-[10.5px] font-bold text-[#05060c]" style={{ background: color }}>
      {children}
    </span>
  );
}

function Line({ avatar, author, tag, time, children }: { avatar: ReactNode; author: string; tag?: string; time: string; children: ReactNode }) {
  return (
    <div className="flex shrink-0 gap-2.5">
      {avatar}
      <div className="min-w-0">
        <p className="flex items-center gap-1.5 text-[12.5px] leading-4">
          <span className="font-semibold text-white">{author}</span>
          {tag && <span className="bot-tag">{tag}</span>}
          <span className="text-[11px] text-fg-3">{time}</span>
        </p>
        <p className="mt-0.5 text-[13px] leading-[18px] text-fg-2">{children}</p>
      </div>
    </div>
  );
}
