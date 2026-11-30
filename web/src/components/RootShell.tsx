import "@/app/site.css";
import type { Dict } from "@/content/types";
import { asset } from "@/lib/site";
import Motion from "./Motion";

/** Même coquille que le template : ses classes de police et « antialiased » sur <html>, ses deux feuilles chargées telles quelles. */
export default function RootShell({ t, children }: { t: Dict; children: React.ReactNode }) {
  return (
    <html lang={t.lang} className="x8xMHq_variable Nv7kgG_variable Bk4vWG_variable antialiased" suppressHydrationWarning>
      <head>
        {/* eslint-disable-next-line @next/next/no-css-tags -- feuille du template copiée sans modification */}
        <link rel="stylesheet" href={asset("/template/css/fonts.css")} />
        {/* eslint-disable-next-line @next/next/no-css-tags -- feuille du template copiée sans modification */}
        <link rel="stylesheet" href={asset("/template/aside.css")} />
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body>
        <a href="#content" className="bx-skip">
          {t.nav.skip}
        </a>
        {children}
        <Motion />
      </body>
    </html>
  );
}
