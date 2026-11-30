import { Geist, Geist_Mono, Inter } from "next/font/google";

/**
 * Le template charge Geist (texte), Geist Mono et une police d'affichage propriétaire (AsideDisplay).
 * Geist et Geist Mono sont libres (OFL) : on les garde. Pour l'affichage, Inter avec son axe optique.
 */
export const sans = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap" });
export const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono", display: "swap" });
export const display = Inter({ subsets: ["latin"], axes: ["opsz"], variable: "--font-inter", display: "swap" });
