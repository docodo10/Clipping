import type { CSSProperties } from "react";
import type { Dict } from "@/content/types";
import { Highlight, Icon } from "./icons";

export default function Faq({ t }: { t: Dict }) {
  return (
    <section id="faq" aria-labelledby="faq-title" className="shell scroll-mt-24 py-16 md:py-24">
      <h2 id="faq-title" data-reveal="" className="h-center text-center">
        <Highlight text={t.faq.title} />
      </h2>
      <ul className="mx-auto mt-10 flex max-w-[760px] flex-col gap-3">
        {t.faq.items.map((item, i) => (
          <li key={item.q} data-reveal="" style={{ "--d": `${Math.min(i, 4) * 60}ms` } as CSSProperties}>
            <details className="faq card transition-colors open:border-line-2">
              <summary className="flex cursor-pointer items-center justify-between gap-5 rounded-2xl px-5 py-4 text-[16px] leading-6 font-medium text-white">
                {item.q}
                <span className="faq-icon">
                  <Icon name="plus" className="size-4" />
                </span>
              </summary>
              <p className="px-5 pb-5 text-[15px] leading-[1.65] text-fg-2">{item.a}</p>
            </details>
          </li>
        ))}
      </ul>
    </section>
  );
}
