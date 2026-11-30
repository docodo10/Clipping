import { Geist_Mono, Inter } from "next/font/google";

/** Inter variable avec l'axe optique, comme Linear ; Geist Mono remplace Berkeley Mono (payante). */
export const inter = Inter({
  subsets: ["latin", "latin-ext"],
  axes: ["opsz"],
  variable: "--font-inter",
  display: "swap",
});

export const mono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono-face",
  display: "swap",
});
