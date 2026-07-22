import { useEffect, useState } from "react";
import { useBooking } from "@/store/booking";

const LINKS = [
  { href: "#experience", label: "EXPERIENCE" },
  { href: "#lineup", label: "LINEUP" },
  { href: "#schedule", label: "SCHEDULE" },
  { href: "#tickets", label: "TICKETS" },
  { href: "#faq", label: "FAQ" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { openBooking, lastBooking } = useBooking();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav
      className={`fixed inset-x-0 top-0 z-[100] transition-all duration-500 ${
        scrolled ? "glass-acid py-3" : "bg-transparent py-5"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 md:px-8">
        <a href="#top" className="font-display text-lg font-black tracking-[0.25em] text-white">
          <span className="text-acid">FANTASY</span>
          <span className="ml-2 hidden font-mono2 text-[9px] tracking-[0.4em] text-white/40 sm:inline">
            '26
          </span>
        </a>

        <div className="hidden items-center gap-7 md:flex">
          {LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="font-mono2 text-[11px] tracking-[0.3em] text-white/60 transition-colors hover:text-acid"
            >
              {l.label}
            </a>
          ))}
        </div>

        <div className="flex items-center gap-3">
          {lastBooking && (
            <span className="hidden rounded-full border border-emerald-400/40 px-3 py-1 font-mono2 text-[9px] tracking-[0.2em] text-emerald-300 md:inline">
              ✓ {lastBooking.ref}
            </span>
          )}
          <button
            onClick={() => openBooking()}
            className="acid-ring rounded-full px-5 py-2 font-display text-[11px] font-bold tracking-[0.2em] text-white transition-transform hover:scale-105 active:scale-95"
          >
            GET TICKETS
          </button>
          <button
            className="flex h-9 w-9 flex-col items-center justify-center gap-1.5 md:hidden"
            onClick={() => setOpen(!open)}
            aria-label="Menu"
          >
            <span className={`h-[1.5px] w-5 bg-white transition-transform ${open ? "translate-y-[3.5px] rotate-45" : ""}`} />
            <span className={`h-[1.5px] w-5 bg-white transition-transform ${open ? "-translate-y-[3.5px] -rotate-45" : ""}`} />
          </button>
        </div>
      </div>

      {/* mobile menu */}
      <div
        className={`overflow-hidden transition-[max-height] duration-500 md:hidden ${
          open ? "max-h-72" : "max-h-0"
        }`}
      >
        <div className="glass-acid mx-4 mt-3 flex flex-col gap-1 rounded-2xl p-4">
          {LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="rounded-lg px-3 py-2.5 font-mono2 text-xs tracking-[0.3em] text-white/70 hover:bg-white/5 hover:text-acid"
            >
              {l.label}
            </a>
          ))}
        </div>
      </div>
    </nav>
  );
}
