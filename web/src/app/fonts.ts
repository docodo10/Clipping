import { Archivo, Geist_Mono } from "next/font/google";

/** Archivo variable (graisse + largeur) : titres légèrement élargis, texte en chasse normale. */
export const sans = Archivo({
  subsets: ["latin", "latin-ext"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});

export const mono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono-face",
  display: "swap",
});
