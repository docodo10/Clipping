import type { Dict } from "@/content/types";
import Banner from "./Banner";
import CommandTabs from "./CommandTabs";
import Footer from "./Footer";
import Glyph, { glyphNames } from "./Glyph";
import Hero from "./Hero";
import { BanIll, CodesIll, ConfigIll, ErrorIll, EventsIll, LogIll, ReportIll, StatsIll, StepIll, StudioIll } from "./Illustrations";
import NavBar from "./NavBar";
import { tpl, ui } from "./template/classes";
import { AccentText, Band, CardItem, CardRow, Label } from "./template/Section";

const d = (n: number) => ({ "--d": n }) as React.CSSProperties;
const panel =
  "pointer-events-none h-72 w-80 overflow-hidden rounded-t-xl border border-b-0 border-black/8 shadow-xl select-none md:h-80 md:w-96 lg:h-96 lg:w-108";

function Intro({ t }: { t: Dict }) {
  return (
    <div id="content" className={ui.band}>
      <div className={ui.shell}>
        <div className={`${ui.cell} gap-16 pt-24! md:pt-36! lg:flex!`}>
          <div className="mb-8 w-64 shrink-0" data-reveal="">
            <Label href="#features">{t.intro.label}</Label>
          </div>
          <div className="space-y-8">
            {t.intro.paragraphs.map((p, i) => (
              <p key={p.lead} className={ui.introP} data-reveal="" style={d(i + 1)}>
                <span className={ui.introLead}>{p.lead}</span> {p.body}
              </p>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/** Nuage d'icônes en perspective : les tuiles noir sur blanc du bot, quelques-unes aux couleurs du logo. */
function IconCloud({ t }: { t: Dict }) {
  const brand = new Set([3, 12, 16, 25]);
  return (
    <div className="landing-icons-mask relative -mt-16 h-80 w-full overflow-hidden" role="img" aria-label={t.jobs.iconsLabel} data-observe="">
      <div className="bx-icons">
        <div className="bx-icons-grid">
          {Array.from({ length: 30 }, (_, k) => (
            <div key={k} className={`bx-icon-tile${brand.has(k) ? " is-brand" : ""}`} style={{ "--k": (k % 10) + Math.floor(k / 10) * 3 } as React.CSSProperties}>
              <Glyph name={glyphNames[(k * 7) % glyphNames.length]} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Jobs({ t }: { t: Dict }) {
  const j = t.jobs;
  return (
    <Band id="features">
      <div className="to-background bg-linear-to-b from-neutral-50">
        <div className={`${ui.cell} pb-6!`}>
          <div className="text-center">
            <p className="mb-2 lg:mb-6" data-reveal="">
              <Label href="#features">{j.label}</Label>
            </p>
            <h2 className={ui.h2} data-reveal="" style={d(1)}>
              {j.titleLines[0]}
              <br />
              {j.titleLines[1]}
            </h2>
          </div>
        </div>
        <div className={`${ui.cell} p-0!`}>
          <IconCloud t={t} />
        </div>
      </div>
      <div className={ui.cellText}>
        <p className="text-base xl:text-lg text-primary" data-reveal="">
          {j.body}
        </p>
      </div>
      <CardRow>
        <CardItem index={0} title={j.cards[0].title} body={j.cards[0].body} media={<CodesIll t={t} />} />
        <CardItem index={1} title={j.cards[1].title} body={j.cards[1].body} media={<EventsIll t={t} />} />
        <CardItem index={2} title={j.cards[2].title} body={j.cards[2].body} media={<StatsIll t={t} />} />
      </CardRow>

      <div className={ui.dashed} />
      <div id="commands" className={`${ui.cellNarrow} pb-10`}>
        <div className="space-y-3" data-reveal="">
          <h3 className={ui.h3}>
            <AccentText a={t.commands.title} />
          </h3>
          <p className={ui.lead}>{t.commands.body}</p>
        </div>
      </div>
      <div className={`${ui.cell} pt-0! max-md:px-0!`} data-reveal="">
        <CommandTabs t={t} />
      </div>

      <div className={ui.dashed} />
      <div id="reports" className="bg-[linear-gradient(to_bottom,var(--color-background)_18%,var(--color-neutral-50)_100%)]">
        <div className={ui.cellNarrow}>
          <div className="space-y-3" data-reveal="">
            <h3 className={ui.h3}>
              <AccentText a={t.reports.title} />
            </h3>
            <p className={ui.lead}>{t.reports.body}</p>
          </div>
        </div>
        <div className={`${ui.cell} overflow-hidden px-0! py-0! md:px-8! xl:px-16!`}>
          <div className="mx-auto grid h-96 max-w-4xl grid-cols-1 gap-4 overflow-hidden md:h-96 md:gap-6 lg:grid-cols-2" data-observe="">
            <div className="relative min-h-24 md:size-full">
              <div className="absolute top-4 left-4 md:left-0 text-primary bg-muted max-w-80 rounded-xl px-4 py-2.5 text-sm font-medium md:text-base" data-reveal="">
                <span className="font-mono">{t.reports.chat[1][1]}</span>
              </div>
            </div>
            <div className="relative min-h-72 md:size-full" aria-hidden="true">
              <div className={`${panel} absolute -bottom-10 max-md:left-20 md:right-28`} data-reveal="" style={d(1)}>
                <div className="bx-report-ui is-dark">
                  <div style={{ fontSize: 12, color: "rgb(255 255 255 / 0.55)" }}>{t.reports.inGame}</div>
                  {t.reports.chat.map(([who, line], i) => (
                    <div key={i} className="bx-ingame-line">
                      <b>{who}</b>
                      {line}
                    </div>
                  ))}
                </div>
              </div>
              <div className={`${panel} absolute -right-16 bottom-0 md:right-0 bx-front`} data-reveal="" style={d(3)}>
                <div className="bx-report-ui">
                  <div className="bx-chat-head" style={{ padding: 0, height: 32, border: 0 }}>
                    <span style={{ fontSize: 16 }}>#</span>
                    {t.reports.thread}
                  </div>
                  <div className="bx-card" style={{ maxWidth: "none" }}>
                    <div className="bx-card-title" style={{ fontSize: 16 }}>
                      <span className="bx-tile">
                        <Glyph name="report" />
                      </span>
                      {t.reports.threadTitle}
                    </div>
                    <hr />
                    <div className="bx-card-fields">
                      {t.reports.threadFields.map(([k, v]) => (
                        <div key={k}>
                          <b>{k}</b>
                          {v}
                        </div>
                      ))}
                    </div>
                    <div className="bx-card-btns">
                      <span className="is-danger">
                        <Glyph name="hammer" />
                        {t.reports.buttons[0]}
                      </span>
                      <span>{t.reports.buttons[1]}</span>
                      <span>{t.reports.buttons[2]}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Band>
  );
}

function Moderation({ t }: { t: Dict }) {
  const m = t.moderation;
  return (
    <Band id="moderation">
      <div className={ui.cell}>
        <p className="mb-2 lg:mb-6" data-reveal="">
          <Label href="#moderation">{m.label}</Label>
        </p>
        <h2 className={`${ui.h2} mb-4`} data-reveal="" style={d(1)}>
          <AccentText a={m.title} letters />
        </h2>
        <p className={`${ui.lead} max-w-3xl`} data-reveal="" style={d(2)}>
          {m.body}
        </p>
      </div>
      <CardRow>
        <CardItem index={0} title={m.cards[0].title} body={m.cards[0].body} media={<ReportIll t={t} />} />
        <CardItem index={1} title={m.cards[1].title} body={m.cards[1].body} media={<BanIll t={t} />} />
        <CardItem index={2} title={m.cards[2].title} body={m.cards[2].body} media={<LogIll t={t} />} />
      </CardRow>
      <div className={ui.dashed} />
      <div id="module" className={`${ui.cell} flex flex-col gap-6 p-0! md:flex-row`}>
        <div className="flex grow flex-col px-6 py-8 sm:px-8 sm:py-10 xl:px-16 xl:py-12" data-reveal="">
          <h3 className={`${ui.h3} leading-8! sm:leading-9!`}>
            {m.module.title}
            <br className="hidden sm:block" /> <span className="text-muted-foreground/60">{m.module.muted}</span>
          </h3>
          <div className="min-h-32 py-4 md:grow">
            <a role="button" href="#setup" data-slot="button" className={tpl.btnSecondary}>
              {t.cta.learnMore}
            </a>
          </div>
          <ul className="space-y-4">
            {m.module.items.map((it) => (
              <li key={it.title}>
                <p className="text-sm xl:text-base text-primary font-medium">{it.title}</p>
                <p className="text-muted-foreground text-sm xl:text-base">{it.body}</p>
              </li>
            ))}
          </ul>
        </div>
        <div className="relative flex aspect-4/3 w-full items-center justify-center bg-mist-800 md:aspect-square md:h-full lg:aspect-auto lg:h-auto lg:w-[42%] lg:shrink-0 lg:self-stretch xl:w-140" data-observe="">
          <div className="bx-code-panel" aria-hidden="true">
            <div className="bx-code">
              <div className="bx-code-head">
                <i />
                <i />
                <i />
                <span style={{ marginLeft: 8 }}>{m.module.file}</span>
              </div>
              <pre>
                {[
                  <><span className="k">local</span> CONFIG = {"{"}</>,
                  <>{"  "}endpoint = <span className="s">&quot;https://…&quot;</span>,</>,
                  <>{"  "}<span className="c">-- Private key of your Discord server.</span></>,
                  <>{"  "}token = <span className="s">&quot;••••••••••••&quot;</span>,</>,
                  <>{" "}</>,
                  <>{"  "}useLeaderstats = <span className="k">true</span>,</>,
                  <>{"  "}customRewards = <span className="k">false</span>,</>,
                  <>{" "}</>,
                  <>{"  "}chatCommands = <span className="k">true</span>, <span className="c">-- &quot;/code&quot; and &quot;/report&quot;</span></>,
                  <>{"  "}toasts = <span className="k">true</span>,</>,
                  <>{"}"}</>,
                ].map((line, k) => (
                  <span key={k} className="bx-code-line" style={{ "--k": k } as React.CSSProperties}>
                    {line}
                  </span>
                ))}
              </pre>
            </div>
          </div>
        </div>
      </div>
    </Band>
  );
}

/** Outils de développement : même gabarit que la section modération (en-tête à gauche, trois cartes). */
function DevTools({ t }: { t: Dict }) {
  const v = t.dev;
  return (
    <Band id="dev">
      <div className={ui.cell}>
        <p className="mb-2 lg:mb-6" data-reveal="">
          <Label href="#dev">{v.label}</Label>
        </p>
        <h2 className={`${ui.h2} mb-4`} data-reveal="" style={d(1)}>
          <AccentText a={v.title} letters />
        </h2>
        <p className={`${ui.lead} max-w-3xl`} data-reveal="" style={d(2)}>
          {v.body}
        </p>
      </div>
      <CardRow>
        <CardItem index={0} title={v.cards[0].title} body={v.cards[0].body} media={<ConfigIll t={t} />} />
        <CardItem index={1} title={v.cards[1].title} body={v.cards[1].body} media={<ErrorIll t={t} />} />
        <CardItem index={2} title={v.cards[2].title} body={v.cards[2].body} media={<StudioIll t={t} />} />
      </CardRow>
    </Band>
  );
}

function Setup({ t }: { t: Dict }) {
  const s = t.setup;
  return (
    <div id="setup" className={ui.band}>
      <div className={ui.shell}>
        <div className="bg-neutral-50">
          <div className={`${ui.cell} text-center`}>
            <div className="mx-auto w-full">
              <p className="mb-2 lg:mb-6" data-reveal="">
                <Label href="#setup">{s.label}</Label>
              </p>
              <h2 className={`${ui.h2} mb-4`} data-observe="">
                <AccentText a={s.title} letters />
              </h2>
              <p className={`${ui.lead} mx-auto max-w-(--breakpoint-sm)`} data-reveal="" style={d(1)}>
                {s.body}
              </p>
            </div>
          </div>
          <CardRow four>
            {s.steps.map((st, i) => (
              <CardItem key={st.title} index={i} white title={st.title} body={st.body} media={<StepIll step={i} t={t} />} />
            ))}
          </CardRow>
        </div>
      </div>
    </div>
  );
}

export default function HomePage({ t }: { t: Dict }) {
  return (
    <>
      <main>
        <Hero t={t} />
        <NavBar t={t} variant="sticky" path="" />
        <Intro t={t} />
        <Jobs t={t} />
        <Moderation t={t} />
        <DevTools t={t} />
        <Setup t={t} />
      </main>
      <Banner t={t} />
      <Footer t={t} path="" />
    </>
  );
}

