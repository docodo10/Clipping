import type { Dict } from "@/content/types";
import { INVITE_URL } from "@/lib/site";
import HeroDemo from "./HeroDemo";

export default function Hero({ t }: { t: Dict }) {
  return (
    <section aria-labelledby="hero-title" className="pt-[132px] md:pt-[200px]">
      <div className="shell">
        <div className="inset">
          <h1 id="hero-title" className="t-display max-w-[343px] md:max-w-none">
            {t.hero.titleLines[0]} <br className="hidden md:inline" />
            {t.hero.titleLines[1]}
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

      <div className="relative mx-auto mt-12 max-w-[1440px] md:mt-[51px]">
        {/* Panneau de fond : noir en haut, gris clair sous le cadre (valeurs de Linear). */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 bottom-0 rounded-md md:inset-x-3"
          style={{
            backgroundImage:
              "radial-gradient(52.53% 57.5% at 50% 100%, rgb(8 9 10 / 0) 0%, rgb(8 9 10 / 0.5) 100%), linear-gradient(rgb(8 9 10) 10%, rgb(208 214 224) 100%)",
          }}
        />
        <div className="relative px-4 pb-8 md:px-[60px] md:pb-12">
          <p className="sr-only">{t.hero.srDemo}</p>
          <div aria-hidden="true">
            <HeroDemo lang={t.lang} />
          </div>
        </div>
      </div>
    </section>
  );
}
