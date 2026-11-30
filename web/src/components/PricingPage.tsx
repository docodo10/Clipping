import type { Dict } from "@/content/types";
import { CONTACT_URL } from "@/lib/site";
import Banner from "./Banner";
import Faq from "./Faq";
import Footer from "./Footer";
import NavBar from "./NavBar";
import SplitCta from "./SplitCta";
import { tpl, ui } from "./template/classes";
import { CheckItem, Label } from "./template/Section";

/** Caractères qui arrivent un à un, flous puis nets (comme les prix du template). */
function Digits({ text, className }: { text: string; className: string }) {
  return (
    <span className={`${className} bx-digits`}>
      {Array.from(text).map((ch, i) => (
        <span key={i} className="inline-block whitespace-pre" style={{ "--i": i } as React.CSSProperties}>
          {ch}
        </span>
      ))}
    </span>
  );
}

export default function PricingPage({ t }: { t: Dict }) {
  const p = t.pricing;
  return (
    <>
      <NavBar t={t} variant="static" path="/pricing" />
      <main id="content">
        <div className="mx-auto w-full pt-16! pb-8!">
          <header className={`${ui.shell} space-y-5 text-center`}>
            <div className="mx-auto max-w-3xl px-6">
              <h1 className={`${ui.h1} mb-6`}>
                <span className="bx-enter inline-block" style={{ "--d": 0 } as React.CSSProperties}>
                  {p.titleLines[0]}
                </span>
                <br />
                <span className="bx-enter inline-block" style={{ "--d": 1 } as React.CSSProperties}>
                  <span className="bx-grad-text">{p.titleLines[1]}</span>
                </span>
              </h1>
              <p className={`${ui.lead} bx-enter`} style={{ "--d": 2 } as React.CSSProperties}>
                {p.intro}
              </p>
            </div>
          </header>
        </div>

        <div className={ui.band}>
          <div className={`${ui.shell} px-0!`}>
            <div className="border-x px-6 py-12 sm:px-8 sm:py-16 md:px-14 md:py-24 xl:px-36 border-transparent px-0! pt-0! sm:px-0! lg:px-12! xl:px-24!">
              <div
                className="flex w-full snap-x snap-mandatory scroll-px-6 scrollbar-none items-stretch divide-x divide-black/4 overflow-x-auto scroll-smooth px-6 lg:grid lg:grid-cols-3 lg:overflow-visible"
                data-observe=""
              >
                {p.plans.map((plan, i) => (
                  <section
                    key={plan.name}
                    className={`flex h-full min-h-125 w-80 shrink-0 snap-start flex-col px-8 pt-px text-left lg:w-auto xl:px-10${plan.featured ? " bx-featured" : ""}`}
                    data-reveal=""
                    style={{ "--d": i } as React.CSSProperties}
                  >
                    <div className="min-h-20">
                      <h2 className="font-display text-primary text-lg leading-7 font-medium">
                        {plan.name}
                        <span className="text-primary/40 whitespace-pre-line">{`\n${plan.tagline}`}</span>
                      </h2>
                    </div>
                    <div className="flex h-20 items-start gap-1 overflow-hidden">
                      <Digits text={plan.price} className="inline-flex font-display text-primary text-4xl leading-none font-normal tracking-normal xl:text-5xl" />
                      <Digits text={plan.per} className="inline-flex text-primary/35 pt-4 text-xs font-medium xl:pt-6 xl:text-sm" />
                    </div>
                    <ul className="flex grow flex-col gap-4 pt-1">
                      {plan.items.map((it) => (
                        <CheckItem key={it}>{it}</CheckItem>
                      ))}
                    </ul>
                    <div className="-mx-1">
                      <SplitCta t={t} size="plan" brand={Boolean(plan.featured)} />
                    </div>
                  </section>
                ))}
              </div>
            </div>
          </div>
          <div className={ui.shell}>
            <div className={ui.dashed} />
            <div className={ui.cell}>
              <section className="mx-auto" data-reveal="">
                <div className="mb-10">
                  <p className="text-muted-foreground text-sm xl:text-base mb-3">{p.custom.kicker}</p>
                  <h3 className={`${ui.h3} mb-1`}>{p.custom.title}</h3>
                  <p className={`${ui.lead} mb-6`}>{p.custom.body}</p>
                  <a href={CONTACT_URL} data-slot="button" className={tpl.btnSolid}>
                    {t.cta.contact}
                  </a>
                </div>
                <ul className="space-y-3">
                  {p.custom.items.map((it) => (
                    <CheckItem key={it} top>
                      {it}
                    </CheckItem>
                  ))}
                </ul>
                <p className="text-muted-foreground text-sm xl:text-base pt-10">{p.footnote}</p>
              </section>
            </div>
          </div>
        </div>

        <div id="faq" className={ui.band}>
          <div className={ui.shell}>
            <div className={`${ui.cell} gap-16 lg:flex!`}>
              <div className="mb-8 w-64 shrink-0" data-reveal="">
                <Label href="#faq">{t.faq.label}</Label>
                <h2 className={`${ui.h3} pt-3`}>{t.faq.title}</h2>
              </div>
              <Faq t={t} />
            </div>
          </div>
        </div>
      </main>
      <Banner t={t} />
      <Footer t={t} path="/pricing" />
    </>
  );
}
