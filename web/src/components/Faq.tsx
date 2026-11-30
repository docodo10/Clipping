import type { Dict } from "@/content/types";
import { Plus } from "./icons";

export default function Faq({ t }: { t: Dict }) {
  return (
    <section id="faq" aria-labelledby="faq-title" className="border-t border-line">
      <div className="shell grid gap-8 pt-12 pb-16 md:grid-cols-2 md:gap-0 md:pt-[160px] md:pb-[136px]">
        <h2 id="faq-title" className="t-title inset">
          {t.faq.title}
        </h2>
        <div className="inset">
          <ul className="border-t border-hair-soft">
            {t.faq.items.map((item) => (
              <li key={item.q} className="border-b border-hair-soft">
                <details className="group">
                  <summary className="flex cursor-pointer items-start justify-between gap-6 py-4 text-[17px] leading-[27.2px] text-fg-2 hover:text-fg">
                    {item.q}
                    <Plus className="mt-2 size-3 shrink-0 text-fg-3 group-open:rotate-45" />
                  </summary>
                  <p className="t-regular max-w-[566px] pb-5 text-fg-3">{item.a}</p>
                </details>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
