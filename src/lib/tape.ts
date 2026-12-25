import { createServerFn } from "@tanstack/react-start";
import { QQQ, SPY } from "@/lib/moulin";

export type Mark = { label: string; price: number };

export type PoolBar = { label: string; liquidity: number; volume: number };

export type QuoteTape = {
  symbol: string;
  name: string;
  price: number;
  change24: number;
  volume24: number;
  liquidity: number;
  buys: number;
  sells: number;
  marks: Mark[];
  pools: PoolBar[];
};

export type Tape = {
  asOf: string;
  spy: QuoteTape | null;
  qqq: QuoteTape | null;
  error: string | null;
};

type RawPair = {
  baseToken?: { address?: string; symbol?: string; name?: string };
  quoteToken?: { symbol?: string };
  priceUsd?: string;
  volume?: { h24?: number };
  liquidity?: { usd?: number };
  priceChange?: { h1?: number; h6?: number; h24?: number };
  txns?: { h24?: { buys?: number; sells?: number } };
};

const EMPTY: Tape = { asOf: "", spy: null, qqq: null, error: null };
let cache: { at: number; tape: Tape } | null = null;

function num(value: unknown): number {
  const n = typeof value === "number" ? value : typeof value === "string" ? Number(value) : NaN;
  return Number.isFinite(n) ? n : 0;
}

function money(n: number): number {
  return Math.round(n * 100) / 100;
}

function fold(address: string, pairs: RawPair[]): QuoteTape | null {
  const want = address.toLowerCase();
  const rows = pairs.filter((pair) => pair.baseToken?.address?.toLowerCase() === want);
  if (!rows.length) return null;
  const ranked = [...rows].sort((a, b) => num(b.liquidity?.usd) - num(a.liquidity?.usd));
  const lead = ranked.find((pair) => num(pair.priceUsd) > 0) ?? ranked[0];
  const price = num(lead.priceUsd);
  if (price <= 0) return null;
  const change = lead.priceChange ?? {};
  const back = (pct: number | undefined, label: string): Mark | null => {
    if (typeof pct !== "number" || !Number.isFinite(pct)) return null;
    const denom = 1 + pct / 100;
    if (denom <= 0) return null;
    return { label, price: money(price / denom) };
  };
  const marks = [back(change.h24, "24h"), back(change.h6, "6h"), back(change.h1, "1h")].filter(
    (mark): mark is Mark => !!mark,
  );
  marks.push({ label: "Now", price: money(price) });
  const seen = new Map<string, number>();
  const pools = ranked.slice(0, 5).map((pair) => {
    const base = pair.baseToken?.symbol || "SPY";
    const quote = pair.quoteToken?.symbol || "USD";
    const key = `${base}/${quote}`;
    const n = (seen.get(key) ?? 0) + 1;
    seen.set(key, n);
    return {
      label: n === 1 ? key : `${key} ${n}`,
      liquidity: money(num(pair.liquidity?.usd)),
      volume: money(num(pair.volume?.h24)),
    };
  });
  return {
    symbol: lead.baseToken?.symbol || "SPY",
    name: lead.baseToken?.name || "Stock token",
    price: money(price),
    change24: typeof change.h24 === "number" ? change.h24 : 0,
    volume24: money(rows.reduce((sum, pair) => sum + num(pair.volume?.h24), 0)),
    liquidity: money(rows.reduce((sum, pair) => sum + num(pair.liquidity?.usd), 0)),
    buys: rows.reduce((sum, pair) => sum + num(pair.txns?.h24?.buys), 0),
    sells: rows.reduce((sum, pair) => sum + num(pair.txns?.h24?.sells), 0),
    marks,
    pools,
  };
}

async function pull(address: string): Promise<RawPair[]> {
  const response = await fetch(`https://api.dexscreener.com/latest/dex/tokens/${address}`, {
    headers: { accept: "application/json" },
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error("tape");
  const json = (await response.json()) as { pairs?: RawPair[] | null };
  return Array.isArray(json.pairs) ? json.pairs : [];
}

export const readTape = createServerFn({ method: "POST" })
  .validator(() => ({}))
  .handler(async (): Promise<Tape> => {
    const now = Date.now();
    if (cache && now - cache.at < 45_000) return cache.tape;
    try {
      const [spyPairs, qqqPairs] = await Promise.all([pull(SPY), pull(QQQ)]);
      const tape: Tape = {
        asOf: new Date(now).toISOString(),
        spy: fold(SPY, spyPairs),
        qqq: fold(QQQ, qqqPairs),
        error: null,
      };
      if (!tape.spy) tape.error = "The SPY tape came back empty.";
      cache = { at: now, tape };
      return tape;
    } catch {
      return { ...EMPTY, asOf: new Date(now).toISOString(), error: "The tape did not answer." };
    }
  });
