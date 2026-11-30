import type { Dict } from "@/content/types";
import { FigBridge, FigModule, FigServers } from "./IsoFigures";

const FIGS = [FigModule, FigBridge, FigServers];

export default function Statement({ t }: { t: Dict }) {
  return (
    <section aria-labelledby="statement-title" className="pt-16 md:pt-[160px]">
      <div className="shell">
        <h2 id="statement-title" className="t-title inset max-w-[1250px]">
          <strong className="font-[510] text-fg">{t.statement.lead}</strong>{" "}
          <span className="text-fg-3">{t.statement.rest}</span>
        </h2>

        <ul tabIndex={0} aria-label={t.statement.lead} className="-mx-4 mt-12 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 md:mx-0 md:mt-[136px] md:grid md:snap-none md:grid-cols-3 md:gap-0 md:overflow-visible md:px-8 md:pb-0">
          {t.pillars.map((p, i) => {
            const Fig = FIGS[i];
            return (
              <li
                key={p.title}
                className="flex w-[328px] shrink-0 snap-start flex-col rounded-md border border-hair bg-bg-1 px-6 pt-6 pb-7 md:h-[468px] md:w-auto md:rounded-none md:border-0 md:border-r md:bg-transparent md:p-0 md:pr-8 md:last:border-r-0 md:[&:not(:first-child)]:pl-8"
              >
                <span className="t-mono hidden text-fg-4 md:block">Fig 0.{i + 1}</span>
                <div className="flex flex-1 items-center justify-center py-8 md:py-0">
                  <div className="w-[220px] md:w-[270px]">
                    <Fig />
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  <h3 className="t-regular font-[510] text-fg-2">{p.title}</h3>
                  <p className="t-regular max-w-[368px] text-fg-3">{p.body}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
