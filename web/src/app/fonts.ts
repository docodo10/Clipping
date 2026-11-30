import { Geist_Mono, Inter } from "next/font/google";

/** Inter, la police de la référence ; Geist Mono pour les commandes et les chiffres. */
export const sans = Inter({
  subsets: ["latin", "latin-ext"],
  variable: "--font-inter",
  display: "swap",
});

export const mono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono-face",
  display: "swap",
});
