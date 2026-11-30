import type { Dict } from "@/content/types";
import { INVITE_URL } from "@/lib/site";

export default function Closing({ t }: { t: Dict }) {
  return (
    <section aria-labelledby="closing-title" className="shell flex flex-col items-center gap-10 pt-20 pb-28 text-center md:pt-[200px] md:pb-[224px]">
      <h2 id="closing-title" className="t-cta max-w-[1150px] text-balance md:text-wrap">
        {t.closing.titleLines[0]} <br className="hidden md:inline" />
        {t.closing.titleLines[1]}
      </h2>
      <div className="flex flex-wrap justify-center gap-3">
        <a href={INVITE_URL} className="btn btn-lg btn-light">
          {t.cta.primary}
        </a>
        <a href="#how-it-works" className="btn btn-lg btn-dark">
          {t.cta.secondary}
        </a>
      </div>
    </section>
  );
}
