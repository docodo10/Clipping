"use client";

import { useEffect } from "react";

/**
 * Effets de page, sans état React :
 * apparition au défilement, en-tête transparent en haut de page, lueur des cartes sous le pointeur,
 * lien de navigation de la section visible.
 * Sans JavaScript ou avec « animations réduites », tout le contenu reste simplement visible.
 */
export default function Effects() {
  useEffect(() => {
    const cleanups: (() => void)[] = [];
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!reduce && "IntersectionObserver" in window) {
      const io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (e.isIntersecting) {
              e.target.classList.add("rv-in");
              io.unobserve(e.target);
            }
          }
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
      );
      // Seuls les éléments encore sous l'écran sont masqués : rien ne clignote au chargement.
      document.querySelectorAll<HTMLElement>("[data-reveal]").forEach((el) => {
        if (el.classList.contains("rv-in")) return;
        if (el.getBoundingClientRect().top > window.innerHeight * 0.92) {
          el.classList.add("rv");
          io.observe(el);
        }
      });
      cleanups.push(() => io.disconnect());
    }

    const header = document.querySelector<HTMLElement>("[data-header]");
    if (header) {
      const onScroll = () => header.toggleAttribute("data-at-top", window.scrollY < 8);
      onScroll();
      window.addEventListener("scroll", onScroll, { passive: true });
      cleanups.push(() => window.removeEventListener("scroll", onScroll));
    }

    const onMove = (e: PointerEvent) => {
      const card = e.target instanceof Element ? e.target.closest<HTMLElement>(".spot") : null;
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - r.left}px`);
      card.style.setProperty("--my", `${e.clientY - r.top}px`);
    };
    document.addEventListener("pointermove", onMove, { passive: true });
    cleanups.push(() => document.removeEventListener("pointermove", onMove));

    const links = Array.from(document.querySelectorAll<HTMLAnchorElement>("a[data-nav]"));
    if (links.length && "IntersectionObserver" in window) {
      const spy = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            const link = links.find((l) => l.hash === `#${e.target.id}`);
            if (!link) continue;
            if (e.isIntersecting) link.setAttribute("aria-current", "true");
            else link.removeAttribute("aria-current");
          }
        },
        { rootMargin: "-45% 0px -50% 0px" },
      );
      links.forEach((l) => {
        const section = document.getElementById(l.hash.slice(1));
        if (section) spy.observe(section);
      });
      cleanups.push(() => spy.disconnect());
    }

    return () => cleanups.forEach((fn) => fn());
  }, []);

  return null;
}
