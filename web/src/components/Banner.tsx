import type { Dict } from "@/content/types";
import { BASE_PATH, asset } from "@/lib/site";
import SplitCta from "./SplitCta";
import { ui } from "./template/classes";

/** Bandeau final du template, avec son image d'origine (public/images/bg-banner.png, lue par aside.css). */
export default function Banner({ t }: { t: Dict }) {
  return (
    <div className="mx-auto w-full py-14 pb-0 sm:py-16 xl:py-24 xl:pb-0">
      <div className={ui.shell}>
        <div
          className="bg-landing-banner rounded-2xl bg-cover bg-center px-6 py-16 text-center sm:px-8 sm:py-24 xl:py-32"
          style={BASE_PATH ? { backgroundImage: `url(${asset("/images/bg-banner.png")})` } : undefined}
          data-reveal=""
        >
          <div className="mb-8 pt-4 sm:mb-10 sm:pt-8">
            <h2 className={ui.h2}>
              {t.banner.titleLines[0]}
              <br />
              {t.banner.titleLines[1]}
            </h2>
          </div>
          <SplitCta t={t} size="large" />
        </div>
      </div>
    </div>
  );
}
