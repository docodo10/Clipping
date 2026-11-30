"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { Close, Menu } from "./icons";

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
        className="flex size-8 items-center justify-center rounded-[3px] text-fg-2 hover:text-fg"
      >
        {open ? <Close className="size-[18px]" /> : <Menu className="size-[18px]" />}
      </button>
      <div
        id={id}
        hidden={!open}
        className="fixed inset-x-0 top-16 bottom-0 overflow-y-auto border-t border-hair bg-bg px-6 pt-6 pb-10"
      >
        <ul className="flex flex-col">
          {links.map((l) => (
            <li key={l.href} className="border-b border-hair-soft">
              <a href={l.href} onClick={() => setOpen(false)} className="flex h-14 items-center text-[17px] text-fg-2 hover:text-fg">
                {l.label}
              </a>
            </li>
          ))}
          <li>
            <Link
              href={otherHref}
              hrefLang={otherLang}
              lang={otherLang}
              onClick={() => setOpen(false)}
              className="flex h-14 items-center text-[17px] text-fg-3 hover:text-fg"
            >
              {otherLabel}
            </Link>
          </li>
        </ul>
      </div>
    </>
  );
}
