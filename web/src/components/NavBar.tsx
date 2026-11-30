"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import type { Dict } from "@/content/types";
import { INVITE_URL, type PagePath, localePath } from "@/lib/site";
import { Logo, navLinks } from "./nav";
import SplitCta from "./SplitCta";
import { tpl, ui } from "./template/classes";
import { Close, DiscordMark, Menu } from "./template/icons";

function Sheet({ t, path, open, onClose }: { t: Dict; path: PagePath; open: boolean; onClose: () => void }) {
  useEffect(() => {
    if (!open) return;
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const other = t.lang === "en" ? "fr" : "en";
  if (!mounted) return null;
  /* Rendu dans <body> : un ancêtre animé (filtre, transform) ne doit pas servir de cadre au menu plein écran. */
  return createPortal(
    <div className={`bx-sheet${open ? "" : " is-closed"}`} role="dialog" aria-modal="true" aria-label={t.nav.openMenu} inert={!open}>
      <div className="flex h-14 items-center justify-between px-4">
        <Logo t={t} className="h-8 w-auto" />
        <button type="button" className="text-primary flex size-9 items-center justify-center" aria-label={t.nav.closeMenu} onClick={onClose}>
          <Close className="size-5" />
        </button>
      </div>
      <nav className="px-6 pt-4">
        {navLinks(t).map((l, i) => (
          <a key={l.href} href={l.href} onClick={onClose} style={{ "--d": i } as React.CSSProperties}>
            {l.label}
          </a>
        ))}
        <a href={localePath(other, path)} hrefLang={other} onClick={onClose} style={{ "--d": 5 } as React.CSSProperties}>
          {t.nav.otherLanguage}
        </a>
      </nav>
      <div className="bx-sheet-foot p-6">
        <div role="group" data-slot="button-group" className={tpl.groupPlan}>
          <a href={INVITE_URL} data-slot="button" className={tpl.btnLarge} onClick={onClose}>
            <DiscordMark />
            {t.cta.primary}
          </a>
        </div>
      </div>
    </div>,
    document.body,
  );
}

/**
 * Deux barres comme dans le template : celle du hero, puis la barre collante qui apparaît une fois la première sortie de l'écran.
 * « static » : barre collante toujours visible (pages sans hero).
 */
export default function NavBar({ t, variant, path }: { t: Dict; variant: "hero" | "sticky" | "static"; path: PagePath }) {
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(variant === "static");

  useEffect(() => {
    if (variant !== "sticky") return;
    const target = document.getElementById("top-nav");
    if (!target) return;
    const io = new IntersectionObserver(([e]) => setShown(!e.isIntersecting), { threshold: 0 });
    io.observe(target);
    return () => io.disconnect();
  }, [variant]);

  const close = () => setOpen(false);
  const links = (
    <ul className={ui.navList}>
      {navLinks(t).map((l) => (
        <li key={l.href}>
          <a className={ui.navLink} href={l.href}>
            {l.label}
          </a>
        </li>
      ))}
    </ul>
  );
  const right = (
    <>
      <div className="hidden md:block">
        <SplitCta t={t} size="nav" />
      </div>
      <button type="button" className={ui.menuButton} aria-label={t.nav.openMenu} aria-expanded={open} onClick={() => setOpen(true)}>
        <Menu className="size-5" />
      </button>
      <Sheet t={t} path={path} open={open} onClose={close} />
    </>
  );

  if (variant === "hero") {
    return (
      <nav id="top-nav" className={`${ui.heroNav} bx-enter`} aria-label="Main">
        <Logo t={t} className="h-8 w-auto" />
        {links}
        {right}
      </nav>
    );
  }

  return (
    <nav className={`${ui.stickyNav}${shown ? "" : ` ${ui.stickyHidden}`}`} aria-label="Main" aria-hidden={!shown} inert={!shown}>
      <div className={ui.stickyInner}>
        <div className={ui.stickyShell}>
          <div className="flex items-center">
            <Logo t={t} className="h-8 w-auto" />
          </div>
          {links}
          {right}
        </div>
      </div>
    </nav>
  );
}
