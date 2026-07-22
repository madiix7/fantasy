import { useState } from "react";
import SectionHeading from "@/components/SectionHeading";

const FAQS = [
  {
    q: "Is FANTASY really 72 hours non-stop?",
    a: "Yes. Gates open Friday 14:00 and the last transmission ends Monday at sunrise. The Garden hosts sound baths and yoga in the mornings so you can recharge without leaving the trip.",
  },
  {
    q: "What should I bring to the desert?",
    a: "A tent (or book glamping), refillable water bottle — water stations are free — sunscreen, warm layers for 4 AM, and an open mind. Glass, fireworks and bad vibes are confiscated at the gate.",
  },
  {
    q: "Can I get a refund or transfer my pass?",
    a: "Passes are refundable up to 60 days before the event. After that you can transfer your pass to another human through your booking link — names on passes must match ID at the gate.",
  },
  {
    q: "Is there phone signal / charging?",
    a: "Signal is deliberately weak — consider it a feature. ACID and EGO DEATH passes include locker charging; solar charging totems are scattered around the campsite for everyone else.",
  },
  {
    q: "How do I get to SECTOR 9?",
    a: "Shuttle buses run from Las Vegas and Los Angeles every 2 hours. Parking passes are available at checkout. Coordinates are revealed to ticket holders 48h before gates.",
  },
  {
    q: "Is the festival safe?",
    a: "24/7 medical tent, trained psychedelic first-aid (the 'White Rabbits'), free water, shaded rest domes and a strict no-harassment policy enforced by our care team. Look out for each other.",
  },
];

export default function Faq() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section id="faq" className="relative mx-auto max-w-4xl px-5 py-28 md:px-8 md:py-40">
      <SectionHeading kicker="THE MANUAL" title="QUESTIONS FROM" accent="THE VOID" />

      <div className="space-y-3">
        {FAQS.map((f, i) => {
          const open = openIdx === i;
          return (
            <div
              key={i}
              className={`warp-on-view overflow-hidden rounded-2xl border transition-all duration-500 ${
                open ? "holo-border" : "border-white/10 bg-white/[0.02]"
              }`}
              style={{ transitionDelay: `${i * 40}ms` }}
            >
              <button
                onClick={() => setOpenIdx(open ? null : i)}
                className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
              >
                <span className={`font-display text-sm md:text-base font-bold transition-colors ${open ? "text-acid" : "text-white/85"}`}>
                  {f.q}
                </span>
                <span
                  className={`shrink-0 font-display text-xl transition-transform duration-500 ${
                    open ? "rotate-45 text-fuchsia-400" : "text-white/40"
                  }`}
                >
                  +
                </span>
              </button>
              <div
                className={`grid transition-[grid-template-rows] duration-500 ${
                  open ? "[grid-template-rows:1fr]" : "[grid-template-rows:0fr]"
                }`}
              >
                <div className="overflow-hidden">
                  <p className="px-6 pb-6 text-sm leading-relaxed text-white/55">{f.a}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
