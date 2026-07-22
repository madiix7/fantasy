import { useEffect, useState } from "react";

const WORDS = ["CALIBRATING FREQUENCIES", "DISSOLVING BOUNDARIES", "SUMMONING THE SPIRAL", "ENTERING FANTASY"];

export default function Preloader({ onDone }: { onDone: () => void }) {
  const [progress, setProgress] = useState(0);
  const [wordIdx, setWordIdx] = useState(0);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const start = performance.now();
    const dur = 2200;
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / dur);
      setProgress(Math.floor(p * 100));
      setWordIdx(Math.min(WORDS.length - 1, Math.floor(p * WORDS.length)));
      if (p < 1) raf = requestAnimationFrame(tick);
      else {
        setLeaving(true);
        setTimeout(onDone, 650);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [onDone]);

  return (
    <div
      className={`fixed inset-0 z-[300] flex flex-col items-center justify-center bg-[#050208] transition-all duration-700 ${
        leaving ? "opacity-0 [clip-path:circle(0%_at_50%_50%)]" : "opacity-100 [clip-path:circle(150%_at_50%_50%)]"
      }`}
    >
      <div className="font-mono2 text-xs tracking-[0.4em] text-fuchsia-400/80 mb-6 flicker">
        {WORDS[wordIdx]}
      </div>
      <div className="font-display text-7xl md:text-9xl font-black text-acid tabular-nums">
        {progress}%
      </div>
      <div className="mt-8 h-[2px] w-64 bg-white/10 overflow-hidden rounded-full">
        <div
          className="h-full bg-gradient-to-r from-fuchsia-500 via-violet-500 to-cyan-400 transition-[width] duration-100"
          style={{ width: `${progress}%` }}
        />
      </div>
      <div className="mt-6 font-mono2 text-[10px] tracking-[0.3em] text-white/30">
        122.0 BPM · SETTING THE FLOOR
      </div>
    </div>
  );
}
