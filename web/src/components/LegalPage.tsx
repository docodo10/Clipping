import type { Dict, LegalSection } from "@/content/types";
import Footer from "./Footer";
import Header from "./Header";
import { StatusSquare } from "./icons";

export default function LegalPage({ t, path, title, sections }: { t: Dict; path: "/terms" | "/privacy"; title: string; sections: LegalSection[] }) {
  return (
    <>
      <Header t={t} path={path} />
      <main id="content" className="pt-16 md:pt-[72px]">
        <article className="shell pt-20 pb-28 md:pt-[136px] md:pb-[160px]">
          <div className="inset mx-auto max-w-[688px]">
            <p role="note" className="t-small flex items-start gap-2.5 rounded-lg border border-hair bg-bg-1 px-4 py-3 text-fg-2">
              <StatusSquare className="mt-[5px] size-2.5 shrink-0" color="var(--color-yellow)" />
              {t.legal.draft}
            </p>
            <h1 className="t-title mt-12">{title}</h1>
            <p className="t-small mt-4 text-fg-3">{t.legal.updated}</p>
            {sections.map((s) => (
              <section key={s.heading} className="mt-12">
                <h2 className="text-[20px] leading-[26.6px] font-[510] tracking-[-0.012em] text-fg">{s.heading}</h2>
                {s.paragraphs.map((p) => (
                  <p key={p} className="t-regular mt-3 text-fg-3">
                    {p}
                  </p>
                ))}
              </section>
            ))}
          </div>
        </article>
      </main>
      <Footer t={t} path={path} />
    </>
  );
}
