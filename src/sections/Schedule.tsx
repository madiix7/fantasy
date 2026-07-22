import { useState } from "react";
import SectionHeading from "@/components/SectionHeading";
import { SCHEDULE } from "@/data/festival";

const STAGES = [
  { key: "spiral", label: "THE SPIRAL", dot: "bg-fuchsia-400" },
  { key: "void_", label: "THE VOID", dot: "bg-cyan-400" },
  { key: "garden", label: "THE GARDEN", dot: "bg-lime-400" },
] as const;

export default function Schedule() {
  const [dayIdx, setDayIdx] = useState(0);
  const day = SCHEDULE[dayIdx];

  return (
    <section id="schedule" className="relative mx-auto max-w-7xl px-5 py-28 md:px-8 md:py-40">
      <SectionHeading kicker="THE TIMETABLE" title="72 HOURS OF" accent="NO MERCY" />

      {/* day tabs */}
      <div className="warp-on-view -mt-8 mb-10 grid grid-cols-3 gap-2 md:flex md:gap-3">
        {SCHEDULE.map((d, i) => (
          <button
            key={d.day}
            onClick={() => setDayIdx(i)}
            className={`rounded-2xl px-4 py-3 text-left transition-all duration-300 md:min-w-[180px] ${
              i === dayIdx
                ? "acid-ring"
                : "border border-white/12 hover:border-violet-400/50"
            }`}
          >
            <div className={`font-display text-sm md:text-base font-bold ${i === dayIdx ? "text-acid" : "text-white/80"}`}>
              {d.day}
            </div>
            <div className="mt-0.5 font-mono2 text-[9px] tracking-[0.3em] text-white/40">{d.date}</div>
          </button>
        ))}
      </div>

      {/* timetable */}
      <div className="warp-on-view overflow-hidden rounded-3xl border border-white/10">
        {/* header */}
        <div className="grid grid-cols-[64px_1fr_1fr_1fr] md:grid-cols-[110px_1fr_1fr_1fr] bg-white/[0.04]">
          <div className="p-3 md:p-4 font-mono2 text-[9px] md:text-[10px] tracking-[0.3em] text-white/40">TIME</div>
          {STAGES.map((s) => (
            <div key={s.key} className="flex items-center gap-2 p-3 md:p-4">
              <span className={`h-1.5 w-1.5 rounded-full ${s.dot} animate-pulse`} />
              <span className="font-mono2 text-[8px] md:text-[10px] tracking-[0.25em] text-white/70">{s.label}</span>
            </div>
          ))}
        </div>
        {/* rows */}
        {day.slots.map((slot, i) => (
          <div
            key={i}
            className="grid grid-cols-[64px_1fr_1fr_1fr] md:grid-cols-[110px_1fr_1fr_1fr] border-t border-white/8 transition-colors hover:bg-fuchsia-500/[0.06]"
          >
            <div className="p-3 md:p-4 font-mono2 text-[10px] md:text-xs text-cyan-300 tabular-nums">
              {slot.time}
            </div>
            {STAGES.map((s) => {
              const val = slot[s.key];
              const empty = val === "—";
              const special = /RITUAL|TRANSMISSION|EGO DEATH|SECRET|GATES|YOGA|BREATHWORK/.test(val);
              return (
                <div key={s.key} className="p-3 md:p-4">
                  <span
                    className={`text-[10px] md:text-sm ${
                      empty
                        ? "text-white/20"
                        : special
                          ? "text-acid font-semibold"
                          : "text-white/80"
                    }`}
                  >
                    {val}
                  </span>
                </div>
              );
            })}
          </div>
        ))}
      </div>

      <p className="warp-on-view mt-6 font-mono2 text-[10px] tracking-[0.25em] text-white/35">
        * SET TIMES SUBJECT TO COSMIC INTERFERENCE. THE VOID RUNS UNTIL 06:00 FRI & SAT.
      </p>
    </section>
  );
}
