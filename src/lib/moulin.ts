export const CHAIN_ID = 4663;
export const CHAIN_ID_HEX = "0x1237";
export const ANT = "0xbbB6c29bCc3a1028A2B54310DF73F4F7A3bcB373";
export const VOID_COIN = "0x376eaf5c7b7f32ad649a3f4881b902c0812a1e18";
export const LONG_FACTORY = "0x1eef016f22a943abc7dd11422edee9d235942104";
export const SPY = "0x117cc2133c37B721F49dE2A7a74833232B3B4C0C";
export const MOULIN = "0x74ff006bee95b3d81d9c1f7846b2cf8b77f51e18";
export const QQQ = "0xd5f3879160bc7c32ebb4dc785f8a4f505888de68";
export const SPY_ISIN = "US78462F1030";
export const SITE = "https://appmoulin.xyz";

export const X_URL = "https://x.com/MoulinXYZ";
export const LONG_APP = "https://app.long.xyz";
export const DAY = "0xd0Ce368272FAF44475A251a99d53D34CcaA35BA0";
export const EXPLORER = "https://robin.etherscan.io";
export const SUPPLY = "1.000.000.000";
export const MOD = 8192;
export const WINDOW = 1024;

export type Cast = { value: number };

export type Settle = {
  day: string;
  lo: number;
  hi: number;
  casts: Cast[];
  hits: number;
  pot: number;
  paid: number;
  burned: number;
  treasury: number;
  streak: number;
};

export type Book = {
  balance: number;
  dayLow: number;
  lp: number;
  lpInRange: boolean;
  day: string;
  streak: number;
  soldToday: boolean;
  casts: Cast[];
  tane: number;
  burned: number;
  treasury: number;
  last: Settle | null;
  token: string;
  wallet: string;
};

export function todayKey(now = new Date()): string {
  return now.toISOString().slice(0, 10);
}

export function addDay(day: string): string {
  const [y, m, d] = day.split("-").map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1, d || 1));
  dt.setUTCDate(dt.getUTCDate() + 1);
  return dt.toISOString().slice(0, 10);
}

export function hashDay(day: string): number {
  let h = 2166136261;
  for (let i = 0; i < day.length; i++) {
    h ^= day.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function windowFor(day: string): { lo: number; hi: number } {
  const lo = hashDay(day) % (MOD - WINDOW);
  return { lo, hi: lo + WINDOW };
}

export function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function scoreOf(book: Pick<Book, "dayLow" | "lp" | "lpInRange">): number {
  const lp = book.lpInRange ? book.lp * 3 : 0;
  return book.dayLow + lp;
}

export function attemptsFor(score: number, streak: number): number {
  if (score <= 0) return 0;
  const base = Math.min(5, 1 + Math.floor(Math.log10(score)));
  const bonus = streak >= 7 ? 1 : 0;
  return Math.min(5, base + bonus);
}

export function amountOf(n: number): number {
  if (!Number.isFinite(n) || n <= 0) return 0;
  return Math.min(1_000_000_000, Math.floor(n));
}

function sanitizeCasts(value: unknown): Cast[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter(
      (item): item is Cast =>
        !!item &&
        typeof item === "object" &&
        typeof (item as Cast).value === "number" &&
        Number.isInteger((item as Cast).value) &&
        (item as Cast).value >= 0 &&
        (item as Cast).value < MOD,
    )
    .slice(0, 8);
}

export function initialBook(now = new Date()): Book {
  return {
    balance: 800,
    dayLow: 800,
    lp: 0,
    lpInRange: false,
    day: todayKey(now),
    streak: 6,
    soldToday: false,
    casts: [],
    tane: 0,
    burned: 0,
    treasury: 0,
    last: null,
    token: "",
    wallet: "",
  };
}

export function settleOnce(book: Book): Book {
  const band = windowFor(book.day);
  const hits = book.casts.filter((cast) => cast.value >= band.lo && cast.value < band.hi).length;
  const pot = book.casts.length;
  const paid = hits ? round2(pot * 0.85) : 0;
  const burned = hits ? round2(pot * 0.1) : pot;
  const treasury = hits ? round2(pot * 0.05) : 0;
  const exposed = book.balance > 0 || book.lp > 0;
  const held = !book.soldToday && exposed;
  const streak = held ? book.streak + 1 : 0;
  return {
    ...book,
    tane: round2(book.tane + paid),
    burned: round2(book.burned + burned),
    treasury: round2(book.treasury + treasury),
    last: {
      day: book.day,
      lo: band.lo,
      hi: band.hi,
      casts: book.casts,
      hits,
      pot,
      paid,
      burned,
      treasury,
      streak,
    },
    day: addDay(book.day),
    streak,
    soldToday: false,
    dayLow: book.balance,
    casts: [],
  };
}

export function catchUp(book: Book, now = new Date()): Book {
  const today = todayKey(now);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(book.day) || book.day > today) {
    return { ...book, day: today, casts: [], soldToday: false, dayLow: book.balance };
  }
  let next = book;
  let guard = 0;
  while (next.day < today && guard < 60) {
    next = settleOnce(next);
    guard += 1;
  }
  return next;
}

export function coerceBook(value: unknown): Book {
  const base = initialBook();
  if (!value || typeof value !== "object") return base;
  const raw = value as Partial<Book>;
  const balance = amountOf(Number(raw.balance)) || (raw.balance === 0 ? 0 : base.balance);
  return catchUp({
    ...base,
    balance,
    dayLow: Math.min(balance, amountOf(Number(raw.dayLow)) || 0),
    lp: raw.lp === 0 ? 0 : amountOf(Number(raw.lp)),
    lpInRange: Boolean(raw.lpInRange),
    day: typeof raw.day === "string" ? raw.day : base.day,
    streak: Number.isFinite(raw.streak) ? Math.max(0, Math.floor(raw.streak as number)) : base.streak,
    soldToday: Boolean(raw.soldToday),
    casts: sanitizeCasts(raw.casts),
    tane: Number.isFinite(raw.tane) ? round2(raw.tane as number) : 0,
    burned: Number.isFinite(raw.burned) ? round2(raw.burned as number) : 0,
    treasury: Number.isFinite(raw.treasury) ? round2(raw.treasury as number) : 0,
    last: raw.last && typeof raw.last === "object" ? (raw.last as Settle) : null,
    token: typeof raw.token === "string" ? raw.token : "",
    wallet: typeof raw.wallet === "string" ? raw.wallet : "",
  });
}

export function formatTane(n: number): string {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(n);
}

export function shortAddr(addr: string): string {
  if (addr.length < 12) return addr;
  return `${addr.slice(0, 6)}…${addr.slice(-4)}`;
}

export function explorerAddress(addr: string): string {
  return `${EXPLORER}/address/${addr}#code`;
}
