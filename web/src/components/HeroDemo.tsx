"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { en } from "@/content/en";
import { fr } from "@/content/fr";
import type { Lang } from "@/content/types";
import { SITE_NAME } from "@/lib/site";
import {
  At,
  ChevronDown,
  Compose,
  Hash,
  LogoMark,
  PlusCircle,
  Search,
  SendUp,
  SlashBox,
  StatusSquare,
  WindowControls,
} from "./icons";

const COMMAND = "/code create NOEL 500 gems 48h";
const COMMAND_HEAD = "/code create";
const FINAL_USES = 128;
const BARS = 14;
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
    let at = 900;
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
    <div className="grid overflow-hidden rounded-md border border-hair bg-frame-inner p-1.5 md:h-[720px] md:p-2 lg:grid-cols-[232px_1fr]">
      {/* Barre des salons */}
      <div className="hidden flex-col py-2 pr-4 pl-2 lg:flex">
        <div className="flex h-8 items-center justify-between pl-1.5">
          <div className="flex items-center gap-2 text-[13px] font-[510] text-fg">
            <span className="grid size-[18px] place-items-center rounded-[5px] bg-[#d4b144] text-[10px] font-bold text-bg">Y</span>
            {t.studio}
            <ChevronDown className="size-3 text-fg-3" />
          </div>
          <div className="flex items-center gap-1 text-fg-3">
            <span className="grid size-7 place-items-center">
              <Search className="size-4" />
            </span>
            <span className="grid size-7 place-items-center rounded-[3px] border border-hair">
              <Compose className="size-3.5" />
            </span>
          </div>
        </div>
        <p className="mt-6 flex items-center gap-1 pl-2 text-[12px] text-fg-3">
          {t.channelsLabel}
          <ChevronDown className="size-2.5" />
        </p>
        <ul className="mt-1.5 flex flex-col gap-0.5">
          {t.channels.map((c, i) => (
            <li
              key={c}
              className={`flex h-[30px] items-center gap-2.5 rounded-md pl-2 text-[13px] font-[510] ${i === 1 ? "bg-white/5 text-fg" : "text-fg-2"}`}
            >
              <Hash className="size-4 text-fg-3" />
              {c}
            </li>
          ))}
        </ul>
        <p className="mt-6 flex items-center gap-1 pl-2 text-[12px] text-fg-3">
          {t.appsLabel}
          <ChevronDown className="size-2.5" />
        </p>
        <div className="mt-1.5 flex h-[30px] items-center gap-2.5 pl-2 text-[13px] font-[510] text-fg-2">
          <LogoMark className="size-4 text-fg-2" />
          {SITE_NAME}
          <span className="rounded-[4px] border border-hair px-1 text-[10px] leading-4 text-fg-3">{t.bot}</span>
        </div>
      </div>

      {/* Salon + panneau du jeu */}
      <div className="flex min-w-0 flex-col overflow-hidden rounded border border-hair-soft bg-bg-1">
        <div className="flex h-11 shrink-0 items-center justify-between border-b border-hair-soft px-4">
          <div className="flex min-w-0 items-center gap-2 text-[13px]">
            <Hash className="size-4 shrink-0 text-fg-3" />
            <span className="font-[510] text-fg">{t.channels[1]}</span>
            <span className="hidden truncate text-fg-3 sm:inline">· {t.topic}</span>
          </div>
          <span className="chip">{t.demoTag}</span>
        </div>

        <div className="grid min-h-0 flex-1 md:grid-cols-[1fr_minmax(320px,400px)]">
          {/* Discussion */}
          <div className="flex min-w-0 flex-col justify-between gap-6 px-4 pt-6 pb-4 md:px-14 md:pt-10 md:pb-6">
            <div className="flex flex-col gap-5">
              <Message color="#68cc58" initial="M" author={t.earlierAuthor} time={t.earlierTime} className="hidden sm:flex">
                {t.earlierText}
              </Message>
              <Message color="#4ea7fc" initial="T" author={t.replyAuthor} time={t.replyTime} className="hidden sm:flex">
                {t.replyText}
              </Message>
              {sent && (
                <div data-demo="sent">
                  <Message color="#4ea7fc" initial="T" author={t.you} time={t.justNow}>
                    <span className="kbd-cmd">{COMMAND_HEAD}</span> NOEL 500 gems 48h
                  </Message>
                </div>
              )}
              {created && (
                <div data-demo="bot" className="rounded border border-hair-soft bg-bg-2 p-3.5">
                  <div className="flex items-center gap-2 text-[13px]">
                    <span className="grid size-6 place-items-center rounded-md border border-hair bg-bg-1">
                      <LogoMark className="size-3.5 text-fg" />
                    </span>
                    <span className="font-[510] text-fg">{SITE_NAME}</span>
                    <span className="rounded-[4px] border border-hair px-1 text-[10px] leading-4 text-fg-3">{t.bot}</span>
                    <span className="text-[12px] text-fg-3">{t.justNow}</span>
                  </div>
                  <p className="mt-2 text-[14px] leading-[21px] text-fg">{t.botActive("NOEL")}</p>
                  <p className="text-[13px] leading-5 text-fg-3">{t.botReward}</p>
                  {active && (
                    <p data-demo="announce" className="mt-2 flex items-center gap-1.5 text-[13px] text-fg-3">
                      <Hash className="size-3.5" />
                      {t.botAnnounced}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Zone de saisie */}
            <div className="rounded-md border border-hair bg-bg-2 px-3.5 pt-3 pb-2.5">
              <div data-demo="composer" data-placeholder={t.composerPlaceholder} className="min-h-[42px] text-[15px] leading-6">
                {draft.length === 0 ? (
                  <span className="text-fg-4">
                    {phase === "idle" || sent ? <span className="caret mr-px inline-block h-[18px] w-px translate-y-[3px] bg-fg" /> : null}
                    {t.composerPlaceholder}
                  </span>
                ) : (
                  <span className="text-fg">
                    {draft.length >= COMMAND_HEAD.length ? (
                      <>
                        <span className="kbd-cmd">{COMMAND_HEAD}</span>
                        {draft.slice(COMMAND_HEAD.length)}
                      </>
                    ) : (
                      draft
                    )}
                    <span className="caret ml-px inline-block h-[18px] w-px translate-y-[3px] bg-fg" />
                  </span>
                )}
              </div>
              <div className="mt-2 flex items-center justify-between text-fg-3">
                <div className="flex items-center gap-3">
                  <PlusCircle className="size-5" />
                  <At className="size-4" />
                  <SlashBox className="size-4" />
                </div>
                <span data-demo="send" className={`grid size-7 place-items-center rounded-[3px] ${draft ? "bg-invert text-bg" : "bg-white/5 text-fg-3"}`}>
                  <SendUp className="size-3.5" />
                </span>
              </div>
            </div>
          </div>

          {/* Panneau du jeu */}
          <div className="min-w-0 px-3 pb-3 md:py-4 md:pr-3.5 md:pl-0">
            <div className="window flex h-full flex-col bg-bg-2">
              <div className="flex h-11 items-center justify-between border-b border-hair-soft px-4">
                <span className="text-[13px] font-[510] text-fg">{t.panelTitle}</span>
                <WindowControls className="h-3.5 w-16 text-fg-3" />
              </div>
              <div className="flex flex-1 flex-col p-4">
                <p className="text-[12px] text-fg-3">{t.sectionCodes}</p>
                <ul className="mt-2 flex flex-col gap-2">
                  {created && (
                    <li data-demo="code" className="flex items-center justify-between rounded border border-hair bg-bg-3 px-3.5 py-3">
                      <div>
                        <p className="font-mono text-[15px] font-semibold tracking-wide text-fg">NOEL</p>
                        <p className="text-[12px] text-fg-3">
                          {t.reward} · {t.expires}
                        </p>
                      </div>
                      <span data-demo="status" data-active={t.active} data-creating={t.creating} className="chip">
                        <StatusSquare className="size-2.5" color={active ? "var(--color-green)" : "var(--color-yellow)"} />
                        {active ? t.active : t.creating}
                      </span>
                    </li>
                  )}
                  <li className="flex items-center justify-between rounded border border-hair-soft px-3.5 py-3">
                    <div>
                      <p className="font-mono text-[15px] font-semibold tracking-wide text-fg-3">{t.oldCode}</p>
                      <p className="text-[12px] text-fg-4">
                        {t.oldReward} · {t.oldEnded}
                      </p>
                    </div>
                    <span className="chip text-fg-3">
                      <StatusSquare className="size-2.5" color="#5a5e66" />
                      {t.expired}
                    </span>
                  </li>
                </ul>

                <div className="mt-5 border-t border-hair-soft pt-4">
                  <p className="text-[12px] text-fg-3">{t.usesLabel}</p>
                  <div className="mt-1 flex items-end justify-between gap-4">
                    <div>
                      <p data-demo="uses" className="font-mono text-[44px] leading-[48px] font-medium tracking-[-0.03em] text-fg tabular-nums">
                        {nf.format(created ? total : 0)}
                      </p>
                      <p className="text-[12px] text-fg-3">{t.usesSince}</p>
                    </div>
                    <div data-demo="bars" className="flex h-12 items-end gap-[3px]">
                      {bars.map((b, i) => (
                        <span
                          key={i}
                          className={`block w-[7px] rounded-[2px] ${b ? "bg-green" : "bg-white/10"}`}
                          style={{ height: `${Math.max(3, (b / maxBar) * 48)}px` }}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                <p data-demo="live" className="mt-auto flex items-center gap-2 pt-5 text-[12px] text-fg-2">
                  <StatusSquare className="size-2.5" color={active ? "var(--color-green)" : "#5a5e66"} />
                  {t.allServers}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Message({
  color,
  initial,
  author,
  time,
  children,
  className = "flex",
}: {
  color: string;
  initial: string;
  author: string;
  time: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`${className} gap-3`}>
      <span className="grid size-7 shrink-0 place-items-center rounded-md text-[12px] font-semibold text-bg" style={{ background: color }}>
        {initial}
      </span>
      <div className="min-w-0">
        <p className="flex items-baseline gap-2 text-[13px]">
          <span className="font-[510] text-fg">{author}</span>
          <span className="text-[12px] text-fg-3">{time}</span>
        </p>
        <p className="mt-0.5 text-[14px] leading-[21px] text-fg-2">{children}</p>
      </div>
    </div>
  );
}
