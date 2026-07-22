export const FESTIVAL = {
  name: "FANTASY",
  tagline: "A 72-hour psychedelic techno transmission",
  dates: "AUG 21–23 · 2026",
  startDate: new Date("2026-08-21T14:00:00"),
  location: "SECTOR 9 — MOJAVE DESERT, CA",
  bpm: 122,
};

export interface Artist {
  name: string;
  stage: string;
  day: string;
  time: string;
  genre: string;
  headliner?: boolean;
}

export const LINEUP: Artist[] = [
  { name: "VEX MORROW", stage: "THE SPIRAL", day: "FRI", time: "23:00", genre: "Peak-time hypnotic techno", headliner: true },
  { name: "KRYPTA", stage: "THE VOID", day: "FRI", time: "21:00", genre: "Industrial acid", headliner: true },
  { name: "PSYCHONAUT 3000", stage: "THE SPIRAL", day: "SAT", time: "22:00", genre: "Psy-techno ritual", headliner: true },
  { name: "NULL SECT", stage: "THE VOID", day: "SAT", time: "00:00", genre: "Raw hypnotic", headliner: true },
  { name: "AURORA BOREAL", stage: "THE SPIRAL", day: "SUN", time: "21:00", genre: "Melodic trance-techno", headliner: true },
  { name: "LUCID RIOT", stage: "THE VOID", day: "SUN", time: "23:00", genre: "Hard groove", headliner: true },
  { name: "SALVIA DIVIN", stage: "THE GARDEN", day: "FRI", time: "19:00", genre: "Organic downtempo" },
  { name: "AMNESIA UNIT", stage: "THE SPIRAL", day: "FRI", time: "20:00", genre: "Driving techno" },
  { name: "GORGON Hz", stage: "THE VOID", day: "FRI", time: "18:00", genre: "Schranz" },
  { name: "TRIPLEXITY", stage: "THE GARDEN", day: "FRI", time: "16:00", genre: "Psybreaks" },
  { name: "NEBULA WITCH", stage: "THE SPIRAL", day: "SAT", time: "19:00", genre: "Dark prog" },
  { name: "FRACTAL AXIS", stage: "THE GARDEN", day: "SAT", time: "17:00", genre: "Ambient ritual" },
  { name: "OBLIVION MODE", stage: "THE VOID", day: "SAT", time: "02:00", genre: "Acid warehouse" },
  { name: "SIREN SYSTEM", stage: "THE SPIRAL", day: "SAT", time: "00:30", genre: "Euphoric hard dance" },
  { name: "CYBERDECK", stage: "THE VOID", day: "SUN", time: "20:00", genre: "Electro / breakbeat" },
  { name: "HALLUCIN-8", stage: "THE GARDEN", day: "SUN", time: "15:00", genre: "Psydub" },
  { name: "MIRRORSPINE", stage: "THE SPIRAL", day: "SUN", time: "18:00", genre: "Hypnotic techno" },
  { name: "VELVET VORTEX", stage: "THE GARDEN", day: "SUN", time: "19:30", genre: "Cosmic disco" },
];

export interface DaySchedule {
  day: string;
  date: string;
  slots: { time: string; spiral: string; void_: string; garden: string }[];
}

