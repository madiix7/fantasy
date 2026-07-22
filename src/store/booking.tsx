import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import type { Booking } from "@/data/festival";

interface BookingContextValue {
  isOpen: boolean;
  presetTier: string | null;
  openBooking: (tierId?: string) => void;
  closeBooking: () => void;
  lastBooking: Booking | null;
  setLastBooking: (b: Booking | null) => void;
}

const BookingContext = createContext<BookingContextValue | null>(null);

export function BookingProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [presetTier, setPresetTier] = useState<string | null>(null);
  const [lastBooking, setLastBooking] = useState<Booking | null>(() => {
    try {
      const raw = localStorage.getItem("fantasy_booking");
      return raw ? (JSON.parse(raw) as Booking) : null;
    } catch {
      return null;
    }
  });

  const openBooking = useCallback((tierId?: string) => {
    setPresetTier(tierId ?? null);
    setIsOpen(true);
    document.body.style.overflow = "hidden";
  }, []);

  const closeBooking = useCallback(() => {
    setIsOpen(false);
    document.body.style.overflow = "";
  }, []);

  const persist = useCallback((b: Booking | null) => {
    setLastBooking(b);
    try {
      if (b) localStorage.setItem("fantasy_booking", JSON.stringify(b));
      else localStorage.removeItem("fantasy_booking");
    } catch {
      /* storage unavailable */
    }
  }, []);

  return (
    <BookingContext.Provider
      value={{ isOpen, presetTier, openBooking, closeBooking, lastBooking, setLastBooking: persist }}
    >
      {children}
    </BookingContext.Provider>
  );
}

export function useBooking() {
  const ctx = useContext(BookingContext);
  if (!ctx) throw new Error("useBooking must be used within BookingProvider");
  return ctx;
}
