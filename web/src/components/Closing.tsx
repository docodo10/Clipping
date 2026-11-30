import type { Dict } from "@/content/types";
import { INVITE_URL } from "@/lib/site";

/** Bandeau bleu plein, comme sur la référence. */
export default function Closing({ t }: { t: Dict }) {
  return (
    <section aria-labelledby="closing-title" className="band mt-6">
      <div data-reveal="" className="shell py-16 text-center md:py-[76px]">
        <h2 id="closing-title" className="h-center text-white">
          {t.closing.title}
        </h2>
        <p className="mx-auto mt-5 max-w-[520px] text-[16px] leading-[1.65] text-[#f2f7ff]">{t.closing.body}</p>
        <div className="mt-7">
          <a href={INVITE_URL} className="btn btn-white">
            {t.cta.primary}
          </a>
        </div>
      </div>
    </section>
  );
}
