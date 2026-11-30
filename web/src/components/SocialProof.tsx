import Image from "next/image";
import type { Lang } from "@/content/types";
import { SOCIAL_PROOF } from "@/content/social-proof";

/** Rangée de logos sous le héros (structure de Linear). Rien n'est rendu sans données réelles. */
export default function SocialProof({ lang }: { lang: Lang }) {
  const { items, caption } = SOCIAL_PROOF;
  if (items.length === 0) return null;
  return (
    <section aria-label={caption[lang]} className="shell pt-28">
      <ul className="inset flex flex-wrap items-center justify-between gap-8">
        {items.map((it) => (
          <li key={it.name} className="text-fg">
            {it.logo ? <Image src={it.logo} alt={it.name} width={120} height={32} className="h-8 w-auto" /> : it.name}
          </li>
        ))}
      </ul>
      <p className="t-mono inset mt-12 text-fg-4">{caption[lang]}</p>
    </section>
  );
}
