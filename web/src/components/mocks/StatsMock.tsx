import type { Dict } from "@/content/types";
import { BotHeader, WindowBar } from "./parts";

/** Courbe journalière fixe : creux la nuit, pic en soirée (données d'illustration). */
const CURVE = Array.from({ length: 48 }, (_, i) => {
  const h = i / 2;
  const base = 0.28 + 0.5 * Math.max(0, Math.sin(((h - 7) / 24) * Math.PI * 2 - 0.3));
  const wobble = 0.05 * Math.sin(i * 1.7) + 0.03 * Math.cos(i * 0.9);
  return Math.min(1, Math.max(0.12, base + wobble + (h > 18 ? 0.18 : 0)));
});

export default function StatsMock({ t, compact = false }: { t: Dict; compact?: boolean }) {
  const m = t.mocks.stats;
  const fr = t.lang === "fr";
  const n = (v: number) => new Intl.NumberFormat(fr ? "fr-FR" : "en-US").format(v);
  const tiles = [
    { label: m.online, value: n(1204) },
    { label: m.peak, value: n(2310) },
    { label: m.record, value: n(8512), sub: fr ? "2 nov." : "Nov 2" },
    { label: m.update, value: m.updateValue, small: true },
  ];
  return (
    <div className={compact ? "relative" : "relative md:h-[560px]"}>
      {/* Graphique */}
      <div className={`fade-x absolute top-8 right-0 bottom-4 left-[38%] hidden ${compact ? "" : "md:block"}`}>
        <div className="window flex h-full flex-col bg-bg-1 py-6 pr-12 pl-28">
          <p className="text-[13px] font-[510] text-fg-2">{m.chartTitle}</p>
          <div className="relative mt-6 flex-1">
            <div aria-hidden="true" className="absolute inset-0 flex flex-col justify-between">
              {[0, 1, 2, 3].map((k) => (
                <span key={k} className="border-t border-dashed border-hair-soft" />
              ))}
            </div>
            <div className="relative flex h-full items-end gap-[5px]">
              {CURVE.map((v, i) => (
                <span
                  key={i}
                  className={`block flex-1 rounded-t-[2px] ${i === CURVE.length - 1 ? "bg-green" : "bg-white/15"}`}
                  style={{ height: `${Math.round(v * 100)}%` }}
                />
              ))}
            </div>
          </div>
          <div className="mt-3 flex justify-between text-[12px] text-fg-3">
            {m.hours.map((h) => (
              <span key={h}>{h}</span>
            ))}
          </div>
        </div>
      </div>

      {/* Salon de stats */}
      <div className={`window relative flex flex-col bg-bg-2 ${compact ? "" : "md:absolute md:top-0 md:left-0 md:h-[540px] md:w-[46%]"}`}>
        <WindowBar title={m.channel} tag={t.mocks.example} />
        <div className="p-5 pt-8">
          <BotHeader time={m.edited} />
          <div className="mt-3 grid grid-cols-2 gap-px overflow-hidden rounded border border-hair-soft bg-hair-soft">
            {tiles.map((tile) => (
              <div key={tile.label} className="bg-bg-3 p-4">
                <p className="text-[12px] text-fg-3">{tile.label}</p>
                <p className={`mt-1 font-mono tracking-[-0.02em] text-fg ${tile.small ? "text-[15px] leading-7" : "text-[26px] leading-8"}`}>{tile.value}</p>
                {tile.sub && <p className="text-[12px] text-fg-3">{tile.sub}</p>}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
