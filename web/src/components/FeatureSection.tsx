import type { Dict, Feature } from "@/content/types";
import { INVITE_URL } from "@/lib/site";
import FeatureMock from "./FeatureMocks";
import { Highlight, Icon } from "./icons";

/** Sections alternées : visuel à gauche puis à droite, comme sur la référence. */
export default function FeatureSection({ t, feature, index }: { t: Dict; feature: Feature; index: number }) {
  const visualLeft = index % 2 === 0;
  const titleId = `${feature.id}-title`;
  return (
    <section id={feature.id} aria-labelledby={titleId} className="shell scroll-mt-24 py-10 md:py-[68px]">
      <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-16">
        <div data-reveal="" className={visualLeft ? "lg:order-2" : ""}>
          <h2 id={titleId} className="h-section">
            <Highlight text={feature.title} />
          </h2>
          <p className="mt-5 text-[15.5px] leading-[1.7] text-fg-2">{feature.body}</p>
          {feature.command && (
            <p className="mt-5">
              <code className="cmd">{feature.command}</code>
            </p>
          )}
          <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2">
            {feature.items.map((item) => (
              <li key={item} className="flex items-center gap-2 text-[14px] leading-5 text-fg-2">
                <Icon name="check" className="size-4 text-blue-hi" />
                {item}
              </li>
            ))}
          </ul>
          <div className="mt-7 flex flex-wrap gap-3">
            <a href={INVITE_URL} className="btn btn-primary">
              {t.cta.primary}
            </a>
            <a href="#how-it-works" className="btn btn-violet">
              {t.cta.secondary}
            </a>
          </div>
        </div>
        <div data-reveal={visualLeft ? "left" : "right"} aria-hidden="true" className={visualLeft ? "lg:order-1" : ""}>
          <FeatureMock t={t} id={feature.id} />
        </div>
      </div>
    </section>
  );
}
