import SectionHeading from "@/components/SectionHeading";

const STATS = [
  { v: "72", u: "HOURS", d: "Non-stop music from Friday gates to Monday sunrise" },
  { v: "3", u: "STAGES", d: "The Spiral, The Void and The Garden — each its own universe" },
  { v: "18", u: "ARTISTS", d: "Hand-picked hypnotic minds from 11 countries" },
  { v: "40K", u: "WATTS", d: "Funktion-One stacks tuned for the desert floor" },
];

const FEATURES = [
  {
    icon: "◉",
    title: "THE SPIRAL",
    text: "Our main stage is a 30-meter kinetic vortex of mirrors and lasers that rotates with the BPM. You don't watch it — you fall into it.",
  },
  {
    icon: "◈",
    title: "THE VOID",
    text: "A pitch-black warehouse running on strobes and sub-bass only. Raw, industrial, uncompromising. Not for the faint-hearted.",
  },
  {
    icon: "✿",
    title: "THE GARDEN",
    text: "Daylight downtempo under shaded domes — sound baths, breathwork, psychedelic art installations and the best sunsets of your life.",
  },
];

export default function Experience() {
  return (
    <section id="experience" className="relative mx-auto max-w-7xl px-5 py-28 md:px-8 md:py-40">
      <SectionHeading kicker="THE EXPERIENCE" title="LOSE YOURSELF" accent="TO FIND YOURSELF" />

      <p className="warp-on-view -mt-8 mb-16 max-w-2xl text-base md:text-lg font-light leading-relaxed text-white/60">
        FANTASY is not a festival. It's a three-day dissolution of the boundary between you and the
        sound. A temporary autonomous zone in the Mojave where the floor never stops at{" "}
        <span className="text-acid font-medium">122 BPM</span> and reality is strictly optional.
      </p>

      {/* stats */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
        {STATS.map((s, i) => (
          <div
            key={s.u}
            className="warp-on-view holo-border group rounded-3xl p-6 md:p-8 transition-transform duration-500 hover:-translate-y-2"
            style={{ transitionDelay: `${i * 60}ms` }}
          >
            <div className="font-display text-5xl md:text-6xl font-black text-acid">{s.v}</div>
            <div className="mt-2 font-mono2 text-[10px] tracking-[0.4em] text-white/80">{s.u}</div>
            <p className="mt-3 text-xs md:text-sm leading-relaxed text-white/45">{s.d}</p>
          </div>
        ))}
      </div>

      {/* stage features */}
      <div className="mt-20 grid gap-6 md:grid-cols-3">
        {FEATURES.map((f, i) => (
          <article
            key={f.title}
            className="warp-on-view glass-acid group relative overflow-hidden rounded-3xl p-8 transition-all duration-500 hover:bg-white/[0.06]"
            style={{ transitionDelay: `${i * 80}ms` }}
          >
            <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-fuchsia-600/20 blur-3xl transition-all duration-700 group-hover:bg-cyan-400/25 group-hover:scale-150" />
            <div className="text-4xl text-acid float-y">{f.icon}</div>
            <h3 className="chromatic mt-5 font-display text-xl md:text-2xl font-bold tracking-wide text-white">
              {f.title}
            </h3>
            <p className="mt-4 text-sm leading-relaxed text-white/55">{f.text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
