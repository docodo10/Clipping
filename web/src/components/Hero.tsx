import type { Dict } from "@/content/types";
import { INVITE_URL } from "@/lib/site";
import { TitleWithMarks } from "./brand-marks";
import HeroDemo from "./HeroDemo";

export default function Hero({ t }: { t: Dict }) {
  return (
    <section aria-labelledby="hero-title" className="pt-[132px] md:pt-[200px]">
      <div className="shell">
        <div className="inset">
          <h1 id="hero-title" className="t-display max-w-[343px] md:max-w-none">
            <TitleWithMarks text={t.hero.titleLines[0]} /> <br className="hidden md:inline" />
            <TitleWithMarks text={t.hero.titleLines[1]} />
          </h1>
          <div className="mt-5 flex flex-col gap-5 md:mt-8 md:flex-row md:items-center md:justify-between md:gap-10">
            <p className="t-regular max-w-[290px] text-fg-3 md:max-w-[720px]">{t.hero.sub}</p>
            <div className="flex flex-wrap items-center gap-3">
              <a href={INVITE_URL} className="btn btn-md btn-light md:h-11 md:px-5 md:text-[16px]">
                {t.cta.primary}
              </a>
              <a href="#how-it-works" className="btn btn-md btn-dark md:h-11 md:px-5 md:text-[16px]">
                {t.cta.secondary}
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="relative mx-auto mt-10 max-w-[1440px] md:mt-[51px]">
        {/* Plaque de base : aplat vert avec grille, la démo posée dessus. */}
        <div aria-hidden="true" className="baseplate absolute inset-0 md:inset-x-3 md:rounded-[4px]" />
        <div className="relative px-4 py-4 md:px-[60px] md:py-12">
          <p className="sr-only">{t.hero.srDemo}</p>
          <div aria-hidden="true">
            <HeroDemo lang={t.lang} />
          </div>
        </div>
      </div>
    </section>
  );
}
