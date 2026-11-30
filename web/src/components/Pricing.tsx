import type { Dict } from "@/content/types";
import { CONTACT_URL, INVITE_URL } from "@/lib/site";
import { CheckCircle } from "./icons";

export default function Pricing({ t }: { t: Dict }) {
  return (
    <section id="pricing" aria-labelledby="pricing-title" className="border-t border-line">
      <div className="shell pt-12 pb-16 md:pt-[160px] md:pb-[136px]">
        <h2 id="pricing-title" className="t-title inset">
          {t.pricing.title}
        </h2>
        <div className="mt-10 grid gap-12 md:mt-16 md:grid-cols-2 md:gap-y-16 lg:grid-cols-4 lg:gap-0">
          {t.pricing.plans.map((p, i) => (
            <section
              key={p.name}
              aria-labelledby={`plan-${i}`}
              className={`inset flex flex-col ${i > 0 ? "lg:border-l lg:border-hair-soft" : ""}`}
            >
              <hgroup>
                <h3 id={`plan-${i}`} className="text-[24px] leading-[31.92px] font-[590] tracking-[-0.012em] text-fg">
                  {p.name}
                </h3>
                <p className="mt-1.5 text-[17px] leading-[27.2px]">
                  <span className="font-[510] text-fg-2">{p.price}</span>
                  {p.per && <span className="text-fg-3"> {p.per}</span>}
                </p>
              </hgroup>
              <p className="mt-4 flex h-[60px] items-center border-y border-hair-soft text-[14px] leading-[21px] tracking-[-0.013em] text-fg-3">
                {p.note}
              </p>
              <ul className="mt-6 flex flex-1 flex-col gap-4">
                {p.items.map((item) => (
                  <li key={item} className="t-small flex items-center gap-2 text-fg-2">
                    <CheckCircle className="size-4 shrink-0 text-fg-2" />
                    {item}
                  </li>
                ))}
              </ul>
              <div className="mt-10 flex gap-2 lg:mt-12">
                <a
                  href={p.primaryHref === "invite" ? INVITE_URL : CONTACT_URL}
                  className={`btn btn-md flex-1 ${p.primaryStyle === "light" ? "btn-light" : "btn-dark"}`}
                >
                  {p.primaryLabel}
                </a>
                {p.secondaryLabel && (
                  <a href={CONTACT_URL} className="btn btn-md btn-dark flex-1">
                    {p.secondaryLabel}
                  </a>
                )}
              </div>
            </section>
          ))}
        </div>
        <p className="t-small inset mt-12 text-fg-4">{t.pricing.footnote}</p>
      </div>
    </section>
  );
}
