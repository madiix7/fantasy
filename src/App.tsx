import { useState } from "react";
import { BookingProvider } from "@/store/booking";
import { useRevealRoot } from "@/hooks/useReveal";
import PsychedelicCanvas from "@/components/PsychedelicCanvas";
import Preloader from "@/components/Preloader";
import Cursor from "@/components/Cursor";
import Navbar from "@/components/Navbar";
import BookingModal from "@/components/BookingModal";
import Hero from "@/sections/Hero";
import Marquee from "@/sections/Marquee";
import Experience from "@/sections/Experience";
import Lineup from "@/sections/Lineup";
import Schedule from "@/sections/Schedule";
import Tickets from "@/sections/Tickets";
import Faq from "@/sections/Faq";
import Footer from "@/sections/Footer";

export default function App() {
  const [loaded, setLoaded] = useState(false);
  const rootRef = useRevealRoot<HTMLDivElement>();

  return (
    <BookingProvider>
      <div ref={rootRef} className="grain relative min-h-screen bg-[#050208] text-white">
        {!loaded && <Preloader onDone={() => setLoaded(true)} />}

        {/* single fixed acid shader for the whole trip */}
        <PsychedelicCanvas className="fixed inset-0 h-full w-full" scrollFade />
        <div className="scanline" />
        <Cursor />
        <Navbar />

        {/* hero rides the raw shader */}
        <Hero />

        {/* content floats on a translucent veil so the trip bleeds through */}
        <main className="relative bg-[#050208]/[0.85]">
          <Marquee
            items={["FANTASY", "72 HOURS NON-STOP", "3 STAGES", "122 BPM", "AUG 21–23 2026", "SECTOR 9 MOJAVE"]}
          />
          <Experience />
          <Lineup />
          <Marquee
            reverse
            speed={34}
            items={["BOOK YOUR TRIP", "SPIRAL PASS €89", "ACID PASS €179", "EGO DEATH €349", "18+ ONLY"]}
          />
          <Schedule />
          <Tickets />
          <Faq />
          <Footer />
        </main>

        <BookingModal />
      </div>
    </BookingProvider>
  );
}
