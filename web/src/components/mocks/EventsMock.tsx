import type { Dict } from "@/content/types";
import { Calendar, StatusSquare } from "../icons";
import { WindowBar } from "./parts";

export default function EventsMock({ t, compact = false }: { t: Dict; compact?: boolean }) {
  const m = t.mocks.events;
  const servers = Array.from({ length: compact ? 7 : 9 }, (_, i) => i + 1);
  return (
    <div className={compact ? "relative" : "relative md:h-[600px]"}>
      {/* Frise des événements */}
      <div className={`fade-x absolute top-6 bottom-10 left-0 hidden w-[60%] ${compact ? "" : "md:block"}`}>
        <div className="window relative h-full overflow-hidden bg-bg-1">
          <div className="grid h-12 grid-cols-5 border-b border-hair-soft">
            {m.days.map((d, i) => (
              <span key={d} className={`flex items-center justify-center text-[12px] ${i === 2 ? "text-fg" : "text-fg-3"}`}>
                {d}
              </span>
            ))}
          </div>
          <div aria-hidden="true" className="absolute inset-x-0 top-12 bottom-0 grid grid-cols-5">
            {m.days.map((d) => (
              <span key={d} className="border-r border-dashed border-hair-soft last:border-r-0" />
            ))}
          </div>
          <div className="relative">
            <EventRow label={m.pastEvent} left="2%" width="18%" top={56} faded />
            <EventRow label={m.eventName} left="49%" width="29%" top={176} start={m.eventWhen} lit />
            <EventRow label={m.nextEvent} left="80%" width="18%" top={296} faded />
          </div>
        </div>
      </div>

      {/* Serveurs du jeu */}
      <div className={`window relative flex flex-col bg-bg-2 ${compact ? "" : "md:absolute md:top-0 md:right-0 md:h-[560px] md:w-[46%]"}`}>
        <WindowBar title={m.serversTitle} icon="none" tag={t.mocks.example} />
        <ul className="fade-b grid flex-1 content-start gap-px overflow-hidden p-5">
          {servers.map((n) => (
            <li key={n} className="flex h-12 items-center justify-between border-b border-hair-soft text-[14px]">
              <span className="font-mono text-[13px] text-fg-2">
                {m.server} {String(n).padStart(2, "0")}
              </span>
              <span className="flex items-center gap-2 text-fg">
                <StatusSquare className="size-2.5" color="var(--color-green)" />
                {m.on}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function EventRow({ label, left, width, top, start, faded, lit }: { label: string; left: string; width: string; top: number; start?: string; faded?: boolean; lit?: boolean }) {
  return (
    <div className={`absolute ${faded ? "opacity-40" : ""}`} style={{ left, width, top }}>
      <p className="flex items-center gap-2 text-[13px] text-fg-2">
        <Calendar className="size-3.5 text-fg-3" />
        {label}
        {start && <span className="text-fg-3">· {start}</span>}
      </p>
      <div className={`relative mt-2.5 h-6 rounded-[5px] border ${lit ? "border-green/60 bg-green/15" : "border-hair bg-white/[0.03]"}`}>
        <span className={`absolute top-1/2 left-2 size-2 -translate-y-1/2 rotate-45 ${lit ? "bg-green" : "bg-fg-3"}`} />
      </div>
    </div>
  );
}
