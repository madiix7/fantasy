import { FESTIVAL, TIERS, type Booking } from "@/data/festival";

/** deterministic pseudo-random generator from a string seed */
function seeded(seed: string) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h ^= h << 13;
    h ^= h >>> 17;
    h ^= h << 5;
    return ((h >>> 0) % 1000) / 1000;
  };
}

/** draw a decorative pseudo-QR grid (visual only) */
export function drawPseudoQR(
  ctx: CanvasRenderingContext2D,
  seed: string,
  x: number,
  y: number,
  size: number,
  dark = "#0a0612",
  light = "#f4f0ff"
) {
  const n = 21;
  const cell = size / n;
  const rnd = seeded(seed);
  ctx.fillStyle = light;
  ctx.fillRect(x - cell, y - cell, size + cell * 2, size + cell * 2);
  ctx.fillStyle = dark;
  const finder = (fx: number, fy: number) => {
    ctx.fillRect(x + fx * cell, y + fy * cell, cell * 7, cell * 7);
    ctx.fillStyle = light;
    ctx.fillRect(x + (fx + 1) * cell, y + (fy + 1) * cell, cell * 5, cell * 5);
    ctx.fillStyle = dark;
    ctx.fillRect(x + (fx + 2) * cell, y + (fy + 2) * cell, cell * 3, cell * 3);
  };
  for (let r = 0; r < n; r++)
    for (let c = 0; c < n; c++) {
      const inFinder =
        (r < 8 && c < 8) || (r < 8 && c > n - 9) || (r > n - 9 && c < 8);
      if (!inFinder && rnd() > 0.52) ctx.fillRect(x + c * cell, y + r * cell, cell, cell);
    }
  finder(0, 0);
  finder(n - 7, 0);
  finder(0, n - 7);
}

/** render the full festival pass to a canvas and trigger a PNG download */
export function downloadTicketPNG(booking: Booking) {
  const W = 1240, H = 620;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;

  // acid background
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, "#1a0533");
  g.addColorStop(0.35, "#4c0577");
  g.addColorStop(0.65, "#a0057a");
  g.addColorStop(1, "#00c2d1");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // swirl blobs
  const rnd = seeded(booking.ref);
  for (let i = 0; i < 14; i++) {
    const cx = rnd() * W, cy = rnd() * H, r = 60 + rnd() * 220;
    const hues = ["255,46,196", "0,240,255", "166,255,0", "123,46,255", "255,179,0"];
    const rg = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    rg.addColorStop(0, `rgba(${hues[i % hues.length]},0.35)`);
    rg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // dark content panel
  ctx.fillStyle = "rgba(5,2,8,0.82)";
  const px = 48, py = 48, pw = W - 96 - 320, ph = H - 96;
  ctx.beginPath();
  ctx.roundRect(px, py, pw, ph, 28);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.25)";
  ctx.lineWidth = 2;
  ctx.stroke();

  // perforation
  ctx.strokeStyle = "rgba(255,255,255,0.35)";
  ctx.setLineDash([10, 10]);
  ctx.beginPath();
  ctx.moveTo(px + pw + 24, py);
  ctx.lineTo(px + pw + 24, py + ph);
  ctx.stroke();
  ctx.setLineDash([]);

  // texts
  ctx.fillStyle = "#ffffff";
  ctx.font = "900 64px Unbounded, sans-serif";
  ctx.fillText("FANTASY", px + 40, py + 92);
  ctx.font = "400 20px 'Space Mono', monospace";
  ctx.fillStyle = "#7ff3ff";
  ctx.fillText(`${FESTIVAL.dates}  ·  ${FESTIVAL.location}`, px + 40, py + 128);

  ctx.fillStyle = "rgba(255,255,255,0.55)";
  ctx.font = "400 16px 'Space Mono', monospace";
  ctx.fillText("HOLDER", px + 40, py + 190);
  ctx.fillText("PASSES", px + 40, py + 268);
  ctx.fillText("BOOKING REF", px + 40, py + 346);

  ctx.fillStyle = "#ffffff";
  ctx.font = "700 30px 'Space Grotesk', sans-serif";
  ctx.fillText(booking.name.toUpperCase(), px + 40, py + 226);

  let ty = py + 298;
  ctx.font = "700 20px 'Space Grotesk', sans-serif";
  booking.items.forEach((it) => {
    const tier = TIERS.find((t) => t.id === it.tierId);
    if (tier && it.qty > 0) {
      ctx.fillText(`${it.qty} × ${tier.name}`, px + 40, ty);
      ty += 28;
    }
  });

  ctx.font = "700 30px 'Space Mono', monospace";
  ctx.fillStyle = "#ff7ae0";
  ctx.fillText(booking.ref, px + 40, py + 382);

  ctx.font = "400 15px 'Space Mono', monospace";
  ctx.fillStyle = "rgba(255,255,255,0.5)";
  ctx.fillText(`PAID €${booking.total.toFixed(2)}  ·  18+  ·  NON-TRANSFERABLE`, px + 40, py + ph - 40);

  // QR panel
  drawPseudoQR(ctx, booking.ref, px + pw + 56, py + 56, 216);
  ctx.fillStyle = "rgba(255,255,255,0.75)";
  ctx.font = "400 14px 'Space Mono', monospace";
  ctx.fillText("SCAN AT GATE", px + pw + 56, py + 320);

  // barcode strip
  ctx.fillStyle = "#ffffff";
  let bx = px + pw + 56;
  const rnd2 = seeded(booking.ref + "bar");
  while (bx < px + pw + 56 + 216) {
    const bw = 2 + rnd2() * 5;
    if (rnd2() > 0.4) ctx.fillRect(bx, py + ph - 120, bw, 70);
    bx += bw + 2 + rnd2() * 4;
  }

  const a = document.createElement("a");
  a.download = `FANTASY-${booking.ref}.png`;
  a.href = canvas.toDataURL("image/png");
  a.click();
}
