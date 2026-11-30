import type { Accent } from "@/content/types";
import { ui } from "./classes";
import { Check, Chevron } from "./icons";

type Children = { children: React.ReactNode };

/** Bande pleine largeur bordée en bas, avec la colonne centrale du template. */
export function Band({ id, children }: Children & { id?: string }) {
  return (
    <section id={id} className={ui.band}>
      <div className={ui.shell}>{children}</div>
    </section>
  );
}

/** Lien d'en-tête de section (bleu, souligné en pointillé au survol, chevron). */
export function Label({ href, children }: Children & { href: string }) {
  return (
    <a className={ui.label} href={href}>
      {children}
      <Chevron className="size-4" />
    </a>
  );
}

/** Titre avec un mot mis en avant : gris clair comme « SOTA » et « Memory » dans le template, ou lettres animées. */
export function AccentText({ a, letters = false }: { a: Accent; letters?: boolean }) {
  return (
    <>
      {a[0]}
      {letters ? <Letters text={a[1]} /> : <span style={{ color: "rgb(208, 214, 216)" }}>{a[1]}</span>}
      {a[2]}
    </>
  );
}

/** Teinte d'une lettre le long du dégradé du logo (cyan → bleu → violet). */
function tint(p: number) {
  return p < 0.5
    ? `color-mix(in oklab, var(--bx-cyan) ${Math.round((1 - p * 2) * 100)}%, var(--bx-blue))`
    : `color-mix(in oklab, var(--bx-blue) ${Math.round((2 - p * 2) * 100)}%, var(--bx-violet))`;
}

/** Mot découpé en lettres qui arrivent une à une, comme dans le template. */
export function Letters({ text, gradient = false }: { text: string; gradient?: boolean }) {
  const chars = Array.from(text);
  return (
    <span className="bx-letters">
      <span className="sr-only">{text}</span>
      {chars.map((ch, i) => (
        <span
          key={i}
          aria-hidden="true"
          style={{ "--i": i, color: gradient ? tint(chars.length > 1 ? i / (chars.length - 1) : 0) : undefined } as React.CSSProperties}
        >
          {ch}
        </span>
      ))}
    </span>
  );
}

/** Rangée de cartes qui défile au doigt sur mobile et passe en grille sur grand écran. */
export function CardRow({ four = false, children }: Children & { four?: boolean }) {
  return (
    <div className={four ? ui.cardsCell4 : ui.cardsCell}>
      <div className={four ? ui.cardsRow4 : ui.cardsRow3}>
        {children}
        <div aria-hidden="true" className={ui.cardsEnd} />
      </div>
    </div>
  );
}

export function CardItem({ title, body, media, white = false, index }: { title: string; body: string; media: React.ReactNode; white?: boolean; index: number }) {
  return (
    <div className={ui.cardItem} data-reveal="" style={{ "--d": index } as React.CSSProperties}>
      <div className={white ? ui.cardMediaWhite : ui.cardMedia}>{media}</div>
      <div className={ui.cardText}>
        <p className={ui.caption}>
          <span>{title}</span> {body}
        </p>
      </div>
    </div>
  );
}

export function CheckItem({ children, top = false }: Children & { top?: boolean }) {
  return (
    <li className={top ? "flex min-w-0 items-start gap-2.5" : "flex min-w-0 items-center gap-2.5"}>
      <span className={ui.check}>
        <Check className={ui.checkIcon} />
      </span>
      <span className={ui.checkText}>{children}</span>
    </li>
  );
}
