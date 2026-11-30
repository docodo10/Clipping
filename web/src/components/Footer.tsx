import Link from "next/link";
import type { Dict } from "@/content/types";
import { SITE_NAME, localePath } from "@/lib/site";
import { LogoMark } from "./icons";

export default function Footer({ t, path = "" }: { t: Dict; path?: "" | "/terms" | "/privacy" }) {
  const home = localePath(t.lang);
  const anchor = (id: string) => (path ? (home === "/" ? `/#${id}` : `${home}#${id}`) : `#${id}`);
  const cols = [
    {
      head: t.footer.product,
      links: [
        { href: anchor("features"), label: t.nav.features },
        { href: anchor("how-it-works"), label: t.nav.howItWorks },
        { href: anchor("pricing"), label: t.nav.pricing },
        { href: anchor("faq"), label: t.nav.faq },
      ],
    },
    {
      head: t.footer.legal,
      links: [
        { href: localePath(t.lang, "/terms"), label: t.footer.terms },
        { href: localePath(t.lang, "/privacy"), label: t.footer.privacy },
      ],
    },
    {
      head: t.footer.language,
      links: [
        { href: localePath("en", path), label: "English", lang: "en" },
        { href: localePath("fr", path), label: "Français", lang: "fr" },
      ],
    },
  ];

  return (
    <footer className="bg-bg-2">
      <div className="shell grid grid-cols-2 gap-x-6 gap-y-10 py-14 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
        <div className="col-span-2 md:col-span-1">
          <Link href={home} aria-label={t.nav.home} className="inline-flex items-center gap-2.5 rounded-md text-white">
            <LogoMark className="size-[26px]" cut="var(--color-bg-2)" />
            <span className="text-[15px] font-extrabold tracking-[0.05em] uppercase">{SITE_NAME}</span>
          </Link>
          <p className="mt-4 max-w-[250px] text-[14px] leading-[1.6] text-fg-3">{t.footer.tagline}</p>
        </div>
        {cols.map((c) => (
          <nav key={c.head} aria-label={c.head}>
            <h2 className="text-[15px] leading-5 font-bold text-white">{c.head}</h2>
            <ul className="mt-4 flex flex-col gap-2.5">
              {c.links.map((l) => (
                <li key={l.href + l.label}>
                  <Link
                    href={l.href}
                    lang={"lang" in l ? l.lang : undefined}
                    hrefLang={"lang" in l ? l.lang : undefined}
                    aria-current={"lang" in l && l.lang === t.lang ? "true" : undefined}
                    className="rounded text-[14px] leading-5 text-fg-3 transition-colors hover:text-white aria-[current=true]:text-fg-2"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="shell border-t border-line py-6 text-center text-[13px] leading-5 text-fg-3">
        <p>
          {t.footer.rights}. <span lang="en">{t.footer.notAffiliated}</span>
        </p>
      </div>
    </footer>
  );
}
