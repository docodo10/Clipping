import type { Dict } from "@/content/types";
import { asset } from "@/lib/site";
import Glyph, { type GlyphName } from "./Glyph";

/** Illustrations des cartes : en CSS, elles ne tournent que lorsqu'elles sont à l'écran (bx-loop + data-observe="toggle"). */

function Tile({ name }: { name: GlyphName }) {
  return (
    <span className="bx-tile">
      <Glyph name={name} />
    </span>
  );
}

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <div className="bx-ill" data-observe="toggle" aria-hidden="true">
      <div className="bx-ill-glow" />
      {children}
    </div>
  );
}

export function CodesIll({ t }: { t: Dict }) {
  const ill = t.jobs.ill;
  return (
    <Frame>
      <div className="bx-mini bx-float bx-loop">
        <div className="bx-mini-title">
          <Tile name="coupon" />
          <span>
            <code className="font-mono">{ill.code}</code> {t.hero.demo.cardTitle[1]}
          </span>
        </div>
        <div className="bx-mini-row">
          {t.hero.demo.fields.reward[0]}
          <b>{t.hero.demo.fields.reward[1]}</b>
        </div>
        <div className="bx-mini-row">
          {t.hero.demo.fields.ends[0]}
          <b>{t.hero.demo.fields.ends[1]}</b>
        </div>
        <div className="bx-mini-row" style={{ marginTop: 10 }}>
          {t.hero.demo.fields.uses}
        </div>
        <div className="bx-bar" style={{ marginTop: 6 }}>
          <i className="bx-loop" />
        </div>
      </div>
    </Frame>
  );
}

export function EventsIll({ t }: { t: Dict }) {
  return (
    <Frame>
      <div className="bx-timeline">
        {t.jobs.ill.events.map((ev, i) => (
          <div key={ev.name} className={`bx-ev${i === 0 ? " bx-ev-live bx-loop" : ""}`} style={i ? { opacity: 1 - i * 0.22 } : undefined}>
            <span className={`bx-dot${i === 0 ? " bx-loop" : ""}`} />
            <Tile name={i === 0 ? "flash" : "calendar"} />
            <b className="font-medium">{ev.name}</b>
            <span className="bx-ev-state">
              <span className={i === 0 ? "bx-loop" : undefined}>{ev.state}</span>
              {i === 0 && <span className="bx-loop">{ev.live}</span>}
            </span>
          </div>
        ))}
      </div>
    </Frame>
  );
}

export function StatsIll({ t }: { t: Dict }) {
  const ill = t.jobs.ill;
  const line = "M0 74 C 18 70, 30 58, 46 60 S 76 40, 92 44 S 122 22, 140 30 S 172 18, 190 12 S 220 20, 240 8";
  return (
    <Frame>
      <div className="bx-chart bx-float bx-loop">
        <div className="bx-chart-top">
          <span>{ill.statsLabel}</span>
          <span>{ill.statsNote}</span>
        </div>
        <div className="bx-chart-top" style={{ marginTop: 8 }}>
          <b>1,204</b>
          <span className="bx-pill is-live" style={{ background: "rgb(31 184 119 / 0.12)", color: "var(--bx-green)" }}>
            Live
          </span>
        </div>
        <svg viewBox="0 0 240 96" preserveAspectRatio="none">
          <defs>
            <linearGradient id="bx-stroke" x1="0" x2="1">
              <stop offset="0" stopColor="#00c8ff" />
              <stop offset="0.5" stopColor="#3d6cff" />
              <stop offset="1" stopColor="#5a33fb" />
            </linearGradient>
            <linearGradient id="bx-fill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#3d6cff" stopOpacity="0.22" />
              <stop offset="1" stopColor="#3d6cff" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path className="bx-area bx-loop" d={`${line} L240 96 L0 96 Z`} fill="url(#bx-fill)" />
          <path className="bx-line bx-loop" d={line} pathLength={1} fill="none" stroke="url(#bx-stroke)" strokeWidth="3" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        </svg>
      </div>
    </Frame>
  );
}

