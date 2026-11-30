import type { Dict } from "@/content/types";
import HeroDemo from "./HeroDemo";
import NavBar from "./NavBar";
import SplitCta from "./SplitCta";
import { ui } from "./template/classes";
import { Chevron } from "./template/icons";

type CloudSpec = { x: string; y: string; w: string; t: string; delay: string; o?: number };

/** Nuages en dégradés radiaux (pas d'image) : ils dérivent lentement, en transform seulement. */
export function Clouds({ specs }: { specs: CloudSpec[] }) {
  return (
    <div className="bx-clouds" aria-hidden="true">
      {specs.map((c, i) => (
        <div
          key={i}
          className="bx-cloud"
          style={{ "--x": c.x, "--y": c.y, "--w": c.w, "--t": c.t, "--delay": c.delay, "--o": c.o ?? 0.9 } as React.CSSProperties}
        >
          <i />
        </div>
      ))}
    </div>
  );
}

export default function Hero({ t }: { t: Dict }) {
  return (
    <div className={ui.heroOuter}>
      {/* Fond d'origine du template : ciel et nuages (public/template/background.webp). */}
      <div className={ui.heroCard} style={{ backgroundImage: "url(/template/background.webp)" }}>
        <NavBar t={t} variant="hero" path="" />
        <header className={ui.heroHeader}>
          <a className={`${ui.badge} bx-enter`} style={{ "--d": 1 } as React.CSSProperties} href="#setup">
            <span>{t.hero.badge}</span>
            <Chevron className="-mr-1.5 size-3 opacity-50" />
          </a>
          <h1 className={`${ui.h1} mb-8 font-normal!`}>
            <span className="bx-enter inline-block" style={{ "--d": 2 } as React.CSSProperties}>
              {t.hero.titleLines[0]}
            </span>
            <br />
            <span className="bx-enter inline-block" style={{ "--d": 3 } as React.CSSProperties}>
              <span className="bx-grad-text">{t.hero.titleLines[1]}</span>
            </span>
          </h1>
          <div className="bx-enter" style={{ "--d": 4 } as React.CSSProperties}>
            <SplitCta t={t} size="hero" />
          </div>
        </header>
        <div className="relative z-1 -mb-32 w-full">
          <HeroDemo t={t} />
        </div>
        <div className={ui.heroBorder} />
      </div>
    </div>
  );
}
