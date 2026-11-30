# Brickops promo (Remotion)

A 33-second, 1920×1080, 60 fps motion design for Brickops, timed beat for beat on a reference SaaS promo
(kinetic type, glass icon and cursor, 3D phone tunnel, light ribbon into a progress bar, check and confetti,
cards and a tilted dashboard, tilted cards around a line, a button click, a sparkle star, the logo).
Only the motion was matched: every screen, word, icon and logo is Brickops'.

## Script (minimal text)

| Time | On screen |
| --- | --- |
| 0.0 s | **Run** Roblox → **Live ops** → **From** Discord · [Brickops tile] · **Instantly** |
| 5.8 s | Just **type** and **go** → **Codes. Events. Bans.** → All In One **Bot** (tunnel of phones showing the bot's cards) |
| 9.8 s | Light ribbon → progress bar 63 → 100/100 → **Live** ✓ + confetti |
| 14.4 s | Library of codes and events → a card is picked |
| 18.1 s | **Every Server** (the same code live on four servers) |
| 20.1 s | Reports list → Speedy_8 · Exploiting → **Ban everywhere** (click) |
| 24.0 s | Star → **Create. Schedule.** Moderate |
| 28.4 s | brickops logo + docodo10.github.io/Clipping/brickops |

## How the motion stays smooth

- The timeline is written in reference frames (30 per second) and read through `useT()`, so it renders at any frame rate.
  The composition runs at 60 fps: every move gets twice the in-between positions.
- Scenes have no background of their own and overlap by a few frames: each one finishes its exit while the next enters.
- One easing curve per move (no speed change mid-way), and a slow drift on every hold so nothing ever stands still.
- The tilted drop window is drawn in 2D from exact perspective maths (`tilt()` in `src/lib.tsx`): large CSS 3D layers with
  blur produced compositing artefacts in headless Chrome.

## Commands

```bash
npm install
npm run studio                       # preview and scrub in the browser
npx remotion render src/index.ts Promo out/brickops-promo.mp4 --crf=18
npx remotion render src/index.ts Promo out/preview.mp4 --scale=0.4 --every-nth-frame=2   # quick check
npx remotion still src/index.ts Promo out/frame.png --frame=240                          # frame 240 = 4 s
```

In this container, add `--browser-executable=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`.

## Files

```
src/Promo.tsx            timeline (reference frame numbers), scenes overlap
src/lib.tsx              Inter font, colours, easing, words that arrive blurred then sharp, hand cursor, star
src/scenes/*.tsx         one file per scene
src/ui/Bot.tsx           Brickops' Discord cards, library cards and covers
src/ui/Phone.tsx         phone showing the bot in Discord
src/ui/Glyph.tsx         Streamline Core Solid icons (CC BY 4.0)
public/                  logo mark and wordmark
```
