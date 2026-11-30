import type { Dict, FeatureId } from "@/content/types";
import { Icon, type IconName } from "./icons";

export const FEATURE_TILE: Record<FeatureId, { icon: IconName; tone: string }> = {
  codes: { icon: "gem", tone: "tile-yellow" },
  events: { icon: "calendar", tone: "tile-blue" },
  stats: { icon: "chart", tone: "tile-green" },
  moderation: { icon: "flag", tone: "tile-red" },
};

/** Carte sous le héros : les quatre fonctions, en accès direct. */
export default function Strip({ t }: { t: Dict }) {
  return (
    <section aria-labelledby="strip-title" className="shell">
      <div data-reveal="" className="spot flex flex-col gap-7 rounded-2xl border border-line bg-[rgb(9_9_17/0.7)] px-6 py-7 md:flex-row md:items-center md:justify-between md:px-10 md:py-8">
        <h2 id="strip-title" className="text-[26px] leading-[1.15] font-bold tracking-[-0.015em] md:text-[31px]">
          {t.strip.titleLines[0]}
          <br />
          {t.strip.titleLines[1]}
        </h2>
        <ul className="grid grid-cols-4 gap-2 md:flex md:gap-5">
          {t.strip.tiles.map((tile) => {
            const { icon, tone } = FEATURE_TILE[tile.id];
            return (
              <li key={tile.id}>
                <a href={`#${tile.id}`} className="group flex flex-col items-center gap-2 rounded-xl">
                  <span className={`tile ${tone} size-14 transition-transform duration-300 group-hover:-translate-y-1.5`}>
                    <Icon name={icon} className="size-6" />
                  </span>
                  <span className="text-[12px] leading-4 text-fg-3 transition-colors group-hover:text-white">{tile.label}</span>
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
