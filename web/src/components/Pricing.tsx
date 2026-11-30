import type { CSSProperties } from "react";
import type { Dict } from "@/content/types";
import { CONTACT_URL, INVITE_URL } from "@/lib/site";
import { Highlight, Icon } from "./icons";

export default function Pricing({ t }: { t: Dict }) {
  return (
    <section id="pricing" aria-labelledby="pricing-title" className="shell scroll-mt-24 py-16 md:py-24">
      <div className="text-center">
        <h2 id="pricing-title" data-reveal="" className="h-center">
          <Highlight text={t.pricing.title} />
        </h2>
        <p data-reveal="" className="mx-auto mt-5 max-w-[540px] text-[16px] leading-[1.65] text-fg-2">
          {t.pricing.intro}
        </p>
      </div>
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {t.pricing.plans.map((p, i) => (
          <section
            key={p.name}
            aria-labelledby={`plan-${i}`}
            data-reveal=""
            style={{ "--d": `${i * 80}ms` } as CSSProperties}
            className={`spot lift flex flex-col rounded-2xl border p-6 ${p.featured ? "plan-featured" : "card"}`}
          >
            <h3 id={`plan-${i}`} className="text-[15px] leading-5 font-semibold text-fg-2">
              {p.name}
            </h3>
            <p className="mt-3 flex flex-wrap items-baseline gap-x-1.5">
              <span className="text-[34px] leading-10 font-bold tracking-[-0.02em] text-white">{p.price}</span>
              {p.per && <span className="text-[13.5px] text-fg-3">{p.per}</span>}
            </p>
            <p className="mt-1.5 text-[13.5px] leading-5 text-fg-3">{p.note}</p>
            <ul className="mt-5 flex flex-1 flex-col gap-3 border-t border-line pt-5">
              {p.items.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-[14px] leading-5 text-fg-2">
                  <Icon name="check" className="mt-0.5 size-4 shrink-0 text-blue-hi" />
                  {item}
                </li>
              ))}
            </ul>
            <a href={p.primaryHref === "invite" ? INVITE_URL : CONTACT_URL} className={`btn mt-7 ${p.featured ? "btn-primary" : "btn-dark"}`}>
              {p.primaryLabel}
            </a>
          </section>
        ))}
      </div>
      <p className="mt-6 text-center text-[13px] leading-5 text-fg-3">{t.pricing.footnote}</p>
    </section>
  );
}
