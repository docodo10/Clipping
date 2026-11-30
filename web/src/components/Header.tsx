import Link from "next/link";
import type { Dict } from "@/content/types";
import { INVITE_URL, SITE_NAME, localePath } from "@/lib/site";
import { Icon, LogoMark } from "./icons";
import MobileMenu from "./MobileMenu";

export default function Header({ t, path = "" }: { t: Dict; path?: "" | "/terms" | "/privacy" }) {
  const home = localePath(t.lang);
  const anchor = (id: string) => (path ? (home === "/" ? `/#${id}` : `${home}#${id}`) : `#${id}`);
  const links = [
    { href: anchor("features"), label: t.nav.features },
    { href: anchor("how-it-works"), label: t.nav.howItWorks },
    { href: anchor("pricing"), label: t.nav.pricing },
    { href: anchor("faq"), label: t.nav.faq },
  ];
  const other = t.lang === "en" ? "fr" : "en";
  const otherHref = localePath(other, path);

  return (
    <header data-header="" className="site-header sticky top-0 z-50">
      <nav aria-label="Main" className="shell relative flex h-16 items-center justify-between md:h-[72px]">
        <Link href={home} aria-label={t.nav.home} className="flex items-center gap-2.5 rounded-md text-white">
          <LogoMark className="size-[26px]" />
          <span className="text-[15px] font-extrabold tracking-[0.05em] uppercase">{SITE_NAME}</span>
        </Link>

        <ul className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-8 lg:flex">
          {links.map((l) => (
            <li key={l.href}>
              <a href={l.href} data-nav="" className="rounded text-[15px] font-medium text-fg-2 hover:text-white">
                {l.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="hidden items-center gap-3 lg:flex">
          <Link
            href={otherHref}
            hrefLang={other}
            lang={other}
            className="flex h-9 items-center gap-2 rounded-full border border-line bg-white/5 pr-3.5 pl-1.5 text-[13.5px] font-medium text-fg-2 transition-colors hover:border-line-2 hover:text-white"
          >
            <span className="grid size-6 place-items-center rounded-full bg-violet text-violet-fg">
              <Icon name="globe" className="size-3.5" />
            </span>
            {t.nav.otherLanguage}
          </Link>
          <a href={INVITE_URL} className="btn btn-sm btn-primary">
            {t.cta.primary}
          </a>
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <a href={INVITE_URL} className="btn btn-sm btn-primary">
            {t.cta.primary}
          </a>
          <MobileMenu links={links} otherHref={otherHref} otherLang={other} otherLabel={t.nav.otherLanguage} openLabel={t.nav.openMenu} closeLabel={t.nav.closeMenu} />
        </div>
      </nav>
    </header>
  );
}
