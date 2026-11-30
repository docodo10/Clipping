import type { Dict, LegalSection } from "@/content/types";
import Footer from "./Footer";
import NavBar from "./NavBar";
import { ui } from "./template/classes";

export default function LegalPage({ t, path, title, sections }: { t: Dict; path: "/terms" | "/privacy"; title: string; sections: LegalSection[] }) {
  return (
    <>
      <NavBar t={t} variant="static" path={path} />
      <main id="content" className={ui.band}>
        <div className={ui.shell}>
          <article className={`${ui.cell} pt-24! md:pt-36!`}>
            <div className="mx-auto max-w-3xl">
              <p role="note" className="bg-muted text-primary rounded-xl px-4 py-3 text-sm font-medium">
                {t.legal.draft}
              </p>
              <h1 className={`${ui.h1} pt-10`}>{title}</h1>
              <p className="text-muted-foreground pt-4 text-sm">{t.legal.updated}</p>
              {sections.map((s) => (
                <section key={s.heading} className="space-y-3 pt-10">
                  <h2 className={ui.h3}>{s.heading}</h2>
                  {s.paragraphs.map((para) => (
                    <p key={para} className={ui.lead}>
                      {para}
                    </p>
                  ))}
                </section>
              ))}
            </div>
          </article>
        </div>
      </main>
      <Footer t={t} path={path} />
    </>
  );
}
