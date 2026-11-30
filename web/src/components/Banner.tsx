import type { Dict } from "@/content/types";
import { Clouds } from "./Hero";
import SplitCta from "./SplitCta";
import { ui } from "./template/classes";

/** Bandeau final du template, sur le dégradé du logo (le texte passe en blanc via bx-invert). */
export default function Banner({ t }: { t: Dict }) {
  return (
    <div className="mx-auto w-full py-14 pb-0 sm:py-16 xl:py-24 xl:pb-0">
      <div className={ui.shell}>
        <div className="bg-landing-banner bx-invert rounded-2xl bg-cover bg-center px-6 py-16 text-center sm:px-8 sm:py-24 xl:py-32" data-reveal="">
          <Clouds
            specs={[
              { x: "-8%", y: "-10%", w: "520px", t: "70s", delay: "-20s", o: 0.28 },
              { x: "64%", y: "40%", w: "620px", t: "85s", delay: "-50s", o: 0.22 },
            ]}
          />
          <div className="relative mb-8 pt-4 sm:mb-10 sm:pt-8">
            <h2 className={ui.h2}>
              {t.banner.titleLines[0]}
              <br />
              {t.banner.titleLines[1]}
            </h2>
          </div>
          <div className="relative">
            <SplitCta t={t} size="large" brand={false} />
          </div>
        </div>
      </div>
    </div>
  );
}
