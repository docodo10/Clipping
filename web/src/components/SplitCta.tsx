"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { Dict } from "@/content/types";
import { CONTACT_URL, INVITE_URL } from "@/lib/site";
import Glyph from "./Glyph";
import { tpl } from "./template/classes";
import { ChevronDown, DiscordMark } from "./template/icons";

const sizes = {
  nav: { group: tpl.groupNav, btn: tpl.btnNav },
  hero: { group: tpl.groupHero, btn: tpl.btnHero },
  large: { group: tpl.groupLarge, btn: tpl.btnLarge },
  plan: { group: tpl.groupPlan, btn: tpl.btnLarge },
} as const;

/** Groupe de boutons noir du template (bouton + séparateur + menu), logo Discord à gauche, menu à deux entrées. */
export default function SplitCta({ t, size, label }: { t: Dict; size: keyof typeof sizes; label?: string }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const menuId = useId();
  const { group, btn } = sizes[size];

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={root} className={size === "plan" ? "relative w-full" : "relative inline-block"}>
      <div role="group" data-slot="button-group" className={group}>
        <a href={INVITE_URL} data-slot="button" className={btn}>
          {size !== "nav" && <DiscordMark />}
          <span className="font-[450]">{label ?? t.cta.primary}</span>
        </a>
        <div data-orientation="vertical" role="separator" aria-orientation="vertical" data-slot="button-group-separator" className={tpl.separator} />
        <button
          type="button"
          data-slot="dropdown-menu-trigger"
          aria-label={t.cta.more}
          aria-haspopup="menu"
          aria-expanded={open}
          aria-controls={menuId}
          className={tpl.triggerNav}
          onClick={() => setOpen((o) => !o)}
        >
          <ChevronDown className="size-4" />
        </button>
      </div>
      <div id={menuId} role="menu" className={`bx-menu${open ? "" : " is-closed"}`}>
        <a role="menuitem" href={INVITE_URL} tabIndex={open ? 0 : -1} onClick={() => setOpen(false)}>
          <span className="bx-tile">
            <Glyph name="userAdd" />
          </span>
          <span>
            {t.cta.primary}
            <small>{t.cta.inviteHint}</small>
          </span>
        </a>
        {CONTACT_URL && (
          <a role="menuitem" href={CONTACT_URL} tabIndex={open ? 0 : -1} onClick={() => setOpen(false)}>
            <span className="bx-tile">
              <Glyph name="chat" />
            </span>
            <span>
              {t.cta.contact}
              <small>{t.cta.contactHint}</small>
            </span>
          </a>
        )}
      </div>
    </div>
  );
}
