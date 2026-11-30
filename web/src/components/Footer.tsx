import Link from "next/link";
import type { Dict } from "@/content/types";
import { localePath } from "@/lib/site";
import { LogoMark } from "./icons";

export default function Footer({ t, path = "" }: { t: Dict; path?: "" | "/terms" | "/privacy" }) {
  const home = localePath(t.lang);
  const anchor = (id: string) => (home === "/" ? `/#${id}` : `${home}#${id}`);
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
    <footer className="border-t border-line bg-bg">
      <div className="shell grid grid-cols-2 gap-x-4 gap-y-12 py-14 md:grid-cols-6 md:gap-0">
        <div className="col-span-2 inset md:col-span-1">
          <Link href={home} aria-label={t.nav.home} className="inline-flex rounded text-fg">
            <LogoMark className="size-5" />
          </Link>
        </div>
        {cols.map((c) => (
          <nav key={c.head} aria-label={c.head} className="inset">
            <h2 className="t-small font-[510] text-fg">{c.head}</h2>
            <ul className="mt-[22px] flex flex-col gap-0.5">
              {c.links.map((l) => (
                <li key={l.href + l.label}>
                  <Link
                    href={l.href}
                    lang={"lang" in l ? l.lang : undefined}
                    hrefLang={"lang" in l ? l.lang : undefined}
                    aria-current={"lang" in l && l.lang === t.lang ? "true" : undefined}
                    className="t-small flex h-7 items-center text-fg-3 hover:text-fg aria-[current=true]:text-fg-2"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
        <div className="t-small inset col-span-2 flex flex-col gap-1 text-fg-4 md:col-span-5 md:col-start-2 md:mt-10 md:flex-row md:gap-5">
          <p lang="en">{t.footer.notAffiliated}</p>
          <p>{t.footer.rights}</p>
        </div>
      </div>
    </footer>
  );
}
