import { useEffect, useState } from "react";
import { FESTIVAL } from "@/data/festival";
import { useBooking } from "@/store/booking";

function useCountdown(target: Date) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const diff = Math.max(0, target.getTime() - now);
  return {
    d: Math.floor(diff / 86400000),
    h: Math.floor((diff / 3600000) % 24),
    m: Math.floor((diff / 60000) % 60),
    s: Math.floor((diff / 1000) % 60),
  };
}

export default function Hero() {
  const { d, h, m, s } = useCountdown(FESTIVAL.startDate);
  const { openBooking } = useBooking();
  const [scrollHint, setScrollHint] = useState(true);

  useEffect(() => {
    const onScroll = () => setScrollHint(window.scrollY < 80);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const units = [
    { v: d, l: "DAYS" },
    { v: h, l: "HRS" },
    { v: m, l: "MIN" },
    { v: s, l: "SEC" },
  ];

  return (
    <header id="top" className="relative h-[100svh] min-h-[640px] overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/10 to-transparent" />
      {/* radial veil keeps type legible over the brightest acid */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_55%_at_50%_52%,rgba(5,2,8,0.62),transparent_75%)]" />

      {/* content */}
      <div className="relative z-10 flex h-full flex-col items-center justify-center px-4 text-center">
        <div className="mb-5 flex items-center gap-3 font-mono2 text-[10px] md:text-xs tracking-[0.5em] text-white/70">
          <span className="h-px w-8 md:w-16 bg-gradient-to-r from-transparent to-fuchsia-400" />
          {FESTIVAL.dates} — {FESTIVAL.location}
          <span className="h-px w-8 md:w-16 bg-gradient-to-l from-transparent to-cyan-400" />
        </div>

        <h1
          className="glitch font-display font-black leading-[0.85] text-white mix-blend-screen select-none"
          data-text="FANTASY"
          style={{ fontSize: "clamp(4.5rem, 17vw, 15rem)", letterSpacing: "-0.02em" }}
        >
          FANTASY
        </h1>

        <p className="mt-6 max-w-xl text-sm md:text-lg text-white/75 font-light tracking-wide">
          {FESTIVAL.tagline}. Three stages. One desert.{" "}
          <span className="text-acid font-medium">Surrender your senses.</span>
        </p>

        {/* countdown */}
        <div className="mt-10 flex items-center gap-3 md:gap-6">
          {units.map((u, i) => (
            <div key={u.l} className="flex items-center gap-3 md:gap-6">
              <div className="glass-acid rounded-2xl px-4 py-3 md:px-6 md:py-4 min-w-[70px] md:min-w-[92px]">
                <div className="font-display text-2xl md:text-4xl font-bold text-acid tabular-nums">
                  {String(u.v).padStart(2, "0")}
                </div>
                <div className="mt-1 font-mono2 text-[9px] md:text-[10px] tracking-[0.35em] text-white/50">
                  {u.l}
                </div>
              </div>
              {i < units.length - 1 && (
                <span className="font-display text-xl md:text-3xl text-fuchsia-400/70 animate-pulse">:</span>
              )}
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-col sm:flex-row items-center gap-4">
          <button
            onClick={() => openBooking()}
            className="acid-ring group relative rounded-full px-10 py-4 font-display text-sm md:text-base font-bold tracking-[0.2em] text-white transition-transform duration-300 hover:scale-105 active:scale-95"
          >
            <span className="relative z-10 group-hover:text-acid transition-colors duration-300">
              BOOK YOUR TRIP
            </span>
          </button>
          <a
            href="#lineup"
            className="rounded-full border border-white/20 px-8 py-4 font-mono2 text-xs tracking-[0.3em] text-white/70 backdrop-blur-sm transition-all hover:border-cyan-400/60 hover:text-cyan-300"
          >
            EXPLORE LINEUP ↓
          </a>
        </div>
      </div>

      {/* scroll hint */}
      <div
        className={`absolute bottom-6 left-1/2 z-10 -translate-x-1/2 transition-opacity duration-500 ${
          scrollHint ? "opacity-100" : "opacity-0"
        }`}
      >
        <div className="flex flex-col items-center gap-2">
          <span className="font-mono2 text-[9px] tracking-[0.4em] text-white/40">SCROLL TO DISSOLVE</span>
          <div className="h-10 w-[1px] overflow-hidden bg-white/10">
            <div className="h-4 w-full animate-[scrolldrip_1.6s_ease-in-out_infinite] bg-gradient-to-b from-fuchsia-400 to-cyan-400" />
          </div>
        </div>
      </div>
      <style>{`@keyframes scrolldrip { 0%{transform:translateY(-100%)} 100%{transform:translateY(300%)} }`}</style>
    </header>
  );
}
