import type { Dict } from "@/content/types";
import { CONTACT_URL, INVITE_URL, type PagePath, localePath } from "@/lib/site";
import { navLinks } from "./nav";
import { ui } from "./template/classes";
import { External } from "./template/icons";

/** Pied de page du template : colonnes de liens, filet, copyright. Pas de réseaux sociaux ni de logos tiers. */
export default function Footer({ t, path }: { t: Dict; path: PagePath }) {
  const other = t.lang === "en" ? "fr" : "en";
  const [features, commands, setup, pricing, faq] = navLinks(t);
  const cols: { title: string; links: { href: string; label: string; external?: boolean; hrefLang?: string }[] }[] = [
    { title: t.footer.product, links: [features, commands, setup, pricing] },
    {
      title: t.footer.resources,
      links: [faq, { href: INVITE_URL, label: t.cta.primary }, ...(CONTACT_URL ? [{ href: CONTACT_URL, label: t.footer.support, external: true }] : [])],
    },
    {
      title: t.footer.legal,
      links: [
        { href: localePath(t.lang, "/terms"), label: t.footer.terms },
        { href: localePath(t.lang, "/privacy"), label: t.footer.privacy },
      ],
    },
    { title: t.footer.language, links: [{ href: localePath(other, path), label: t.nav.otherLanguage, hrefLang: other }] },
  ];

  return (
    <footer className="py-14 sm:py-16 xl:py-24">
      <div className="mx-auto w-full pb-12 sm:pb-16 xl:pb-20">
        <div className={ui.shell}>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 xl:flex xl:flex-wrap xl:gap-x-3 xl:gap-y-6">
            {cols.map((c) => (
              <li key={c.title} className={ui.footerCol}>
                <p className="text-muted-foreground/80">{c.title}</p>
                <ul className="space-y-2">
                  {c.links.map((l) => (
                    <li key={l.label}>
                      <a
                        className={ui.footerLink}
                        href={l.href}
                        hrefLang={l.hrefLang}
                        {...(l.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      >
                        {l.label}
                        {l.external && <External className="mb-px ml-0.5 inline-block size-3.5 align-middle" />}
                      </a>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="mx-auto w-full py-6">
        <div className={ui.shell}>
          <hr className="text-neutral-50" />
        </div>
      </div>
      <div className="mx-auto w-full">
        <div className={`${ui.shell} flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center`}>
          <p className="text-muted-foreground/80 text-sm">
            {t.footer.rights} · {t.footer.notAffiliated}
          </p>
          <p className="text-muted-foreground/80 text-sm">
            <a className={ui.footerLink} href="https://www.streamlinehq.com" target="_blank" rel="noopener noreferrer">
              {t.footer.credits}
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
