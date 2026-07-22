import { useEffect, useMemo, useRef, useState } from "react";
import { TIERS, PROMO_CODES, type Booking } from "@/data/festival";
import { useBooking } from "@/store/booking";
import { drawPseudoQR, downloadTicketPNG } from "@/utils/ticketCanvas";

type Step = 0 | 1 | 2 | 3;
const STEP_LABELS = ["TICKETS", "DETAILS", "PAYMENT", "PASS"];
const MAX_PER_TIER = 8;

const PROCESSING_MSGS = [
  "TRANSMITTING TO THE VOID",
  "ENCRYPTING YOUR FREQUENCY",
  "THE DESERT IS CONFIRMING",
  "SIGNAL LOCKED",
];

function genRef() {
  const chars = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  let r = "";
  for (let i = 0; i < 6; i++) r += chars[Math.floor(Math.random() * chars.length)];
  return `FNT-${r}`;
}

export default function BookingModal() {
  const { isOpen, presetTier, closeBooking, setLastBooking } = useBooking();
  const [step, setStep] = useState<Step>(0);
  const [qty, setQty] = useState<Record<string, number>>({});
  const [promoInput, setPromoInput] = useState("");
  const [promo, setPromo] = useState<string | null>(null);
  const [promoMsg, setPromoMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [buyer, setBuyer] = useState({ name: "", email: "", phone: "" });
  const [card, setCard] = useState({ number: "", expiry: "", cvc: "", name: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [processing, setProcessing] = useState(false);
  const [procMsg, setProcMsg] = useState(0);
  const [booking, setBooking] = useState<Booking | null>(null);
  const qrRef = useRef<HTMLCanvasElement>(null);

  // reset when opened
  useEffect(() => {
    if (isOpen) {
      setStep(0);
      setQty(presetTier ? { [presetTier]: 1 } : {});
      setPromo(null);
      setPromoInput("");
      setPromoMsg(null);
      setErrors({});
      setProcessing(false);
      setBooking(null);
    }
  }, [isOpen, presetTier]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !processing) closeBooking();
    };
    if (isOpen) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, processing, closeBooking]);

  const subtotal = useMemo(
    () => TIERS.reduce((sum, t) => sum + (qty[t.id] ?? 0) * t.price, 0),
    [qty]
  );
  const discount = promo ? subtotal * (PROMO_CODES[promo] ?? 0) : 0;
  const fee = subtotal > 0 ? Math.round((subtotal - discount) * 0.07 * 100) / 100 : 0;
  const total = Math.max(0, subtotal - discount + fee);
  const totalQty = Object.values(qty).reduce((a, b) => a + b, 0);

  const setQ = (id: string, delta: number) =>
    setQty((q) => {
      const next = Math.max(0, Math.min(MAX_PER_TIER, (q[id] ?? 0) + delta));
      return { ...q, [id]: next };
    });

  const applyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    if (!code) return;
    if (PROMO_CODES[code]) {
      setPromo(code);
      setPromoMsg({ ok: true, text: `${code} APPLIED — ${PROMO_CODES[code] * 100}% OFF` });
    } else {
      setPromo(null);
      setPromoMsg({ ok: false, text: "CODE NOT RECOGNIZED BY THE VOID" });
    }
  };

  const validateDetails = () => {
    const e: Record<string, string> = {};
    if (buyer.name.trim().length < 2) e.name = "WE NEED A NAME FOR THE PASS";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(buyer.email)) e.email = "ENTER A VALID EMAIL";
    if (buyer.phone.replace(/\D/g, "").length < 6) e.phone = "ENTER A VALID PHONE NUMBER";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const validateCard = () => {
    const e: Record<string, string> = {};
    if (card.number.replace(/\s/g, "").length !== 16) e.number = "16 DIGITS REQUIRED";
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(card.expiry)) e.expiry = "MM/YY";
    else {
      const [mm, yy] = card.expiry.split("/").map(Number);
      const exp = new Date(2000 + yy, mm);
      if (exp <= new Date()) e.expiry = "CARD EXPIRED";
    }
    if (!/^\d{3,4}$/.test(card.cvc)) e.cvc = "3–4 DIGITS";
    if (card.name.trim().length < 2) e.cardName = "NAME ON CARD REQUIRED";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const pay = () => {
    if (!validateCard()) return;
    setProcessing(true);
    setProcMsg(0);
    const msgTimer = setInterval(() => setProcMsg((i) => Math.min(i + 1, PROCESSING_MSGS.length - 1)), 650);
    setTimeout(() => {
      clearInterval(msgTimer);
      const b: Booking = {
        ref: genRef(),
        items: Object.entries(qty)
          .filter(([, q]) => q > 0)
          .map(([tierId, q]) => ({ tierId, qty: q })),
        name: buyer.name.trim(),
        email: buyer.email.trim(),
        phone: buyer.phone.trim(),
        total,
        discount,
        promo,
        createdAt: new Date().toISOString(),
      };
      setBooking(b);
      setLastBooking(b);
      setProcessing(false);
      setStep(3);
    }, 2600);
  };

  // draw QR when confirmation shows
  useEffect(() => {
    if (step === 3 && booking && qrRef.current) {
      const c = qrRef.current;
      c.width = 200;
      c.height = 200;
      const ctx = c.getContext("2d")!;
      ctx.clearRect(0, 0, 200, 200);
      drawPseudoQR(ctx, booking.ref, 12, 12, 176);
    }
  }, [step, booking]);

  if (!isOpen) return null;

  const formatCardNumber = (v: string) =>
    v.replace(/\D/g, "").slice(0, 16).replace(/(\d{4})(?=\d)/g, "$1 ");
  const formatExpiry = (v: string) => {
    const d = v.replace(/\D/g, "").slice(0, 4);
    return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
  };

  const inputCls = (err?: string) =>
    `w-full rounded-xl border bg-white/[0.04] px-4 py-3 text-sm text-white placeholder-white/30 outline-none transition-colors focus:border-fuchsia-400/70 ${
      err ? "border-rose-500/70" : "border-white/12"
    }`;

  return (
    <div className="fixed inset-0 z-[250] flex items-end justify-center sm:items-center">
      {/* backdrop */}
      <div
        className="absolute inset-0 bg-[#050208]/85 backdrop-blur-md"
        onClick={() => !processing && closeBooking()}
      />

      <div className="relative z-10 flex max-h-[94svh] w-full max-w-2xl flex-col overflow-hidden rounded-t-[28px] border border-white/12 bg-[#0a0612] sm:rounded-[28px]">
        {/* top acid strip */}
        <div className="h-1.5 w-full bg-[linear-gradient(90deg,#ff2ec4,#7b2eff,#00f0ff,#a6ff00,#ff2ec4)] bg-[length:300%_100%] animate-[acidflow_5s_linear_infinite]" />

        {/* header */}
        <div className="flex items-center justify-between border-b border-white/8 px-6 py-4">
          <div className="font-display text-sm font-black tracking-[0.25em] text-white">
            {step === 3 ? "TRANSMISSION COMPLETE" : "BOOK YOUR TRIP"}
          </div>
          {!processing && (
            <button
              onClick={closeBooking}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 text-white/60 transition-colors hover:border-rose-400/60 hover:text-rose-300"
              aria-label="Close"
            >
              ✕
            </button>
          )}
        </div>

        {/* step indicator */}
        {step < 3 && (
          <div className="flex gap-1 border-b border-white/8 px-6 py-3">
            {STEP_LABELS.slice(0, 3).map((l, i) => (
              <div key={l} className="flex flex-1 items-center gap-2">
                <span
                  className={`flex h-6 w-6 items-center justify-center rounded-full font-mono2 text-[9px] ${
                    i < step
                      ? "bg-emerald-400/20 text-emerald-300"
                      : i === step
                        ? "bg-fuchsia-500/25 text-fuchsia-300"
                        : "bg-white/5 text-white/30"
                  }`}
                >
                  {i < step ? "✓" : `0${i + 1}`}
                </span>
                <span
                  className={`font-mono2 text-[9px] tracking-[0.25em] ${
                    i === step ? "text-white" : "text-white/35"
                  }`}
                >
                  {l}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* body */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {/* ============ STEP 0 — TICKETS ============ */}
          {step === 0 && (
            <div className="space-y-4">
              {TIERS.map((t) => {
                const q = qty[t.id] ?? 0;
                return (
                  <div
                    key={t.id}
                    className={`flex items-center justify-between gap-4 rounded-2xl border p-4 transition-all duration-300 ${
                      q > 0 ? "holo-border" : "border-white/10 bg-white/[0.02]"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className={`h-2 w-2 rounded-full bg-gradient-to-r ${t.color}`} />
                        <h4 className="font-display text-sm font-bold text-white">{t.name}</h4>
                      </div>
                      <p className="mt-1 truncate text-xs text-white/45">{t.blurb}</p>
                      <div className="mt-1 font-mono2 text-xs text-cyan-300">
                        €{t.price} <span className="text-white/30">/ person</span>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-3">
                      <button
                        onClick={() => setQ(t.id, -1)}
                        disabled={q === 0}
                        className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-lg text-white/70 transition-all hover:border-fuchsia-400/60 hover:text-white disabled:opacity-25"
                      >
                        −
                      </button>
                      <span className="w-6 text-center font-display text-lg font-bold tabular-nums text-white">
                        {q}
                      </span>
                      <button
                        onClick={() => setQ(t.id, 1)}
                        disabled={q >= MAX_PER_TIER}
                        className={`flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-r ${t.color} text-lg text-white transition-all hover:brightness-125 disabled:opacity-25`}
                      >
                        +
                      </button>
                    </div>
                  </div>
                );
              })}

              {/* promo */}
              <div className="rounded-2xl border border-dashed border-white/15 p-4">
                <div className="flex gap-2">
                  <input
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                    placeholder="PROMO CODE (TRY: FANTASY20)"
                    className={inputCls()}
                  />
                  <button
                    onClick={applyPromo}
                    className="shrink-0 rounded-xl border border-fuchsia-400/50 px-5 font-mono2 text-[10px] tracking-[0.25em] text-fuchsia-300 transition-colors hover:bg-fuchsia-500/15"
                  >
                    APPLY
                  </button>
                </div>
                {promoMsg && (
                  <p className={`mt-2 font-mono2 text-[10px] tracking-[0.2em] ${promoMsg.ok ? "text-emerald-300" : "text-rose-400"}`}>
                    {promoMsg.text}
                  </p>
                )}
              </div>

              {/* summary */}
              <div className="space-y-1.5 rounded-2xl bg-white/[0.03] p-4 font-mono2 text-xs">
                <div className="flex justify-between text-white/55">
                  <span>SUBTOTAL ({totalQty} {totalQty === 1 ? "PASS" : "PASSES"})</span>
                  <span>€{subtotal.toFixed(2)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-emerald-300">
                    <span>DISCOUNT ({promo})</span>
                    <span>−€{discount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-white/55">
                  <span>SERVICE FEE (7%)</span>
                  <span>€{fee.toFixed(2)}</span>
                </div>
                <div className="mt-2 flex justify-between border-t border-white/10 pt-2.5 font-display text-base font-bold text-white">
                  <span>TOTAL</span>
                  <span className="text-acid">€{total.toFixed(2)}</span>
                </div>
              </div>

              <button
                onClick={() => totalQty > 0 && setStep(1)}
                disabled={totalQty === 0}
                className="acid-ring w-full rounded-full py-4 font-display text-sm font-bold tracking-[0.25em] text-white transition-transform hover:scale-[1.02] active:scale-95 disabled:opacity-30"
              >
                {totalQty === 0 ? "SELECT AT LEAST ONE PASS" : `CONTINUE — €${total.toFixed(2)}`}
              </button>
            </div>
          )}

          {/* ============ STEP 1 — DETAILS ============ */}
          {step === 1 && (
            <div className="space-y-4">
              <p className="font-mono2 text-[10px] tracking-[0.25em] text-white/40">
                THE PASS BELONGS TO WHOEVER'S NAME IS BELOW. CHOOSE WISELY.
              </p>
              <div>
                <label className="mb-1.5 block font-mono2 text-[10px] tracking-[0.25em] text-white/50">
                  FULL NAME *
                </label>
                <input
                  value={buyer.name}
                  onChange={(e) => setBuyer({ ...buyer, name: e.target.value })}
                  placeholder="RIVER STARDUST"
                  className={inputCls(errors.name)}
                />
                {errors.name && <p className="mt-1 text-xs text-rose-400">{errors.name}</p>}
              </div>
              <div>
                <label className="mb-1.5 block font-mono2 text-[10px] tracking-[0.25em] text-white/50">
                  EMAIL *
                </label>
                <input
                  type="email"
                  value={buyer.email}
                  onChange={(e) => setBuyer({ ...buyer, email: e.target.value })}
                  placeholder="you@thevoid.com"
                  className={inputCls(errors.email)}
                />
                {errors.email && <p className="mt-1 text-xs text-rose-400">{errors.email}</p>}
              </div>
              <div>
                <label className="mb-1.5 block font-mono2 text-[10px] tracking-[0.25em] text-white/50">
                  PHONE *
                </label>
                <input
                  type="tel"
                  value={buyer.phone}
                  onChange={(e) => setBuyer({ ...buyer, phone: e.target.value })}
                  placeholder="+1 555 012 3456"
                  className={inputCls(errors.phone)}
                />
                {errors.phone && <p className="mt-1 text-xs text-rose-400">{errors.phone}</p>}
              </div>
              <label className="flex items-start gap-3 rounded-xl border border-white/10 p-4 text-xs leading-relaxed text-white/55">
                <input type="checkbox" required className="mt-0.5 accent-fuchsia-500" />
                I UNDERSTAND THAT FANTASY IS AN 18+ EVENT AND THAT MY EGO MAY NOT SURVIVE THE WEEKEND.
              </label>
              <div className="flex gap-3">
                <button
                  onClick={() => setStep(0)}
                  className="rounded-full border border-white/15 px-6 py-4 font-mono2 text-[10px] tracking-[0.25em] text-white/60 hover:border-white/40"
                >
                  ← BACK
                </button>
                <button
                  onClick={() => validateDetails() && setStep(2)}
                  className="acid-ring flex-1 rounded-full py-4 font-display text-sm font-bold tracking-[0.25em] text-white transition-transform hover:scale-[1.02] active:scale-95"
                >
                  CONTINUE TO PAYMENT
                </button>
              </div>
            </div>
          )}

          {/* ============ STEP 2 — PAYMENT ============ */}
          {step === 2 && (
            <div className="space-y-4">
              {processing ? (
                <div className="flex flex-col items-center py-14">
                  <div className="relative h-24 w-24">
                    <div className="absolute inset-0 rounded-full border-2 border-fuchsia-500/30" />
                    <div className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-fuchsia-400 border-r-cyan-400" />
                    <div className="absolute inset-3 animate-[spin_1.4s_linear_infinite_reverse] rounded-full border-2 border-transparent border-t-violet-400" />
                    <div className="absolute inset-0 flex items-center justify-center font-display text-lg font-black text-acid">
                      ◉
                    </div>
                  </div>
                  <p className="mt-8 font-mono2 text-xs tracking-[0.35em] text-fuchsia-300 flicker">
                    {PROCESSING_MSGS[procMsg]}
                  </p>
                  <p className="mt-2 font-mono2 text-[10px] tracking-[0.25em] text-white/30">
                    DO NOT CLOSE THIS WINDOW
                  </p>
                </div>
              ) : (
                <>
                  {/* order recap */}
                  <div className="rounded-2xl bg-white/[0.03] p-4 font-mono2 text-xs">
                    {bookingRecap(qty).map((r) => (
                      <div key={r.label} className="flex justify-between py-0.5 text-white/55">
                        <span>{r.label}</span>
                        <span>€{r.amount.toFixed(2)}</span>
                      </div>
                    ))}
                    {discount > 0 && (
                      <div className="flex justify-between py-0.5 text-emerald-300">
                        <span>DISCOUNT ({promo})</span>
                        <span>−€{discount.toFixed(2)}</span>
                      </div>
                    )}
                    <div className="flex justify-between py-0.5 text-white/55">
                      <span>SERVICE FEE</span>
                      <span>€{fee.toFixed(2)}</span>
                    </div>
                    <div className="mt-2 flex justify-between border-t border-white/10 pt-2.5 font-display text-base font-bold text-white">
                      <span>CHARGED</span>
                      <span className="text-acid">€{total.toFixed(2)}</span>
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block font-mono2 text-[10px] tracking-[0.25em] text-white/50">
                      CARD NUMBER *
                    </label>
                    <input
                      inputMode="numeric"
                      value={card.number}
                      onChange={(e) => setCard({ ...card, number: formatCardNumber(e.target.value) })}
                      placeholder="4242 4242 4242 4242"
                      className={inputCls(errors.number)}
                    />
                    {errors.number && <p className="mt-1 text-xs text-rose-400">{errors.number}</p>}
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1.5 block font-mono2 text-[10px] tracking-[0.25em] text-white/50">
                        EXPIRY *
                      </label>
                      <input
                        inputMode="numeric"
                        value={card.expiry}
                        onChange={(e) => setCard({ ...card, expiry: formatExpiry(e.target.value) })}
                        placeholder="MM/YY"
                        className={inputCls(errors.expiry)}
                      />
                      {errors.expiry && <p className="mt-1 text-xs text-rose-400">{errors.expiry}</p>}
                    </div>
                    <div>
                      <label className="mb-1.5 block font-mono2 text-[10px] tracking-[0.25em] text-white/50">
                        CVC *
                      </label>
                      <input
                        inputMode="numeric"
                        value={card.cvc}
                        onChange={(e) => setCard({ ...card, cvc: e.target.value.replace(/\D/g, "").slice(0, 4) })}
                        placeholder="•••"
                        className={inputCls(errors.cvc)}
                      />
                      {errors.cvc && <p className="mt-1 text-xs text-rose-400">{errors.cvc}</p>}
                    </div>
                  </div>
                  <div>
                    <label className="mb-1.5 block font-mono2 text-[10px] tracking-[0.25em] text-white/50">
                      NAME ON CARD *
                    </label>
                    <input
                      value={card.name}
                      onChange={(e) => setCard({ ...card, name: e.target.value })}
                      placeholder="RIVER STARDUST"
                      className={inputCls(errors.cardName)}
                    />
                    {errors.cardName && <p className="mt-1 text-xs text-rose-400">{errors.cardName}</p>}
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={() => setStep(1)}
                      className="rounded-full border border-white/15 px-6 py-4 font-mono2 text-[10px] tracking-[0.25em] text-white/60 hover:border-white/40"
                    >
                      ← BACK
                    </button>
                    <button
                      onClick={pay}
                      className="flex-1 rounded-full bg-gradient-to-r from-fuchsia-500 via-violet-500 to-cyan-400 py-4 font-display text-sm font-bold tracking-[0.2em] text-white transition-all hover:scale-[1.02] hover:brightness-125 active:scale-95"
                    >
                      PAY €{total.toFixed(2)} — ENTER THE VOID
                    </button>
                  </div>
                  <p className="text-center font-mono2 text-[9px] tracking-[0.2em] text-white/30">
                    DEMO CHECKOUT — NO REAL PAYMENT IS PROCESSED
                  </p>
                </>
              )}
            </div>
          )}

          {/* ============ STEP 3 — CONFIRMATION ============ */}
          {step === 3 && booking && (
            <div className="flex flex-col items-center text-center">
              <div className="float-y flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-cyan-500 text-4xl text-[#050208]">
                ✓
              </div>
              <h3 className="mt-6 font-display text-2xl md:text-3xl font-black text-white">
                YOU'RE <span className="text-acid">IN.</span>
              </h3>
              <p className="mt-2 max-w-sm text-sm text-white/55">
                Your passes are confirmed, {booking.name.split(" ")[0]}. A transmission has been
                sent to <span className="text-cyan-300">{booking.email}</span>.
              </p>

              <div className="ticket-notch holo-border mt-8 w-full max-w-md rounded-3xl bg-white/[0.03] p-6">
                <div className="flex items-center justify-between gap-4">
                  <div className="text-left">
                    <div className="font-mono2 text-[9px] tracking-[0.3em] text-white/40">BOOKING REF</div>
                    <div className="font-display text-2xl font-black text-acid">{booking.ref}</div>
                    <div className="mt-3 space-y-1 text-left font-mono2 text-[11px] text-white/60">
                      {booking.items.map((it) => {
                        const tier = TIERS.find((t) => t.id === it.tierId)!;
                        return (
                          <div key={it.tierId}>
                            {it.qty} × {tier.name}
                          </div>
                        );
                      })}
                      <div className="pt-1 text-white">
                        PAID €{booking.total.toFixed(2)}
                      </div>
                    </div>
                  </div>
                  <canvas ref={qrRef} className="h-[100px] w-[100px] shrink-0 rounded-lg" />
                </div>
              </div>

              <div className="mt-8 flex w-full max-w-md flex-col gap-3 sm:flex-row">
                <button
                  onClick={() => downloadTicketPNG(booking)}
                  className="acid-ring flex-1 rounded-full py-4 font-display text-xs font-bold tracking-[0.2em] text-white transition-transform hover:scale-[1.03] active:scale-95"
                >
                  ↓ DOWNLOAD PASS
                </button>
                <button
                  onClick={closeBooking}
                  className="flex-1 rounded-full border border-white/20 py-4 font-mono2 text-[10px] tracking-[0.25em] text-white/70 transition-colors hover:border-cyan-400/60 hover:text-cyan-300"
                >
                  BACK TO REALITY
                </button>
              </div>
              <p className="mt-6 font-mono2 text-[9px] tracking-[0.25em] text-white/30">
                AUG 21–23 · SECTOR 9, MOJAVE DESERT · GATES OPEN 14:00 FRI
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function bookingRecap(qty: Record<string, number>) {
  return TIERS.filter((t) => (qty[t.id] ?? 0) > 0).map((t) => ({
    label: `${qty[t.id]} × ${t.name}`,
    amount: (qty[t.id] ?? 0) * t.price,
  }));
}
