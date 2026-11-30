import type { Dict } from "@/content/types";
import { FigBridge, FigModule, FigServers } from "./IsoFigures";

const FIGS = [FigModule, FigBridge, FigServers];

export default function Statement({ t }: { t: Dict }) {
  return (
    <section aria-labelledby="statement-title" className="pt-16 md:pt-[160px]">
      <div className="shell">
        <div className="inset">
          <h2 id="statement-title" className="t-title">
            {t.statement.lead}
          </h2>
          <p className="t-lead mt-5 max-w-[760px] text-fg-2 md:mt-6">{t.statement.rest}</p>
        </div>

        <ul className="mt-10 grid px-2 md:mt-[136px] md:grid-cols-3 md:px-8">
          {t.pillars.map((p, i) => {
            const Fig = FIGS[i];
            return (
              <li
                key={p.title}
                className="flex flex-col border-t border-hair py-8 md:h-[468px] md:border-t-0 md:border-r md:py-0 md:pr-8 md:last:border-r-0 md:[&:not(:first-child)]:pl-8"
              >
                <div className="flex flex-1 items-center justify-center pb-8 md:py-0">
                  <div className="w-[200px] md:w-[270px]">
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