export const SCHEDULE: DaySchedule[] = [
  {
    day: "FRIDAY",
    date: "AUG 21",
    slots: [
      { time: "16:00", spiral: "GATES OPEN", void_: "TRIPLEXITY", garden: "TRIPLEXITY" },
      { time: "18:00", spiral: "AMNESIA UNIT", void_: "GORGON Hz", garden: "SALVIA DIVIN" },
      { time: "20:00", spiral: "AMNESIA UNIT", void_: "KRYPTA", garden: "SALVIA DIVIN" },
      { time: "22:00", spiral: "VEX MORROW", void_: "KRYPTA", garden: "CLOSING RITUAL" },
      { time: "00:00", spiral: "VEX MORROW", void_: "B2B SECRET SET", garden: "SILENT DISCO" },
      { time: "02:00", spiral: "SUNRISE PREP", void_: "B2B SECRET SET", garden: "—" },
    ],
  },
  {
    day: "SATURDAY",
    date: "AUG 22",
    slots: [
      { time: "14:00", spiral: "YOGA / SOUND BATH", void_: "—", garden: "FRACTAL AXIS" },
      { time: "17:00", spiral: "NEBULA WITCH", void_: "CYBERDECK", garden: "FRACTAL AXIS" },
      { time: "19:00", spiral: "NEBULA WITCH", void_: "NULL SECT", garden: "VELVET VORTEX" },
      { time: "22:00", spiral: "PSYCHONAUT 3000", void_: "NULL SECT", garden: "CLOSING RITUAL" },
      { time: "00:30", spiral: "SIREN SYSTEM", void_: "OBLIVION MODE", garden: "SILENT DISCO" },
      { time: "02:00", spiral: "SIREN SYSTEM", void_: "OBLIVION MODE", garden: "—" },
    ],
  },
  {
    day: "SUNDAY",
    date: "AUG 23",
    slots: [
      { time: "14:00", spiral: "BREATHWORK", void_: "—", garden: "HALLUCIN-8" },
      { time: "16:00", spiral: "MIRRORSPINE", void_: "CYBERDECK", garden: "HALLUCIN-8" },
      { time: "18:00", spiral: "MIRRORSPINE", void_: "LUCID RIOT", garden: "VELVET VORTEX" },
      { time: "21:00", spiral: "AURORA BOREAL", void_: "LUCID RIOT", garden: "CLOSING RITUAL" },
      { time: "23:30", spiral: "FINAL TRANSMISSION", void_: "ALL STARS B2B", garden: "—" },
      { time: "02:00", spiral: "EGO DEATH (END)", void_: "ALL STARS B2B", garden: "—" },
    ],
  },
];

export interface TicketTier {
  id: string;
  name: string;
  price: number;
  color: string; // tailwind gradient classes
  glow: string;
  blurb: string;
  perks: string[];
  stock: number;
  popular?: boolean;
}

export const TIERS: TicketTier[] = [
  {
    id: "spiral",
    name: "SPIRAL PASS",
    price: 89,
    color: "from-cyan-400 to-blue-600",
    glow: "shadow-[0_0_60px_-10px_rgba(0,240,255,0.5)]",
    blurb: "Full 3-day access to the trip. Everything you need, nothing you don't.",
    perks: ["3-day festival access", "All 3 stages", "General camping zone", "Opening ceremony", "Water stations & chill domes"],
    stock: 2140,
  },
  {
    id: "acid",
    name: "ACID PASS",
    price: 179,
    color: "from-fuchsia-500 to-violet-600",
    glow: "shadow-[0_0_60px_-10px_rgba(255,46,196,0.55)]",
    blurb: "Skip every line. Elevated decks, premium bars and your own locker.",
    perks: ["Everything in SPIRAL", "Fast-lane entry", "VIP viewing decks", "Private locker + phone charging", "Premium cocktail bar access", "VIP camping zone"],
    stock: 640,
    popular: true,
  },
  {
    id: "egodeath",
    name: "EGO DEATH",
    price: 349,
    color: "from-amber-400 to-rose-600",
    glow: "shadow-[0_0_60px_-10px_rgba(255,179,0,0.5)]",
    blurb: "Total dissolution. Backstage, open bar, glamping and artist rituals.",
    perks: ["Everything in ACID", "Backstage + artist meet & greet", "Unlimited open bar", "Luxury glamping tent (2p)", "Closing ritual access", "Limited merch pack"],
    stock: 120,
  },
];

export const PROMO_CODES: Record<string, number> = {
  FANTASY20: 0.2,
  SPIRAL10: 0.1,
  EGO25: 0.25,
};

export interface Booking {
  ref: string;
  items: { tierId: string; qty: number }[];
  name: string;
  email: string;
  phone: string;
  total: number;
  discount: number;
  promo: string | null;
  createdAt: string;
}
