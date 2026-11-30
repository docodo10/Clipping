import type { CSSProperties, ReactNode } from "react";
import type { Dict, FeatureId } from "@/content/types";
import { SITE_NAME } from "@/lib/site";
import { Icon, LogoMark, type IconName } from "./icons";

const float = (dur: string, delay: string, r = "0deg") => ({ "--dur": dur, "--delay": delay, "--r": r }) as CSSProperties;

/** Tuile flottante posée autour d'une carte. */
function Floater({ icon, tone, className, dur, delay, r, children }: { icon?: IconName; tone: string; className: string; dur: string; delay: string; r?: string; children?: ReactNode }) {
  return (
    <span className={`tile ${tone} float absolute z-10 size-11 text-[14px] font-bold ${className}`} style={float(dur, delay, r)}>
      {icon ? <Icon name={icon} className="size-5" /> : children}
    </span>
  );
}

function CardHead({ title, hash, tag }: { title: string; hash?: boolean; tag: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <p className="flex min-w-0 items-center gap-1.5 text-[15px] font-semibold text-white">
        {hash && <Icon name="hash" className="size-4 shrink-0 text-fg-3" />}
        <span className="truncate">{title}</span>
      </p>
      <span className="chip shrink-0">{tag}</span>
    </div>
  );
}

function BotRow({ bot, time }: { bot: string; time: string }) {
  return (
    <p className="flex items-center gap-2 text-[13px] leading-5">
      <span className="grid size-7 shrink-0 place-items-center rounded-full bg-blue">
        <LogoMark className="size-3.5 text-white" cut="#0668e6" />
      </span>
      <span className="font-semibold text-white">{SITE_NAME}</span>
      <span className="bot-tag">{bot}</span>
      <span className="text-[12px] text-fg-3">{time}</span>
    </p>
  );
}

function Shell({ children }: { children: ReactNode }) {
  return <div className="spot relative rounded-2xl border border-line bg-card p-5 shadow-[0_30px_70px_-30px_rgb(0_0_0/0.95)]">{children}</div>;
}

