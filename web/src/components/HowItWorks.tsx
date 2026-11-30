import type { Dict } from "@/content/types";

export default function HowItWorks({ t }: { t: Dict }) {
  return (
    <section id="how-it-works" aria-labelledby="how-title" className="border-t border-line">
      <div className="shell pt-12 pb-16 md:pt-[160px] md:pb-[136px]">
        <h2 id="how-title" className="t-title inset">
          {t.how.title}
        </h2>
        <ol className="relative mt-10 grid gap-10 md:mt-[72px] md:grid-cols-4 md:gap-0">
          {/* Ligne de la frise */}
          <span aria-hidden="true" className="absolute top-0 bottom-0 left-[12px] w-px bg-line md:top-[12px] md:right-8 md:bottom-auto md:left-[44px] md:h-px md:w-auto" />
          {t.how.steps.map((s, i) => (
            <li key={s.title} className="relative pl-12 md:px-8">
              {/* Numéro dans une brique : remplace le libellé « Step 1 » en capitales. */}
              <span
                aria-hidden="true"
                className="absolute top-0 left-0 grid size-6 place-items-center rounded-[3px] border border-[#3e3e44] bg-bg-2 font-mono text-[12px] text-fg-2 md:left-8"
              >
                {i + 1}
              </span>
              <div className="pt-0.5 md:pt-[64px]">
                <h3 className="t-regular font-[510] text-fg-2">{s.title}</h3>
                <p className="t-regular mt-2 max-w-[272px] text-fg-3">{s.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
