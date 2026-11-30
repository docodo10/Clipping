import type { CSSProperties } from "react";
import type { Dict } from "@/content/types";
import { INVITE_URL } from "@/lib/site";
import { TitleWithMarks } from "./brand-marks";
import HeroDemo from "./HeroDemo";

const delay = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

export default function Hero({ t }: { t: Dict }) {
  return (
    <section aria-labelledby="hero-title">
      <div className="shell grid items-center gap-12 pt-12 pb-12 md:pt-16 lg:grid-cols-[minmax(0,1fr)_520px] lg:gap-10 lg:pt-20 lg:pb-16">
        <div>
          <h1 id="hero-title" className="h-hero rise">
            <TitleWithMarks text={t.hero.titleLines[0]} /> <br className="hidden sm:inline" />
            <TitleWithMarks text={t.hero.titleLines[1]} />
          </h1>
          <p className="rise mt-5 max-w-[30rem] text-[16px] leading-[1.65] text-fg-2 md:text-[17px]" style={delay(90)}>
            {t.hero.sub}
          </p>
          <div className="rise mt-7 flex flex-wrap gap-3" style={delay(180)}>
            <a href={INVITE_URL} className="btn btn-primary">
              {t.cta.primary}
            </a>
            <a href="#how-it-works" className="btn btn-violet">
              {t.cta.secondary}
            </a>
          </div>
        </div>

        <div className="rise" style={delay(220)}>
          <p className="sr-only">{t.hero.srDemo}</p>
          <div aria-hidden="true">
            <HeroDemo lang={t.lang} />
          </div>
        </div>
      </div>
    </section>
  );
}
