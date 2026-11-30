import { display, mono, sans } from "@/app/fonts";
import "@/app/site.css";
import type { Dict } from "@/content/types";
import Motion from "./Motion";

/** Même coquille que le template : variables de police et « antialiased » sur <html>, feuille du template chargée telle quelle. */
export default function RootShell({ t, children }: { t: Dict; children: React.ReactNode }) {
  return (
    <html lang={t.lang} className={`${sans.variable} ${mono.variable} ${display.variable} antialiased`} suppressHydrationWarning>
      <head>
        {/* eslint-disable-next-line @next/next/no-css-tags -- feuille du template copiée sans modification */}
        <link rel="stylesheet" href="/template/aside.css" />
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
