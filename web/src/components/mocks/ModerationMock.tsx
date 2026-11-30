import type { Dict } from "@/content/types";
import { ChevronDown, Flag, StatusSquare } from "../icons";
import { Avatar, BotHeader, WindowBar } from "./parts";

export default function ModerationMock({ t }: { t: Dict }) {
  const m = t.mocks.moderation;
  const fr = t.lang === "fr";
  const groups = [
    { name: m.open, color: "var(--color-red)", rows: [[214, 0, 7], [213, 1, 2], [211, 2, 12]] },
    { name: m.review, color: "var(--color-yellow)", rows: [[209, 3, 4], [207, 4, 9]] },
    { name: m.closed, color: "#5a5e66", rows: [[203, 5, 1], [198, 0, 3]] },
  ];
  const fields = [
    [m.reportedPlayer, "Player_4821"],
    [m.reason, m.reasons[0]],
    [m.serverLabel, "07"],
    [m.reporter, "Player_1290"],
  ];
  return (
    <div className="relative md:h-[600px]">
      {/* Liste des signalements */}
      <div className="fade-b absolute top-8 bottom-0 left-0 hidden w-[52%] md:block">
        <div className="window h-full overflow-hidden bg-bg-1 py-3">
          {groups.map((g, gi) => (
            <div key={g.name} className={gi > 1 ? "opacity-50" : ""}>
              <p className="flex h-10 items-center gap-2 bg-white/[0.02] px-5 text-[13px] font-[510] text-fg-2">
                <ChevronDown className="size-3 text-fg-3" />
                <StatusSquare className="size-2.5" color={g.color} />
                {g.name}
                <span className="text-fg-3">{g.rows.length}</span>
              </p>
              {g.rows.map(([id, reason, server]) => (
                <p key={id} className="flex h-10 items-center gap-4 px-5 pl-11 text-[13px]">
                  <span className="w-16 font-mono text-[12px] text-fg-3">RPT-{id}</span>
                  <span className="text-fg-2">{m.reasons[reason]}</span>
                  <span className="text-fg-3">
                    · {m.server} {String(server).padStart(2, "0")}
                  </span>
                </p>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Fil du signalement */}
      <div className="window relative flex flex-col bg-bg-2 md:absolute md:top-0 md:right-0 md:h-[580px] md:w-[58%]">
        <WindowBar title={`${m.threadTitle} · RPT-214 ${m.reasons[0]}`} tag={t.mocks.example} />
        <div className="flex flex-col gap-6 p-5 pt-8 md:px-8">
          <div>
            <BotHeader time={fr ? "14\u00a0h\u00a011" : "2:11 PM"} />
            <div className="mt-3 rounded-lg border border-hair-soft bg-bg-3 p-4">
              <p className="text-[14px] font-[510] text-fg">{m.newReport}</p>
              <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-3">
                {fields.map(([k, v]) => (
                  <div key={k}>
                    <dt className="text-[12px] text-fg-3">{k}</dt>
                    <dd className="font-mono text-[13px] text-fg-2">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
          <div className="flex gap-3">
            <Avatar color="#68cc58" initial="M" />
            <div>
              <p className="flex items-baseline gap-2 text-[13px]">
                <span className="font-[510] text-fg">maya</span>
                <span className="text-[12px] text-fg-3">{fr ? "14\u00a0h\u00a014" : "2:14 PM"}</span>
              </p>
              <p className="mt-0.5 text-[14px] leading-[21px] text-fg-2">{m.modReply}</p>
            </div>
          </div>
          <p className="flex items-start gap-2.5 rounded-lg border border-hair-soft px-4 py-3 text-[13px] leading-5 text-fg-2">
            <Flag className="mt-0.5 size-4 shrink-0 text-red" />
            {m.banned}
          </p>
        </div>
      </div>
    </div>
  );
}
