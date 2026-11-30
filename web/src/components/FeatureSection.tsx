import type { Dict, Feature } from "@/content/types";
import { Plus } from "./icons";
import CodesMock from "./mocks/CodesMock";
import EventsMock from "./mocks/EventsMock";
import ModerationMock from "./mocks/ModerationMock";
import StatsMock from "./mocks/StatsMock";

const MOCKS = { codes: CodesMock, events: EventsMock, stats: StatsMock, moderation: ModerationMock };

export default function FeatureSection({ t, feature, first }: { t: Dict; feature: Feature; first?: boolean }) {
  const Mock = MOCKS[feature.id];
  const half = Math.ceil(feature.items.length / 2);
  const cols = [feature.items.slice(0, half), feature.items.slice(half)];
  const titleId = `${feature.id}-title`;

  return (
    <section
      id={first ? "features" : undefined}
      aria-labelledby={titleId}
      className={`border-t border-line ${first ? "mt-16 md:mt-[136px]" : ""}`}
    >
      <div id={feature.id} className="shell flex flex-col pt-10 pb-12 md:pt-[168px] md:pb-32">
        <div className="order-2 grid gap-6 md:order-1 md:grid-cols-2 md:gap-0 md:pb-24">
          <h2 id={titleId} className="t-title inset pt-8 md:pt-0">
            {feature.titleLines[0]}
            <br />
            {feature.titleLines[1]}
          </h2>
          <div className="inset">
            <p className="t-lead max-w-[566px] text-pretty">{feature.body}</p>
            {feature.command && (
              <p className="mt-6 md:mt-[50px]">
                <code className="kbd-cmd text-[13px] md:text-[14px]">{feature.command}</code>
              </p>
            )}
          </div>
        </div>

        <div aria-hidden="true" className="order-1 md:order-2">
          <Mock t={t} />
        </div>

        <div className="order-3 grid gap-4 pt-8 md:grid-cols-2 md:gap-0 md:pt-9">
          <h3 className="t-regular inset text-fg-4">{t.featuresLabel}</h3>
          <div className="grid sm:grid-cols-2">
            {cols.map((col, ci) => (
              <ul key={ci} className={`inset flex flex-col ${ci === 1 ? "sm:border-l sm:border-hair" : ""}`}>
                {col.map((item) => (
                  <li key={item.title}>
                    <details className="group">
                      <summary className="t-regular inline-flex min-h-7 cursor-pointer items-center gap-2 rounded text-fg-3 hover:text-fg">
                        {item.title}
                        <Plus className="size-3 group-open:rotate-45" />
                      </summary>
                      <p className="t-small mb-2 max-w-[280px] text-fg-3">{item.body}</p>
                    </details>
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
