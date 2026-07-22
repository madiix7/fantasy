import SectionHeading from "@/components/SectionHeading";
import { TIERS } from "@/data/festival";
import { useBooking } from "@/store/booking";

export default function Tickets() {
  const { openBooking } = useBooking();

  return (
    <section id="tickets" className="relative mx-auto max-w-7xl px-5 py-28 md:px-8 md:py-40">
      <SectionHeading kicker="THE TRANSMISSION" title="CHOOSE YOUR" accent="DOSE" />

      <div className="grid gap-6 md:grid-cols-3">
        {TIERS.map((t, i) => {
          const pct = Math.min(100, Math.round((t.stock / 2500) * 100));
          return (
            <article
              key={t.id}
              className={`warp-on-view relative flex flex-col rounded-[28px] p-[1.5px] transition-transform duration-500 hover:-translate-y-2 ${
                t.popular ? "md:-mt-6 md:mb-6" : ""
              }`}
              style={{ transitionDelay: `${i * 90}ms` }}
            >
              <div className={`absolute inset-0 rounded-[28px] bg-gradient-to-b ${t.color} opacity-60`} />
              <div className={`relative flex h-full flex-col rounded-[27px] bg-[#0a0612]/95 p-7 md:p-8 ${t.glow}`}>
                {t.popular && (
                  <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-fuchsia-500 to-violet-500 px-4 py-1 font-mono2 text-[9px] tracking-[0.3em] text-white">
                    MOST TRIPPED
                  </span>
                )}
                <h3 className="font-display text-2xl font-black tracking-wide text-white">{t.name}</h3>
                <p className="mt-2 min-h-[40px] text-xs leading-relaxed text-white/50">{t.blurb}</p>

                <div className="mt-6 flex items-end gap-2">
                  <span className="font-display text-5xl font-black text-acid">€{t.price}</span>
                  <span className="mb-1.5 font-mono2 text-[10px] tracking-[0.2em] text-white/40">/ PERSON</span>
                </div>

                <ul className="mt-6 flex-1 space-y-2.5">
                  {t.perks.map((p) => (
                    <li key={p} className="flex items-start gap-2.5 text-xs md:text-sm text-white/65">
                      <span className="mt-0.5 text-fuchsia-400">✦</span>
                      {p}
                    </li>
                  ))}
                </ul>

                {/* stock bar */}
                <div className="mt-6">
                  <div className="mb-1.5 flex justify-between font-mono2 text-[9px] tracking-[0.2em] text-white/40">
                    <span>REMAINING</span>
                    <span className={t.stock < 200 ? "text-rose-400" : "text-cyan-300"}>
                      {t.stock} LEFT
                    </span>
                  </div>
                  <div className="h-1 overflow-hidden rounded-full bg-white/10">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${t.color}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                <button
                  onClick={() => openBooking(t.id)}
                  className={`mt-7 w-full rounded-full bg-gradient-to-r ${t.color} py-3.5 font-display text-xs font-bold tracking-[0.25em] text-white transition-all duration-300 hover:scale-[1.03] hover:brightness-125 active:scale-95`}
                >
                  SELECT {t.name}
                </button>
              </div>
            </article>
          );
        })}
      </div>

      <p className="warp-on-view mt-8 text-center font-mono2 text-[10px] tracking-[0.25em] text-white/35">
        ALL PASSES INCLUDE 3-DAY ACCESS · PAYMENT PLAN AVAILABLE AT CHECKOUT · 18+ ONLY
      </p>
    </section>
  );
}
