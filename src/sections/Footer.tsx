import { useState } from "react";
import { FESTIVAL } from "@/data/festival";
import { useBooking } from "@/store/booking";

export default function Footer() {
  const { openBooking } = useBooking();
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const subscribe = () => {
    if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) setSubscribed(true);
  };

  return (
    <footer className="relative border-t border-white/10">
      {/* CTA band */}
      <div className="mx-auto max-w-7xl px-5 py-24 text-center md:px-8">
        <h2 className="warp-on-view font-display font-black leading-[0.9] text-white" style={{ fontSize: "clamp(2.5rem, 9vw, 7rem)" }}>
          THE DESERT IS<br />
          <span className="glitch text-acid" data-text="CALLING">CALLING</span>
        </h2>
        <button
          onClick={() => openBooking()}
          className="warp-on-view acid-ring mt-10 rounded-full px-12 py-5 font-display text-sm md:text-base font-bold tracking-[0.25em] text-white transition-transform hover:scale-105 active:scale-95"
        >
          BOOK YOUR TRIP — FROM €89
        </button>

        {/* newsletter */}
        <div className="warp-on-view mx-auto mt-16 max-w-md">
          {subscribed ? (
            <p className="font-mono2 text-xs tracking-[0.25em] text-emerald-300">
              ✓ FREQUENCY LOCKED. SEE YOU IN THE VOID.
            </p>
          ) : (
            <div className="flex gap-2">
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="EMAIL FOR SECRET SETS & PRESALE"
                className="flex-1 rounded-full border border-white/15 bg-white/[0.04] px-5 py-3 text-xs text-white placeholder-white/30 outline-none focus:border-fuchsia-400/70"
              />
              <button
                onClick={subscribe}
                className="rounded-full border border-fuchsia-400/50 px-6 font-mono2 text-[10px] tracking-[0.25em] text-fuchsia-300 transition-colors hover:bg-fuchsia-500/15"
              >
                JOIN
              </button>
            </div>
          )}
        </div>
      </div>

      {/* bottom bar */}
      <div className="border-t border-white/8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-5 py-8 md:flex-row md:px-8">
          <div className="font-display text-sm font-black tracking-[0.25em] text-white">
            <span className="text-acid">FANTASY</span>
            <span className="ml-3 font-mono2 text-[9px] tracking-[0.3em] text-white/35">
              {FESTIVAL.dates} · {FESTIVAL.location}
            </span>
          </div>
          <div className="flex gap-6 font-mono2 text-[10px] tracking-[0.25em] text-white/40">
            {["INSTAGRAM", "TIKTOK", "RESIDENT ADVISOR", "SPOTIFY"].map((s) => (
              <a key={s} href="#top" className="transition-colors hover:text-acid">
                {s}
              </a>
            ))}
          </div>
          <div className="font-mono2 text-[9px] tracking-[0.25em] text-white/25">
            © 2026 FANTASY COLLECTIVE · REALITY OPTIONAL
          </div>
        </div>
      </div>
    </footer>
  );
}
