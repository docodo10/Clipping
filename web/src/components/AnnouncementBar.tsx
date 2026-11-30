"use client";

import { useState } from "react";
import { Icon } from "./icons";

export default function AnnouncementBar({ text, cta, href, closeLabel }: { text: string; cta: string; href: string; closeLabel: string }) {
  const [open, setOpen] = useState(true);
  if (!open) return null;
  return (
    <div data-announce="" className="announce relative">
      <div className="shell flex min-h-12 flex-wrap items-center justify-center gap-x-4 gap-y-1.5 py-2 pr-12 text-center">
        <p className="text-[13.5px] leading-5 font-semibold text-white">{text}</p>
        <a href={href} className="hidden h-[30px] items-center rounded-md bg-white sm:inline-flex px-3 text-[13px] font-bold text-[#141a3a] transition-transform duration-200 hover:-translate-y-0.5">
          {cta}
        </a>
      </div>
      <button
        type="button"
        data-announce-close=""
        aria-label={closeLabel}
        onClick={() => setOpen(false)}
        className="absolute top-1/2 right-3 grid size-8 -translate-y-1/2 place-items-center rounded-full bg-black/25 text-white transition-colors hover:bg-black/45"
      >
        <Icon name="close" className="size-3.5" />
      </button>
    </div>
  );
}
