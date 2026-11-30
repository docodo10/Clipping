import Link from "next/link";
import type { Dict } from "@/content/types";
import { INVITE_URL, SITE_NAME, localePath } from "@/lib/site";
import { LogoMark } from "./icons";
import MobileMenu from "./MobileMenu";

export default function Header({ t, path = "" }: { t: Dict; path?: "" | "/terms" | "/privacy" }) {
  const home = localePath(t.lang);
  const anchor = (id: string) => (home === "/" ? `/#${id}` : `${home}#${id}`);
  const links = [
    { href: anchor("features"), label: t.nav.features },
    { href: anchor("how-it-works"), label: t.nav.howItWorks },
    { href: anchor("pricing"), label: t.nav.pricing },
    { href: anchor("faq"), label: t.nav.faq },
  ];
  const other = t.lang === "en" ? "fr" : "en";
  const otherHref = localePath(other, path);

  return (
    <header className="fixed inset-x-0 top-0 z-50 h-16 border-b border-hair bg-[#0b0b0bcc] backdrop-blur-[20px] md:h-[72px]">
      <nav aria-label="Main" className="shell h-full">
        <div className="inset flex h-full items-center justify-between">
          <Link href={home} aria-label={t.nav.home} className="flex h-8 items-center gap-2 rounded-md text-fg">
            <LogoMark className="size-[18px]" />
            <span className="text-[17px] leading-none font-[590] tracking-[-0.02em]">{SITE_NAME}</span>
          </Link>

          <div className="hidden items-center md:flex">
            <ul className="flex items-center">
              {links.map((l) => (
                <li key={l.href}>
                  <a href={l.href} className="t-small flex h-8 items-center rounded-[3px] px-3 text-fg-3 hover:text-fg">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
            <span aria-hidden="true" className="mx-4 h-4 w-px bg-hair" />
            <ul className="flex items-center gap-2">
              <li>
                <Link
                  href={otherHref}
                  hrefLang={other}
                  lang={other}
                  className="t-small flex h-8 items-center rounded-[3px] px-3 text-fg-3 hover:text-fg"
                >
                  {t.nav.otherLanguage}
                </Link>
              </li>
              <li>
                <a href={INVITE_URL} className="btn btn-sm btn-light">
                  {t.cta.primary}
                </a>
              </li>
            </ul>
          </div>

          <div className="flex items-center gap-2 md:hidden">
            <a href={INVITE_URL} className="btn btn-sm btn-light">
              {t.cta.primary}
            </a>
            <MobileMenu
              links={links}
              otherHref={otherHref}
              otherLang={other}
              otherLabel={t.nav.otherLanguage}
              openLabel={t.nav.openMenu}
              closeLabel={t.nav.closeMenu}
            />
          </div>
        </div>
      </nav>
    </header>
  );
}
