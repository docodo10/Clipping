"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Apparitions au défilement : ajoute « is-in » aux éléments [data-reveal] et [data-observe] quand ils entrent à l'écran.
 * [data-observe="toggle"] retire la classe en sortant, pour mettre en pause les animations en boucle hors écran.
 * Sans JavaScript, la classe « js » n'est pas posée sur <html> et tout reste visible.
 */
export default function Motion() {
  const pathname = usePathname();

  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal], [data-observe]"));
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("is-in"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const el = e.target as HTMLElement;
          const toggle = el.dataset.observe === "toggle";
          if (e.isIntersecting) {
            el.classList.add("is-in");
            if (!toggle) io.unobserve(el);
          } else if (toggle) {
            el.classList.remove("is-in");
          }
        }
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.12 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [pathname]);

  return null;
}
