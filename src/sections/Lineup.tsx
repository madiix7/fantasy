import { useState } from "react";
import SectionHeading from "@/components/SectionHeading";
import { LINEUP } from "@/data/festival";

const DAYS = ["ALL", "FRI", "SAT", "SUN"] as const;

/** deterministic psychedelic gradient per artist name */
function artFor(name: string): React.CSSProperties {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) % 360;
  return {
    background: `conic-gradient(from ${h}deg at 30% 70%,
      oklch(65% 0.3 ${h}), oklch(75% 0.25 ${(h + 90) % 360}),
      oklch(55% 0.32 ${(h + 200) % 360}), oklch(65% 0.3 ${h}))`,
  };
}

export default function Lineup() {
  const [day, setDay] = useState<(typeof DAYS)[number]>("ALL");
  const headliners = LINEUP.filter((a) => a.headliner && (day === "ALL" || a.day === day));
  const support = LINEUP.filter((a) => !a.headliner && (day === "ALL" || a.day === day));

  return (
    <section id="lineup" className="relative mx-auto max-w-7xl px-5 py-28 md:px-8 md:py-40">
      <SectionHeading kicker="THE SOUND" title="SONIC" accent="ARCHITECTS" />

      {/* day filter */}
      <div className="warp-on-view -mt-8 mb-12 flex flex-wrap gap-2">
        {DAYS.map((d) => (
          <button
            key={d}
            onClick={() => setDay(d)}
            className={`rounded-full px-6 py-2 font-mono2 text-[11px] tracking-[0.3em] transition-all duration-300 ${
              day === d
                ? "acid-ring text-white"
                : "border border-white/15 text-white/50 hover:border-fuchsia-400/50 hover:text-white"
            }`}
          >
            {d}
          </button>
        ))}
      </div>

      {/* headliners — massive typographic rows */}
      <div className="border-t border-white/10">
        {headliners.map((a) => (
          <div
            key={a.name}
            className="group relative overflow-hidden border-b border-white/10"
            data-hover
          >
            <div
              className="absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-25"
              style={artFor(a.name)}
            />
            <div className="relative z-10 flex flex-col gap-3 py-6 md:flex-row md:items-center md:justify-between md:py-8">
              <div className="flex items-baseline gap-4 md:gap-8">
                <span className="font-mono2 text-[10px] tracking-[0.3em] text-fuchsia-400/70 w-10">
                  {a.day}
                </span>
                <h3
                  className="chromatic font-display font-black uppercase leading-none text-white transition-transform duration-500 group-hover:translate-x-3 group-hover:text-acid"
                  style={{ fontSize: "clamp(1.8rem, 6vw, 4.5rem)" }}
                >
                  {a.name}
                </h3>
              </div>
              <div className="flex items-center gap-4 pl-14 md:pl-0 font-mono2 text-[10px] md:text-xs tracking-[0.25em] text-white/50">
                <span className="rounded-full border border-white/15 px-3 py-1">{a.stage}</span>
                <span className="text-cyan-300">{a.time}</span>
                <span className="hidden text-white/40 lg:inline">{a.genre.toUpperCase()}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* support acts */}
      <div className="mt-14 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {support.map((a, i) => (
          <div
            key={a.name}
            className="warp-on-view glass-acid group relative overflow-hidden rounded-2xl p-5 transition-all duration-500 hover:-translate-y-1 hover:bg-white/[0.07]"
            style={{ transitionDelay: `${(i % 6) * 50}ms` }}
            data-hover
          >
            <div
              className="absolute -right-8 -top-8 h-28 w-28 rounded-full opacity-20 blur-2xl transition-all duration-500 group-hover:opacity-50 group-hover:scale-150"
              style={artFor(a.name)}
            />
            <div className="flex items-start justify-between gap-3">
              <div>
                <h4 className="chromatic font-display text-lg font-bold text-white group-hover:text-acid transition-colors">
                  {a.name}
                </h4>
                <p className="mt-1 text-xs text-white/45">{a.genre}</p>
              </div>
              <span className="rounded-full border border-white/15 px-2.5 py-1 font-mono2 text-[9px] tracking-[0.2em] text-cyan-300">
                {a.day} · {a.time}
              </span>
            </div>
            <div className="mt-4 font-mono2 text-[9px] tracking-[0.3em] text-white/35">{a.stage}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
