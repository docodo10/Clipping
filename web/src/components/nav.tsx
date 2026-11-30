import type { Dict } from "@/content/types";
import { asset, localePath } from "@/lib/site";

export function navLinks(t: Dict) {
  const home = localePath(t.lang, "");
  const pricing = localePath(t.lang, "/pricing");
  return [
    { href: `${home}#features`, label: t.nav.features },
    { href: `${home}#commands`, label: t.nav.commands },
    { href: `${home}#setup`, label: t.nav.setup },
    { href: pricing, label: t.nav.pricing },
    { href: `${pricing}#faq`, label: t.nav.faq },
  ];
}

export function Logo({ t, className }: { t: Dict; className: string }) {
  return (
    <a href={localePath(t.lang, "")} aria-label={t.nav.home} className="select-none">
      {/* eslint-disable-next-line @next/next/no-img-element -- logo en PNG 3x */}
      <img src={asset("/brand/lockup.png")} alt="" width={408} height={113} className={className} />
    </a>
  );
}
