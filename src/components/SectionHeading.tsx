interface Props {
  kicker: string;
  title: string;
  accent?: string;
}

export default function SectionHeading({ kicker, title, accent }: Props) {
  return (
    <div className="warp-on-view mb-14 md:mb-20">
      <div className="mb-4 flex items-center gap-3 font-mono2 text-[10px] md:text-xs tracking-[0.5em] text-fuchsia-400/80">
        <span className="h-px w-10 bg-fuchsia-400/60" />
        {kicker}
      </div>
      <h2 className="font-display text-4xl md:text-7xl font-black leading-[0.95] tracking-tight text-white">
        {title}{" "}
        {accent && <span className="text-acid">{accent}</span>}
      </h2>
    </div>
  );
}
