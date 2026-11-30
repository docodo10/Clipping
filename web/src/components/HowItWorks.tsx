import type { CSSProperties } from "react";
import type { Dict } from "@/content/types";
import { INVITE_URL } from "@/lib/site";
import { Highlight, Icon, LogoMark, type IconName } from "./icons";

const ART: { icon: IconName | "logo"; a: string; b: string; tone: string }[] = [
  { icon: "logo", a: "#123a8a", b: "#0b1130", tone: "tile-blue" },
  { icon: "link", a: "#3a1f86", b: "#110b30", tone: "tile-violet" },
  { icon: "cube", a: "#0d5a52", b: "#07181f", tone: "tile-teal" },
  { icon: "terminal", a: "#7a4a0a", b: "#1a1008", tone: "tile-amber" },
];

export default function HowItWorks({ t }: { t: Dict }) {
  return (
    <section id="how-it-works" aria-labelledby="how-title" className="shell scroll-mt-24 py-16 text-center md:py-24">
      <h2 id="how-title" data-reveal="" className="h-center">
        <Highlight text={t.how.title} />
      </h2>
      <p data-reveal="" className="mx-auto mt-5 max-w-[520px] text-[16px] leading-[1.65] text-fg-2">
        {t.how.intro}
      </p>
      <ol className="mt-10 grid gap-4 text-left sm:grid-cols-2 lg:grid-cols-4">
        {t.how.steps.map((s, i) => {
          const art = ART[i];
          return (
            <li key={s.title} data-reveal="" style={{ "--d": `${i * 90}ms` } as CSSProperties} className="card spot lift flex flex-col p-3">
              <div aria-hidden="true" className="step-art" style={{ "--a": art.a, "--b": art.b } as CSSProperties}>
                <span className={`tile ${art.tone} size-14`}>
                  {art.icon === "logo" ? <LogoMark className="size-6 text-white" cut="#0668e6" /> : <Icon name={art.icon} className="size-6" />}
                </span>
              </div>
              <div className="flex flex-1 flex-col px-1.5 pt-4 pb-1.5">
                <h3 className="text-[16px] leading-6 font-bold text-white">{s.title}</h3>
                <p className="mt-1.5 text-[14px] leading-[1.6] text-fg-2">{s.body}</p>
                <p className="mt-auto pt-4 text-[12.5px] leading-4 text-fg-3">{s.label}</p>
              </div>
            </li>
          );
        })}
      </ol>
      <div data-reveal="" className="mt-9">
        <a href={INVITE_URL} className="btn btn-primary">
          {t.cta.primary}
        </a>
      </div>
    </section>
  );
}
