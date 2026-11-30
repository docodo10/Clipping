import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement>;
const base = { fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round" } as const;

/** Marque : une brique pleine barrée d'une oblique, comme une commande slash. */
export function LogoMark(props: P) {
  return (
    <svg viewBox="0 0 18 18" aria-hidden="true" {...props}>
      <rect x="0.75" y="0.75" width="16.5" height="16.5" rx="3.5" fill="currentColor" />
      <path d="M11.4 4.2 6.6 13.8" stroke="var(--color-bg)" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export function Plus(props: P) {
  return (
    <svg viewBox="0 0 12 12" aria-hidden="true" {...props}>
      <path d="M6 1.5v9M1.5 6h9" {...base} strokeWidth={1.2} />
    </svg>
  );
}

export function CheckCircle(props: P) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" {...props}>
      <circle cx="8" cy="8" r="7" fill="currentColor" />
      <path d="m5 8.2 2 2 4-4.4" stroke="var(--color-bg)" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Hash(props: P) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" {...props}>
      <path d="M6.2 2.5 5 13.5M11 2.5 9.8 13.5M2.8 6h11M2.2 10h11" {...base} strokeWidth={1.3} />
    </svg>
  );
}

export function ChevronDown(props: P) {
  return (
    <svg viewBox="0 0 12 12" aria-hidden="true" {...props}>
      <path d="m3 4.5 3 3 3-3" {...base} strokeWidth={1.3} />
    </svg>
  );
}

export function Search(props: P) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" {...props}>
      <circle cx="7" cy="7" r="4.5" {...base} strokeWidth={1.3} />
      <path d="m10.5 10.5 3 3" {...base} strokeWidth={1.3} />
    </svg>
  );
}

export function Compose(props: P) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" {...props}>
      <path d="M13 8.5V13a.5.5 0 0 1-.5.5h-9A.5.5 0 0 1 3 13V3.5a.5.5 0 0 1 .5-.5H8" {...base} strokeWidth={1.3} />
      <path d="m7 9 .4-2L12.6 1.8a1 1 0 0 1 1.5 1.5L9 8.6Z" {...base} strokeWidth={1.3} />
    </svg>
  );
}

export function WindowControls(props: P) {
  return (
    <svg viewBox="0 0 64 14" aria-hidden="true" {...props}>
      <path d="M3 10h8" {...base} strokeWidth={1.3} />
      <path d="M28 3h4v4M32 3l-5 5M24 11h-4V7" {...base} strokeWidth={1.3} transform="translate(2 0)" />
      <path d="m51 3 8 8m0-8-8 8" {...base} strokeWidth={1.3} />
    </svg>
  );
}

export function PlusCircle(props: P) {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" {...props}>
      <circle cx="10" cy="10" r="9" fill="currentColor" opacity="0.12" />
      <path d="M10 6v8M6 10h8" {...base} strokeWidth={1.4} />
    </svg>
  );
}

export function At(props: P) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" {...props}>
      <circle cx="8" cy="8" r="2.6" {...base} strokeWidth={1.3} />
      <path d="M10.6 8v1.1a1.7 1.7 0 0 0 3.4 0V8a6 6 0 1 0-2.4 4.8" {...base} strokeWidth={1.3} />
    </svg>
  );
}

export function SlashBox(props: P) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" {...props}>
      <rect x="2" y="2" width="12" height="12" rx="2" {...base} strokeWidth={1.3} />
      <path d="m10 5-4 6" {...base} strokeWidth={1.3} />
    </svg>
  );
}

export function SendUp(props: P) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" {...props}>
      <path d="M8 12.5v-9M4.5 7 8 3.5 11.5 7" {...base} strokeWidth={1.5} />
    </svg>
  );
}

export function Menu(props: P) {
  return (
    <svg viewBox="0 0 18 18" aria-hidden="true" {...props}>
      <path d="M3 6.5h12M3 11.5h12" {...base} strokeWidth={1.4} />
    </svg>
  );
}

export function Close(props: P) {
  return (
    <svg viewBox="0 0 18 18" aria-hidden="true" {...props}>
      <path d="m4.5 4.5 9 9m0-9-9 9" {...base} strokeWidth={1.4} />
    </svg>
  );
}

export function Thread(props: P) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" {...props}>
      <path d="M3 3.5h10M3 7.5h7M3 11.5h4" {...base} strokeWidth={1.3} />
      <path d="m10.5 10 2 2 2-2" {...base} strokeWidth={1.3} transform="translate(-1 -0.5)" />
    </svg>
  );
}

export function Calendar(props: P) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" {...props}>
      <rect x="2.5" y="3.5" width="11" height="10" rx="1.5" {...base} strokeWidth={1.3} />
      <path d="M2.5 6.5h11M5.5 2v3M10.5 2v3" {...base} strokeWidth={1.3} />
    </svg>
  );
}

export function Flag(props: P) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" {...props}>
      <path d="M3.5 14V2.5M3.5 3h8l-1.6 2.8L11.5 8.5h-8" {...base} strokeWidth={1.3} />
    </svg>
  );
}

/** Pastille de statut carrée : rappelle les briques sans icône de marque. */
export function StatusSquare({ color, ...props }: P & { color: string }) {
  return (
    <svg viewBox="0 0 10 10" aria-hidden="true" {...props}>
      <rect x="1" y="1" width="8" height="8" rx="2" fill={color} />
    </svg>
  );
}
