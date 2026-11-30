import type { Dict, LegalSection } from "@/content/types";
import Effects from "./Effects";
import Footer from "./Footer";
import Header from "./Header";

export default function LegalPage({ t, path, title, sections }: { t: Dict; path: "/terms" | "/privacy"; title: string; sections: LegalSection[] }) {
  return (
    <>
      <Header t={t} path={path} />
      <main id="content" className="relative isolate -mt-16 overflow-x-clip pt-16 md:-mt-[72px] md:pt-[72px]">
        <div aria-hidden="true" className="page-glow" />
        <article className="shell pt-14 pb-24 md:pt-20 md:pb-32">
          <div className="mx-auto max-w-[720px]">
            <p role="note" className="flex items-start gap-3 rounded-xl border border-[rgb(245_197_24/0.4)] bg-[rgb(245_197_24/0.08)] px-4 py-3 text-[14px] leading-[1.55] text-[#ffe58a]">
              <span aria-hidden="true" className="mt-[7px] size-2 shrink-0 rounded-full bg-yellow" />
              {t.legal.draft}
            </p>
            <h1 className="h-center mt-10">{title}</h1>
            <p className="mt-4 text-[14px] leading-5 text-fg-3">{t.legal.updated}</p>
            {sections.map((s) => (
              <section key={s.heading} className="mt-10">
                <h2 className="text-[20px] leading-7 font-bold tracking-[-0.01em] text-white">{s.heading}</h2>
                {s.paragraphs.map((p) => (
                  <p key={p} className="mt-3 text-[15.5px] leading-[1.7] text-fg-2">
                    {p}
                  </p>
                ))}
              </section>
            ))}
          </div>
        </article>
      </main>
      <Footer t={t} path={path} />
      <Effects />
    </>
  );
}