/** Signalement : la carte du fil, avec ses boutons. */
export function ReportIll({ t }: { t: Dict }) {
  const r = t.reports;
  return (
    <Frame>
      <div className="bx-mini bx-float bx-loop">
        <div className="bx-mini-title">
          <Tile name="report" />
          {r.threadTitle}
        </div>
        {r.threadFields.map(([k, v]) => (
          <div key={k} className="bx-mini-row">
            {k}
            <b>{v}</b>
          </div>
        ))}
        <div className="bx-card-btns" style={{ marginTop: 12 }}>
          <span className="is-danger">{r.buttons[0]}</span>
          <span>{r.buttons[1]}</span>
          <span>{r.buttons[2]}</span>
        </div>
      </div>
    </Frame>
  );
}

/** Fenêtre de ban : durée et motif montré au joueur. */
export function BanIll({ t }: { t: Dict }) {
  const m = t.moderation.ill;
  return (
    <Frame>
      <div className="bx-mini" style={{ paddingLeft: 16 }}>
        <div className="bx-mini-title">
          <Tile name="hammer" />
          {m.banTitle}
        </div>
        <div style={{ marginTop: 12, fontSize: 12, color: "#6b7090" }}>{m.duration}</div>
        <div className="bx-kbd" style={{ display: "flex", marginTop: 4, padding: "7px 10px" }}>
          {m.durationValue}
        </div>
        <div style={{ marginTop: 10, fontSize: 12, color: "#6b7090" }}>{m.shown}</div>
        <div className="bx-kbd" style={{ display: "flex", alignItems: "center", gap: 2, marginTop: 4, padding: "7px 10px", fontFamily: "var(--font-sans)" }}>
          {m.shownValue}
          <span className="bx-caret" style={{ height: 14 }} />
        </div>
        <div className="bx-card-btns" style={{ marginTop: 12, justifyContent: "flex-end" }}>
          <span>{t.lang === "fr" ? "Annuler" : "Cancel"}</span>
          <span className="is-danger">{t.reports.buttons[0]}</span>
        </div>
      </div>
    </Frame>
  );
}

/** Journal des bans, avec le bouton Unban. */
export function LogIll({ t }: { t: Dict }) {
  const m = t.moderation.ill;
  return (
    <Frame>
      <div className="bx-timeline">
        <div className="bx-ev" style={{ boxShadow: "0 0 0 1px rgb(11 13 31 / 0.06), 0 14px 30px -16px rgb(31 40 110 / 0.4)" }}>
          <Tile name="hammer" />
          <span>
            <b className="font-medium">{m.banned}</b>
            <br />
            <small style={{ marginLeft: 0 }}>7d · {m.shownValue.split(".")[0]}</small>
          </span>
          <span className="bx-card-btns" style={{ marginTop: 0, marginLeft: "auto" }}>
            <span>{m.unban}</span>
          </span>
        </div>
        <div className="bx-ev" style={{ opacity: 0.7 }}>
          <Tile name="userRemove" />
          <b className="font-medium">Player_1290</b>
          <small>perm</small>
        </div>
        <div className="bx-ev" style={{ opacity: 0.45 }}>
          <Tile name="userAdd" />
          <b className="font-medium">Nova_K</b>
          <small>{m.unban}</small>
        </div>
      </div>
    </Frame>
  );
}

/** Config en direct : trois clés, la première vient de changer. */
export function ConfigIll({ t }: { t: Dict }) {
  const ill = t.dev.ill;
  return (
    <Frame>
      <div className="bx-mini bx-float bx-loop">
        <div className="bx-mini-title">
          <Tile name="cog" />
          {ill.configTitle}
        </div>
        {ill.config.map(([key, value], i) => (
          <div key={key} className="bx-mini-row" style={{ alignItems: "center", marginTop: 9 }}>
            <code className="font-mono">{key}</code>
            <span className={`bx-kbd${i === 0 ? " bx-pulse bx-loop" : ""}`}>{value}</span>
          </div>
        ))}
      </div>
    </Frame>
  );
}

