import { SITE_NAME } from "@/lib/site";
import { Hash, LogoMark, WindowControls } from "../icons";

export function WindowBar({ title, icon = "hash", tag }: { title: string; icon?: "hash" | "none"; tag?: string }) {
  return (
    <div className="flex h-12 shrink-0 items-center justify-between border-b border-hair-soft px-5">
      <div className="flex min-w-0 items-center gap-2 text-[14px] font-[510] text-fg">
        {icon === "hash" && <Hash className="size-4 shrink-0 text-fg-3" />}
        <span className="truncate">{title}</span>
        {tag && <span className="chip ml-1 h-5 text-[11px] text-fg-3">{tag}</span>}
      </div>
      <WindowControls className="hidden h-3.5 w-16 shrink-0 text-fg-3 sm:block" />
    </div>
  );
}

export function BotHeader({ time, bot = "Bot" }: { time: string; bot?: string }) {
  return (
    <div className="flex items-center gap-2 text-[13px]">
      <span className="grid size-7 place-items-center rounded-md border border-hair bg-bg-1">
        <LogoMark className="size-4 text-fg" />
      </span>
      <span className="font-[510] text-fg">{SITE_NAME}</span>
      <span className="rounded-[4px] border border-hair px-1 text-[10px] leading-4 text-fg-3">{bot}</span>
      <span className="text-[12px] text-fg-3">{time}</span>
    </div>
  );
}

export function Avatar({ color, initial }: { color: string; initial: string }) {
  return (
    <span className="grid size-7 shrink-0 place-items-center rounded-md text-[12px] font-semibold text-bg" style={{ background: color }}>
      {initial}
    </span>
  );
}
