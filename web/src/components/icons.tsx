import type { SVGProps } from "react";

const circle = (cx: number, cy: number, r: number) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;

/** Icônes au trait, grille 24. */
const PATHS = {
  hash: ["M9 4 7 20", "M17 4l-2 16", "M4 9h16", "M3.5 15h16"],
  slash: ["M15 4 9 20"],
  gem: ["M6 3h12l3 6-9 12L3 9l3-6Z", "M3 9h18", "M9 3 7.5 9 12 21l4.5-12L15 3"],
  megaphone: ["M3 10v4h3l8 4V6l-8 4H3Z", "M17.5 9a4 4 0 0 1 0 6"],
  calendar: ["M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z", "M3 10h18", "M8 3v4", "M16 3v4"],
  clock: [circle(12, 12, 9), "M12 7v5l3 2"],
  bolt: ["M13 2 4 14h7l-1 8 9-12h-7l1-8Z"],
  chart: ["M5 20v-8", "M11 20V5", "M17 20v-11", "M3 20h18"],
  users: [circle(9, 8, 3.5), "M2.5 20a6.5 6.5 0 0 1 13 0", "M16 4.6a3.5 3.5 0 0 1 0 6.8", "M18 14.3a6.5 6.5 0 0 1 3.5 5.7"],
  trophy: ["M8 4h8v5a4 4 0 0 1-8 0V4Z", "M8 6H5a3 3 0 0 0 3 4", "M16 6h3a3 3 0 0 1-3 4", "M12 13v4", "M8.5 20h7"],
  flag: ["M5 21V4", "M5 4h12l-2.5 4L17 12H5"],
  shield: ["M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6l-7-3Z", "m9 12 2 2 4-4"],
  ban: [circle(12, 12, 9), "m5.6 5.6 12.8 12.8"],
  server: ["M5 4h14a1 1 0 0 1 1 1v5H4V5a1 1 0 0 1 1-1Z", "M4 10h16v5H4z", "M4 15h16v4a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-4Z", "M8 7h.01", "M8 12.5h.01", "M8 17.5h.01"],
  plus: ["M12 5v14", "M5 12h14"],
  link: ["M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1", "M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"],
  cube: ["M12 3 4 7.5v9L12 21l8-4.5v-9L12 3Z", "m4 7.5 8 4.5 8-4.5", "M12 12v9"],
  terminal: ["m5 8 4 4-4 4", "M12 16h7"],
  globe: [circle(12, 12, 9), "M3 12h18", "M12 3c3 3.5 3 14.5 0 18", "M12 3c-3 3.5-3 14.5 0 18"],
  check: ["m5 12.5 4.5 4.5L19 7.5"],
  send: ["M12 19V5", "m6 11 6-6 6 6"],
  close: ["M6 6l12 12", "M18 6 6 18"],
  menu: ["M4 8h16", "M4 16h16"],
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({ name, ...props }: { name: IconName } & SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" {...props}>
      {PATHS[name].map((d, i) => (
        <path key={i} d={d} />
      ))}
    </svg>
  );
}

/** Marque : une brique pleine barrée d'une oblique, comme une commande slash. `cut` : couleur de l'oblique. */
/* eslint-disable @next/next/no-img-element -- petits PNG fixes, sans passer par l'optimiseur d'images */

/** La brique qui parle : l'icône seule (PNG 256 px tiré du logo fourni, transparent). */
export function BrandMark({ className = "" }: { className?: string }) {
  return <img src="/brand/mark.png" alt="" aria-hidden="true" width={256} height={256} decoding="async" className={className} />;
}

/** Le logo complet (icône + « brickops »), mot en blanc : pour les fonds sombres. */
export function BrandLogo({ className = "" }: { className?: string }) {
  return <img src="/brand/logo.png" alt="" aria-hidden="true" width={519} height={144} decoding="async" className={className} />;
}

/* eslint-enable @next/next/no-img-element */

/** *mot* → mot en bleu. */
export function Highlight({ text }: { text: string }) {
  return (
    <>
      {text.split("*").map((part, i) =>
        i % 2 === 1 ? (
          <span key={i} className="hl">
            {part}
          </span>
        ) : (
          part
        ),
      )}
    </>
  );
}
