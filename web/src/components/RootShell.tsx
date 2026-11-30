import type { Dict } from "@/content/types";
import { inter, mono } from "@/app/fonts";
import "@/app/globals.css";

export default function RootShell({ t, children }: { t: Dict; children: React.ReactNode }) {
  return (
    <html lang={t.lang} className={`${inter.variable} ${mono.variable}`}>
      <body>
        <a
          href="#content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-full focus:bg-invert focus:px-4 focus:py-2 focus:text-[13px] focus:text-bg"
        >
          {t.nav.skip}
        </a>
        {children}
      </body>
    </html>
  );
}
