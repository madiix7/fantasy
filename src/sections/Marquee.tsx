interface Props {
  items: string[];
  reverse?: boolean;
  speed?: number;
  className?: string;
}

export default function Marquee({ items, reverse = false, speed = 28, className = "" }: Props) {
  const row = (
    <div className="flex shrink-0 items-center">
      {items.map((it, i) => (
        <span key={i} className="flex items-center whitespace-nowrap">
          <span className={`font-display text-2xl md:text-4xl font-black tracking-tight ${i % 2 ? "text-stroke" : "text-acid"}`}>
            {it}
          </span>
          <span className="mx-6 text-xl md:text-2xl text-fuchsia-400/70 spiral-spin inline-block">✦</span>
        </span>
      ))}
    </div>
  );
  return (
    <div className={`relative overflow-hidden border-y border-white/10 bg-black/40 py-4 backdrop-blur-sm ${className}`}>
      <div
        className={`marquee-track ${reverse ? "marquee-reverse" : ""}`}
        style={{ "--marquee-speed": `${speed}s` } as React.CSSProperties}
      >
        {row}
        {row}
      </div>
    </div>
  );
}