export default function FeatureMock({ t, id }: { t: Dict; id: FeatureId }) {
  const m = t.mocks;

  if (id === "codes")
    return (
      <div className="relative mx-auto w-full max-w-[400px] py-7">
        <Floater icon="gem" tone="tile-yellow" className="top-0 left-2" dur="5.5s" delay="0s" r="-8deg" />
        <Floater icon="megaphone" tone="tile-violet" className="-top-1 -right-3" dur="6.5s" delay="-2s" r="6deg" />
        <Floater icon="slash" tone="tile-blue" className="right-6 bottom-0" dur="5s" delay="-1s" />
        <Shell>
          <CardHead title={m.codes.channel} hash tag={m.example} />
          <div className="mt-4">
            <BotRow bot={m.bot} time={m.justNow} />
          </div>
          <div className="mt-3 rounded-xl border-l-2 border-blue-hi bg-card-2 p-4">
            <p className="text-[14.5px] leading-[1.55] text-white">{m.codes.text}</p>
            <p className="mt-1 text-[13px] leading-5 text-fg-3">{m.codes.hint}</p>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <span className="chip">{m.codes.uses}</span>
            <span className="chip">{m.codes.ends}</span>
          </div>
        </Shell>
      </div>
    );

  if (id === "events")
    return (
      <div className="relative mx-auto w-full max-w-[400px] py-7">
        <Floater icon="calendar" tone="tile-blue" className="top-0 left-0" dur="6s" delay="-1s" r="-6deg" />
        <Floater tone="tile-amber" className="-top-1 -right-3" dur="5s" delay="0s" r="8deg">
          2×
        </Floater>
        <Floater icon="clock" tone="tile-teal" className="bottom-0 left-8" dur="6.5s" delay="-3s" />
        <Shell>
          <CardHead title={m.events.title} tag={m.example} />
          <ul className="mt-3">
            {[1, 2, 3, 4].map((n) => (
              <li key={n} className="flex h-12 items-center justify-between gap-3 border-b border-line last:border-b-0">
                <span className="flex items-center gap-2.5 text-[13.5px] text-fg-2">
                  <span className="grid size-7 place-items-center rounded-lg bg-card-3 text-fg-2">
                    <Icon name="server" className="size-4" />
                  </span>
                  <span className="font-mono text-[13px]">
                    {m.events.server} {String(n).padStart(2, "0")}
                  </span>
                </span>
                <span className="flex items-center gap-2 text-[13px] font-medium text-[#8cf0b6]">
                  <i className="size-2 rounded-full bg-green" />
                  {m.events.on}
                </span>
              </li>
            ))}
          </ul>
        </Shell>
      </div>
    );

  if (id === "stats")
    return (
      <div className="relative mx-auto w-full max-w-[400px] py-7">
        <Floater icon="chart" tone="tile-green" className="-top-1 left-6" dur="5.5s" delay="-1.5s" r="7deg" />
        <Floater icon="users" tone="tile-blue" className="bottom-3 -left-3" dur="6s" delay="0s" r="-6deg" />
        <Floater icon="trophy" tone="tile-amber" className="-right-3 bottom-8" dur="6.5s" delay="-3s" />
        <Shell>
          <CardHead title={m.stats.channel} hash tag={m.example} />
          <div className="mt-4">
            <BotRow bot={m.bot} time={m.stats.edited} />
          </div>
          <dl className="mt-3 grid grid-cols-2 gap-2">
            {m.stats.tiles.map(([label, value]) => (
              <div key={label} className="rounded-xl bg-card-2 p-3.5">
                <dt className="text-[12px] leading-4 text-fg-3">{label}</dt>
                <dd className="mt-1 font-mono text-[22px] leading-7 tracking-[-0.02em] text-white">{value}</dd>
              </div>
            ))}
          </dl>
        </Shell>
      </div>
    );

  return (
    <div className="relative mx-auto w-full max-w-[400px] py-7">
      <Floater icon="flag" tone="tile-red" className="top-0 left-4" dur="5.5s" delay="0s" r="-7deg" />
      <Floater icon="shield" tone="tile-blue" className="-right-3 bottom-10" dur="6.5s" delay="-2s" r="6deg" />
      <Floater icon="ban" tone="tile-violet" className="bottom-0 left-10" dur="6s" delay="-3s" />
      <Shell>
        <CardHead title={`${m.moderation.thread} ${m.moderation.fields[1][1]}`} hash tag={m.example} />
        <div className="mt-4">
          <BotRow bot={m.bot} time={m.moderation.botTime} />
        </div>
        <div className="mt-3 rounded-xl bg-card-2 p-4">
          <p className="text-[14px] font-semibold text-white">{m.moderation.newReport}</p>
          <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5">
            {m.moderation.fields.map(([k, v]) => (
              <div key={k}>
                <dt className="text-[12px] leading-4 text-fg-3">{k}</dt>
                <dd className="font-mono text-[13px] leading-5 text-fg-2">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <p className="mt-3 flex items-start gap-2.5 text-[13px] leading-5 text-fg-2">
          <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[#68cc58] text-[11px] font-bold text-[#05060c]">M</span>
          <span>
            <span className="font-semibold text-white">{m.moderation.mod}</span> <span className="text-[12px] text-fg-3">{m.moderation.modTime}</span>
            <br />
            {m.moderation.modReply}
          </span>
        </p>
        <p className="mt-3 flex items-start gap-2 rounded-xl border border-[rgb(239_83_80/0.35)] bg-[rgb(239_83_80/0.08)] px-3 py-2.5 text-[13px] leading-5 text-fg-2">
          <Icon name="ban" className="mt-0.5 size-4 shrink-0 text-red" />
          {m.moderation.banned}
        </p>
      </Shell>
    </div>
  );
}
