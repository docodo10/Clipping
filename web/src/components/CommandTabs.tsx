"use client";

import { useLayoutEffect, useRef, useState } from "react";
import type { Dict } from "@/content/types";
import Glyph, { type GlyphName } from "./Glyph";
import { tpl } from "./template/classes";

const tabIcons: Record<string, GlyphName> = { codes: "coupon", events: "calendar", players: "users", server: "hierarchy" };

/**
 * Onglets du template (liste, indicateur qui glisse, panneau). Les lignes reprennent la mise en page du tableau de scores
 * d'origine : nom à gauche, détail au milieu, valeur à droite.
 */
export default function CommandTabs({ t }: { t: Dict }) {
  const c = t.commands;
  const [active, setActive] = useState(0);
  const list = useRef<HTMLDivElement>(null);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const [ind, setInd] = useState<{ x: number; w: number; h: number; y: number } | null>(null);

  useLayoutEffect(() => {
    const measure = () => {
      const b = buttons.current[active];
      if (!b) return;
      setInd({ x: b.offsetLeft, w: b.offsetWidth, h: b.offsetHeight, y: b.offsetTop });
    };
    measure();
    window.addEventListener("resize", measure);
    document.fonts?.ready.then(measure);
    return () => window.removeEventListener("resize", measure);
  }, [active]);

  const onKey = (e: React.KeyboardEvent) => {
    const n = c.tabs.length;
    let next = active;
    if (e.key === "ArrowRight") next = (active + 1) % n;
    else if (e.key === "ArrowLeft") next = (active - 1 + n) % n;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = n - 1;
    else return;
    e.preventDefault();
    setActive(next);
    buttons.current[next]?.focus();
  };

  const tab = c.tabs[active];
  return (
    <div data-orientation="horizontal" data-slot="tabs" aria-label={c.tabsLabel} className="group/tabs flex data-horizontal:flex-col w-full gap-6 md:gap-10">
      <div ref={list} data-orientation="horizontal" role="tablist" data-slot="tabs-list" data-variant="default" className={tpl.tabsList} onKeyDown={onKey}>
        {ind && (
          <span
            role="presentation"
            data-slot="tabs-indicator"
            className={`${tpl.tabsIndicator} bx-tabs-indicator`}
            style={{ top: 0, left: 0, width: ind.w, height: ind.h, transform: `translateX(${ind.x}px) translateY(${ind.y}px)` }}
          />
        )}
        {c.tabs.map((tb, i) => (
          <button
            key={tb.id}
            ref={(el) => {
              buttons.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`cmd-tab-${tb.id}`}
            aria-selected={i === active}
            aria-controls={`cmd-panel-${tb.id}`}
            tabIndex={i === active ? 0 : -1}
            data-active={i === active ? "" : undefined}
            data-orientation="horizontal"
            data-slot="tabs-trigger"
            className={tpl.tabsTrigger}
            onClick={() => setActive(i)}
          >
            {tb.label}
          </button>
        ))}
      </div>
      <div
        role="tabpanel"
        id={`cmd-panel-${tab.id}`}
        aria-labelledby={`cmd-tab-${tab.id}`}
        tabIndex={0}
        data-slot="tabs-content"
        className="flex-1 text-sm outline-none order-1"
      >
        <div key={tab.id} className="border-y border-black/6">
          {tab.rows.map((r, k) => (
            <div
              key={r.name}
              className="flex h-11 items-center gap-4 border-t border-black/6 first:border-t-0 max-md:px-3 lg:h-14 bx-row"
              style={{ "--k": k } as React.CSSProperties}
            >
              <div className="flex h-full w-28 min-w-0 items-center gap-1.5 md:w-40 md:gap-2 xl:w-50">
                <span className="bx-tile bx-row-icon">
                  <Glyph name={tabIcons[tab.id] ?? "flash"} />
                </span>
                <div className="flex min-w-0 items-baseline gap-1.5">
                  <span className="text-primary truncate text-sm font-medium md:text-base">{r.name}</span>
                </div>
              </div>
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <span className="bx-kbd min-w-0 truncate">{r.example}</span>
              </div>
              <div className="text-primary flex h-full w-16 items-center justify-end text-sm font-medium tabular-nums md:w-22 md:text-base xl:w-26">
                <span className="bx-grad-text">{r.result}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
