import type { Dict } from "@/content/types";
import { At, PlusCircle, SendUp, SlashBox, StatusSquare } from "../icons";
import { BotHeader, WindowBar } from "./parts";

type Card = { code: string; reward: string; uses?: string; when: string; faded?: boolean };

export default function CodesMock({ t }: { t: Dict }) {
  const m = t.mocks.codes;
  const fr = t.lang === "fr";
  const columns: { name: string; color: string; cards: Card[] }[] = [
    { name: m.columns[0], color: "#5a5e66", cards: [{ code: "WEEKEND", reward: fr ? "Pièces x2" : "2x coins", when: `${m.startsIn} 2 ${fr ? "j" : "d"}` }] },
    {
      name: m.columns[1],
      color: "var(--color-green)",
      cards: [
        { code: "NOEL", reward: fr ? "500 gemmes" : "500 gems", uses: `128 ${m.uses}`, when: `${m.endsIn} 47 h` },
        { code: "SNOW", reward: fr ? "1 œuf de familier" : "1 pet egg", uses: `40 ${m.uses}`, when: `${m.endsIn} 5 ${fr ? "j" : "d"}` },
      ],
    },
    {
      name: m.columns[2],
      color: "#5a5e66",
      cards: [
        { code: "HALLOWEEN", reward: fr ? "250 bonbons" : "250 candy", uses: `2${fr ? " " : ","}310 ${m.uses}`, when: m.ended, faded: true },
        { code: "SPOOKY", reward: fr ? "100 pièces" : "100 coins", uses: `980 ${m.uses}`, when: m.ended, faded: true },
      ],
    },
  ];

  return (
    <div className="relative md:h-[560px]">
      {/* Tableau des codes, derrière */}
      <div className="fade-x absolute top-7 right-0 bottom-6 left-[440px] hidden md:block">
        <div className="window h-full bg-bg-1 p-4 pl-20">
          <div className="grid h-full grid-cols-3 gap-3">
            {columns.map((col) => (
              <div key={col.name} className="flex flex-col gap-2.5">
                <p className="flex h-8 items-center gap-2 text-[13px] font-[510] text-fg-2">
                  <StatusSquare className="size-2.5" color={col.color} />
                  {col.name}
                  <span className="text-fg-3">{col.cards.length}</span>
                </p>
                {col.cards.map((c) => (
                  <div key={c.code} className={`rounded-lg border border-hair-soft bg-bg-2 p-3.5 ${c.faded ? "opacity-60" : ""}`}>
                    <p className="font-mono text-[13px] font-semibold tracking-wide text-fg">{c.code}</p>
                    <p className="mt-1 text-[13px] text-fg-2">{c.reward}</p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {c.uses && <span className="chip">{c.uses}</span>}
                      <span className="chip text-fg-3">{c.when}</span>
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Salon d'annonces, devant */}
      <div className="window relative flex flex-col bg-bg-2 md:absolute md:top-0 md:left-0 md:h-[558px] md:w-[478px]">
        <WindowBar title={m.announceChannel} tag={t.mocks.example} />
        <div className="flex flex-1 flex-col justify-between gap-8 p-5">
          <div className="flex flex-col gap-6 pt-4">
            <div>
              <BotHeader time={fr ? "à l’instant" : "just now"} />
              <div className="mt-3 rounded-lg border border-hair-soft bg-bg-3 p-4">
                <p className="text-[15px] leading-6 text-fg">{m.announceText}</p>
                <p className="mt-1 text-[13px] text-fg-3">{m.announceHint}</p>
              </div>
            </div>
          </div>
          <div className="rounded-xl border border-hair bg-bg-1 px-3.5 pt-3 pb-2.5">
            <p className="min-h-10 text-[14px] text-fg-4">{m.composer}</p>
            <div className="flex items-center justify-between text-fg-3">
              <div className="flex items-center gap-3">
                <PlusCircle className="size-5" />
                <At className="size-4" />
                <SlashBox className="size-4" />
              </div>
              <span className="grid size-7 place-items-center rounded-full bg-white/5">
                <SendUp className="size-3.5" />
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