/** Nouvelle erreur du jeu, telle qu'elle arrive dans le salon de développement. */
export function ErrorIll({ t }: { t: Dict }) {
  const ill = t.dev.ill;
  return (
    <Frame>
      <div className="bx-mini bx-mini-danger bx-float bx-loop">
        <div className="bx-mini-title">
          <Tile name="warning" />
          {ill.errorTitle}
        </div>
        <div className="bx-kbd" style={{ display: "block", marginTop: 10, padding: "8px 10px", whiteSpace: "normal" }}>
          {ill.errorText}
        </div>
        <div className="bx-mini-row" style={{ marginTop: 10 }}>
          {ill.errorMeta}
        </div>
      </div>
    </Frame>
  );
}

/** Le plugin dans Studio : relié, un bouton pour installer le module, un autre pour publier les notes. */
export function StudioIll({ t }: { t: Dict }) {
  const ill = t.dev.ill;
  return (
    <Frame>
      <div className="bx-mini bx-mini-plain">
        <div className="bx-mini-title">
          {/* eslint-disable-next-line @next/next/no-img-element -- vignette décorative */}
          <img src={asset("/brand/tile-96.png")} alt="" width={28} height={28} style={{ borderRadius: 8 }} />
          {ill.studioTitle}
        </div>
        <div className="bx-step-ok" style={{ marginTop: 10 }}>
          <Glyph name="check" />
          {ill.studioPaired}
        </div>
        <span className="bx-step-btn" style={{ marginTop: 12 }}>
          {ill.studioInstall}
        </span>
        <span className="bx-step-field" style={{ marginTop: 8, justifyContent: "center" }}>
          {ill.studioNotes}
        </span>
      </div>
    </Frame>
  );
}

/** Étapes : une mini-interface par étape (invitation, salons créés, connexion, module installé). */
export function StepIll({ step, t }: { step: number; t: Dict }) {
  const icons: GlyphName[] = ["userAdd", "hierarchy", "login", "code"];
  const d = t.hero.demo;
  return (
    <div className="bx-step" data-observe="" aria-hidden="true">
      <div className="flex items-start justify-between">
        <span className="bx-step-num">{step + 1}</span>
        <span className="bx-step-icon">
          <Glyph name={icons[step]} />
        </span>
      </div>
      <div className="bx-step-ui">
        {step === 0 && (
          <>
            <div className="flex items-center gap-2.5">
              {/* eslint-disable-next-line @next/next/no-img-element -- vignette décorative */}
              <img src={asset("/brand/tile-96.png")} alt="" width={36} height={36} style={{ borderRadius: 10 }} />
              <div>
                <b>{d.botName}</b>
                <div className="bx-step-sub">{d.server}</div>
              </div>
            </div>
            <span className="bx-step-btn">{t.cta.primary}</span>
          </>
        )}
        {step === 1 && (
          <div className="bx-step-tree">
            {(
              [
                [d.categories[0], d.channels.info.slice(1, 3)],
                [d.categories[2], d.channels.staff.slice(1, 3)],
              ] as const
            ).map(([cat, chans]) => (
              <div key={cat}>
                <div className="bx-step-cat">{cat}</div>
                {chans.map((c, k) => (
                  <div key={c} className="bx-step-ch" style={{ "--k": k } as React.CSSProperties}>
                    <b>#</b> {c}
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}
        {step === 2 && (
          <>
            <div className="bx-step-sub">Experience ID</div>
            <div className="bx-step-field">1234567890</div>
            <div className="bx-step-sub">Open Cloud API key</div>
            <div className="bx-step-field">••••••••••••••••</div>
          </>
        )}
        {step === 3 && (
          <>
            <div className="bx-step-field" style={{ fontFamily: "var(--font-mono)" }}>
              {t.moderation.module.file}
            </div>
            <div className="bx-step-ok">
              <Glyph name="check" />
              Installed and running
            </div>
          </>
        )}
      </div>
    </div>
  );
}
