import type { Dict } from "@/content/types";
import { mono, sans } from "@/app/fonts";
import "@/app/globals.css";

export default function RootShell({ t, children }: { t: Dict; children: React.ReactNode }) {
  return (
    <html lang={t.lang} className={`${sans.variable} ${mono.variable}`}>
      <body>
        <a
          href="#content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-[14px] focus:font-semibold focus:text-[#05060c]"
        >
          {t.nav.skip}
        </a>
        {children}
      </body>
    </html>
  );
}
