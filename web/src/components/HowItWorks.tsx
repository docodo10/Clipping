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
          <span aria-hidden="true" className="absolute top-0 bottom-0 left-[12px] w-px bg-line md:top-[5px] md:right-8 md:bottom-auto md:left-[37px] md:h-px md:w-auto" />
          {t.how.steps.map((s) => (
            <li key={s.title} className="relative pl-10 md:px-8">
              <span
                aria-hidden="true"
                className="absolute top-1 left-[7px] grid size-[11px] place-items-center rounded-full bg-bg ring-1 ring-[#3e3e44] md:top-0 md:left-8"
              >
                <span className="size-[5px] rounded-full bg-fg-3" />
              </span>
              <div className="md:pt-[64px]">
                <h3 className="t-regular font-[510] text-fg-2">{s.title}</h3>
                <p className="t-regular mt-2 text-fg-3">{s.body}</p>
                <p className="t-mono mt-5 text-fg-4">{s.label}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
