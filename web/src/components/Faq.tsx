"use client";

import { useId, useState } from "react";
import type { Dict } from "@/content/types";
import { Plus } from "./template/icons";

/** Accordéon : la hauteur s'ouvre en douceur (grid-template-rows), une question à la fois. */
export default function Faq({ t }: { t: Dict }) {
  const [open, setOpen] = useState<number | null>(0);
  const base = useId();
  return (
    <div className="w-full border-b border-black/6">
      {t.faq.items.map((it, i) => {
        const isOpen = open === i;
        const id = `${base}-${i}`;
        return (
          <div key={it.q} className={`bx-faq border-t border-black/6${isOpen ? " is-open" : ""}`} data-reveal="" style={{ "--d": i } as React.CSSProperties}>
            <h3>
              <button
                type="button"
                className="text-primary flex w-full items-center justify-between gap-4 py-5 text-left text-base font-medium xl:text-lg"
                aria-expanded={isOpen}
                aria-controls={id}
                onClick={() => setOpen(isOpen ? null : i)}
              >
                {it.q}
                <Plus className="bx-faq-icon size-5 shrink-0 text-muted-foreground" />
              </button>
            </h3>
            <div id={id} role="region" className="bx-faq-body" inert={!isOpen}>
              <div>
                <p className="text-muted-foreground pb-5 text-base xl:text-lg">{it.a}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
