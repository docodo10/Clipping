"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { Icon } from "./icons";

type Props = {
  links: { href: string; label: string }[];
  otherHref: string;
  otherLang: string;
  otherLabel: string;
  openLabel: string;
  closeLabel: string;
};

export default function MobileMenu({ links, otherHref, otherLang, otherLabel, openLabel, closeLabel }: Props) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        aria-label={open ? closeLabel : openLabel}
        data-menu-button=""
        data-open-label={openLabel}
        data-close-label={closeLabel}
        onClick={() => setOpen((v) => !v)}
        className="grid size-9 place-items-center rounded-lg border border-line bg-white/5 text-white"
      >
        <Icon name={open ? "close" : "menu"} className="size-[18px]" />
      </button>
      <div id={id} hidden={!open} className="absolute inset-x-0 top-full h-[calc(100dvh-4rem)] overflow-y-auto border-t border-line bg-[rgb(5_6_12/0.97)] px-5 pt-4 pb-10 backdrop-blur-xl">
        <ul className="flex flex-col">
          {links.map((l) => (
            <li key={l.href} className="border-b border-line">
              <a href={l.href} onClick={() => setOpen(false)} className="flex h-14 items-center text-[17px] font-medium text-fg-2 hover:text-white">
                {l.label}
              </a>
            </li>
          ))}
          <li>
            <Link href={otherHref} hrefLang={otherLang} lang={otherLang} onClick={() => setOpen(false)} className="flex h-14 items-center gap-2.5 text-[17px] font-medium text-fg-2 hover:text-white">
              <Icon name="globe" className="size-[18px] text-violet-fg" />
              {otherLabel}
            </Link>
          </li>
        </ul>
      </div>
    </>
  );
}
