import Image from "next/image";
import type { Lang } from "@/content/types";
import { SOCIAL_PROOF } from "@/content/social-proof";

/** Preuve sociale sous le héros. Rien n'est rendu tant que la liste est vide : pas de chiffre ni de logo inventé. */
export default function SocialProof({ lang }: { lang: Lang }) {
  const { items, caption } = SOCIAL_PROOF;
  if (items.length === 0) return null;
  return (
    <section aria-label={caption[lang]} className="shell pb-6">
      <div className="flex flex-col gap-5 rounded-2xl border border-line bg-[rgb(9_9_17/0.7)] px-6 py-7 md:flex-row md:items-center md:justify-between md:px-10">
        <p className="text-[22px] leading-[1.2] font-bold text-white">{caption[lang]}</p>
        <ul className="flex flex-wrap items-center gap-4">
          {items.map((it) => (
            <li key={it.name} className="text-[14px] text-fg-2">
              {it.logo ? <Image src={it.logo} alt={it.name} width={112} height={56} className="h-14 w-auto rounded-xl" /> : it.name}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
