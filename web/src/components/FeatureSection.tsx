import type { Dict, Feature } from "@/content/types";
import { StatusSquare } from "./icons";
import CodesMock from "./mocks/CodesMock";
import EventsMock from "./mocks/EventsMock";
import ModerationMock from "./mocks/ModerationMock";
import StatsMock from "./mocks/StatsMock";

/** Mises en page variées : deux sections empilées, deux en colonnes (dont une inversée). */
const LAYOUT: Record<Feature["id"], "stacked" | "split" | "split-reverse"> = {
  codes: "stacked",
  events: "split",
  stats: "split-reverse",
  moderation: "stacked",
};

function Mock({ t, id, compact }: { t: Dict; id: Feature["id"]; compact: boolean }) {
  if (id === "codes") return <CodesMock t={t} />;
  if (id === "events") return <EventsMock t={t} compact={compact} />;
  if (id === "stats") return <StatsMock t={t} compact={compact} />;
  return <ModerationMock t={t} />;
}

function Items({ feature, columns }: { feature: Feature; columns: 1 | 2 }) {
  const half = Math.ceil(feature.items.length / 2);
  const cols = columns === 2 ? [feature.items.slice(0, half), feature.items.slice(half)] : [feature.items];
  return (
    <div className={columns === 2 ? "grid sm:grid-cols-2" : ""}>
      {cols.map((col, ci) => (
        <ul key={ci} className={`flex flex-col ${columns === 2 ? "inset" : ""} ${ci === 1 ? "sm:border-l sm:border-hair" : ""}`}>
          {col.map((item) => (
            <li key={item} className="t-regular flex min-h-7 items-center gap-2.5 text-fg-3">
              <StatusSquare className="size-2 shrink-0" color="#5a5e66" />
              {item}
            </li>
          ))}
        </ul>
      ))}
    </div>
  );
}

export default function FeatureSection({ t, feature, first }: { t: Dict; feature: Feature; first?: boolean }) {
  const layout = LAYOUT[feature.id];
  const titleId = `${feature.id}-title`;
  const sectionClass = `border-t border-line ${first ? "mt-16 md:mt-[136px]" : ""}`;

  const title = (
    <h2 id={titleId} className="t-title">
      {feature.titleLines[0]}
      <br />
      {feature.titleLines[1]}
    </h2>
  );
  const command = feature.command && (
    <p className="mt-6 md:mt-10">
      <code className="kbd-cmd text-[13px] md:text-[14px]">{feature.command}</code>
    </p>
  );

  if (layout !== "stacked") {
    const reverse = layout === "split-reverse";
    return (
      <section id={first ? "features" : undefined} aria-labelledby={titleId} className={sectionClass}>
        <div id={feature.id} className="shell grid gap-8 pt-10 pb-12 md:grid-cols-12 md:items-center md:gap-0 md:py-[160px]">
          <div className={`inset order-2 md:col-span-5 ${reverse ? "md:order-2 md:col-start-8" : "md:order-1"}`}>
            {title}
            <p className="t-lead mt-6 text-pretty">{feature.body}</p>
            {command}
            <h3 className="t-regular mt-10 text-fg-4">{t.featuresLabel}</h3>
            <div className="mt-3">
              <Items feature={feature} columns={1} />
            </div>
          </div>
          <div aria-hidden="true" className={`order-1 md:col-span-7 ${reverse ? "md:order-1 md:col-start-1 md:pr-8" : "md:order-2 md:col-start-6 md:pl-8"}`}>
            <Mock t={t} id={feature.id} compact />
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id={first ? "features" : undefined} aria-labelledby={titleId} className={sectionClass}>
      <div id={feature.id} className="shell flex flex-col pt-10 pb-12 md:pt-[168px] md:pb-32">
        <div className="order-2 grid gap-6 md:order-1 md:grid-cols-2 md:gap-0 md:pb-24">
          <div className="inset pt-8 md:pt-0">{title}</div>
          <div className="inset">
            <p className="t-lead max-w-[566px] text-pretty">{feature.body}</p>
            {command}
          </div>
        </div>
        <div aria-hidden="true" className="order-1 md:order-2">
          <Mock t={t} id={feature.id} compact={false} />
        </div>
        <div className="order-3 grid gap-4 pt-8 md:grid-cols-2 md:gap-0 md:pt-9">
          <h3 className="t-regular inset text-fg-4">{t.featuresLabel}</h3>
          <Items feature={feature} columns={2} />
        </div>
      </div>
    </section>
  );
}
