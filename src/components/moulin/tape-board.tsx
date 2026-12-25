import { useEffect, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { readTape, type QuoteTape, type Tape } from "@/lib/tape";

function usd(n: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: n >= 100 ? 2 : 4,
  }).format(n);
}

function compact(n: number): string {
  return new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(n);
}

function signed(n: number): string {
  const body = `${n > 0 ? "+" : ""}${n.toFixed(2)}%`;
  return body;
}

export function TapeBoard({ depth }: { depth: "brief" | "full" }) {
  const [tape, setTape] = useState<Tape | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const [drawn, setDrawn] = useState(false);

  useEffect(() => {
    let live = true;
    setDrawn(true);
    void readTape({ data: {} })
      .then((next) => {
        if (!live) return;
        setTape(next);
        if (next.error && !next.spy) setFailed(next.error);
      })
      .catch(() => {
        if (live) setFailed("The tape did not answer.");
      });
    return () => {
      live = false;
    };
  }, []);

  if (!tape && !failed) {
    return <p className="text-sm text-paper-mute">Reading the SPY tape.</p>;
  }
  if (failed || !tape?.spy) {
    return <p className="text-sm text-ask">{failed || "The SPY tape came back empty."}</p>;
  }

  const spy = tape.spy;
  const up = spy.change24 >= 0;

  return (
    <div>
      <div className="grid gap-4 lg:grid-cols-5">
        <div className="paper-inset p-5 lg:col-span-2">
          <p className="text-xs tracking-widest text-paper-mute uppercase">SPY token · live</p>
          <p className={`mt-3 font-display text-5xl tabular-nums ${up ? "text-bid" : "text-ask"}`}>
            {usd(spy.price)}
          </p>
          <p className={`mt-2 text-sm tabular-nums ${up ? "text-bid" : "text-ask"}`}>{signed(spy.change24)} · 24h</p>
          <dl className="mt-6 grid grid-cols-2 gap-4 text-sm">
            <div>
              <dt className="text-paper-mute">24h volume</dt>
              <dd className="mt-1 font-medium tabular-nums text-paper-ink">{compact(spy.volume24)}</dd>
            </div>
            <div>
              <dt className="text-paper-mute">Liquidity</dt>
              <dd className="mt-1 font-medium tabular-nums text-paper-ink">{compact(spy.liquidity)}</dd>
            </div>
            <div>
              <dt className="text-paper-mute">Buys</dt>
              <dd className="mt-1 tabular-nums text-bid">{spy.buys.toLocaleString("en-US")}</dd>
            </div>
            <div>
              <dt className="text-paper-mute">Sells</dt>
              <dd className="mt-1 tabular-nums text-ask">{spy.sells.toLocaleString("en-US")}</dd>
            </div>
          </dl>
          <div className="mt-5">
            <Flow buys={spy.buys} sells={spy.sells} />
          </div>
        </div>
        <div className="paper-inset p-5 lg:col-span-3">
          <p className="text-xs tracking-widest text-paper-mute uppercase">Change-window marks</p>
          <p className="mt-1 text-sm text-paper-mute">Rebuilt from the 24h, 6h, and 1h moves. Not candles.</p>
          <div className="mt-4 h-52 overflow-hidden">
            {drawn ? <MarkChart marks={spy.marks} /> : null}
          </div>
        </div>
      </div>
      {depth === "full" && tape.qqq ? <Compare spy={spy} qqq={tape.qqq} drawn={drawn} /> : null}
      <p className="mt-4 text-xs leading-relaxed text-paper-mute">
        Third-party tape, Robinhood Chain, summed across SPY-base pools
        {tape.asOf ? ` · ${tape.asOf.slice(0, 16).replace("T", " ")} UTC` : ""}. Not an oracle. Not a promise.
      </p>
    </div>
  );
}

function Flow({ buys, sells }: { buys: number; sells: number }) {
  const total = Math.max(1, buys + sells);
  const buyWidth = `${(buys / total) * 100}%`;
  return (
    <div>
      <div className="flex h-3 overflow-hidden rounded-full bg-ask">
        <div className="h-full bg-bid" style={{ width: buyWidth }} />
      </div>
      <p className="mt-2 text-xs text-paper-mute">
        Buy flow against sell flow. The bar is the day’s two-sided tape, not a promise.
      </p>
    </div>
  );
}

export function TapeStrip() {
  const [tape, setTape] = useState<Tape | null>(null);

  useEffect(() => {
    let live = true;
    void readTape({ data: {} })
      .then((next) => {
        if (live) setTape(next);
      })
      .catch(() => {
        if (live) setTape(null);
      });
    return () => {
      live = false;
    };
  }, []);

  if (!tape?.spy) return null;
  const spy = tape.spy;
  const up = spy.change24 >= 0;
  return (
    <p className="mt-4 flex flex-wrap items-baseline gap-x-4 gap-y-1 text-sm">
      <span className="text-mist">SPY tape</span>
      <span className={`font-display text-3xl tabular-nums ${up ? "text-neon" : "text-ask"}`}>{usd(spy.price)}</span>
      <span className={up ? "text-neon" : "text-ask"}>{signed(spy.change24)}</span>
      <span className="text-mist">Vol {compact(spy.volume24)}</span>
    </p>
  );
}

function MarkChart({ marks }: { marks: QuoteTape["marks"] }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={marks} margin={{ top: 12, right: 16, left: 0, bottom: 0 }}>
        <XAxis dataKey="label" tick={{ fill: "var(--color-paper-mute)", fontSize: 12 }} axisLine={false} tickLine={false} />
        <YAxis
          domain={["dataMin - 0.5", "dataMax + 0.5"]}
          tickFormatter={(value: number) => Math.round(value).toString()}
          tick={{ fill: "var(--color-paper-mute)", fontSize: 12 }}
          axisLine={false}
          tickLine={false}
          width={40}
        />
        <Tooltip
          formatter={(value) => usd(Number(value))}
          contentStyle={{
            background: "var(--color-paper)",
            border: "1px solid color-mix(in srgb, var(--color-paper-ink) 15%, transparent)",
            borderRadius: 12,
            color: "var(--color-paper-ink)",
          }}
        />
        <Area
          type="monotone"
          dataKey="price"
          stroke="var(--color-neon)"
          fill="color-mix(in srgb, var(--color-neon) 22%, transparent)"
          strokeWidth={2}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

function Compare({ spy, qqq, drawn }: { spy: QuoteTape; qqq: QuoteTape; drawn: boolean }) {
  const volume = [
    { name: "SPY", value: spy.volume24 },
    { name: "QQQ", value: qqq.volume24 },
  ];
  const book = [
    { name: "SPY", value: spy.liquidity },
    { name: "QQQ", value: qqq.liquidity },
  ];
  return (
    <div className="mt-4 grid gap-4 lg:grid-cols-2">
      <BarPanel title="24h volume, base pools" rows={volume} drawn={drawn} />
      <BarPanel title="Liquidity, base pools" rows={book} drawn={drawn} />
      <div className="paper-inset p-5 lg:col-span-2">
        <p className="text-xs tracking-widest text-paper-mute uppercase">Where the SPY book sits</p>
        <div className="mt-4 h-56">
          {drawn ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={spy.pools} layout="vertical" margin={{ top: 0, right: 8, left: 8, bottom: 0 }}>
                <XAxis type="number" hide />
                <YAxis
                  type="category"
                  dataKey="label"
                  width={88}
                  tick={{ fill: "var(--color-paper-ink)", fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(value) => usd(Number(value))}
                  contentStyle={{
                    background: "var(--color-paper)",
                    border: "1px solid color-mix(in srgb, var(--color-paper-ink) 15%, transparent)",
                    borderRadius: 12,
                  }}
                />
                <Bar dataKey="liquidity" fill="var(--color-shaft)" radius={4} />
              </BarChart>
            </ResponsiveContainer>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function BarPanel({
  title,
  rows,
  drawn,
}: {
  title: string;
  rows: { name: string; value: number }[];
  drawn: boolean;
}) {
  return (
    <div className="paper-inset p-5">
      <p className="text-xs tracking-widest text-paper-mute uppercase">{title}</p>
      <div className="mt-4 h-40">
        {drawn ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={rows}>
              <XAxis dataKey="name" tick={{ fill: "var(--color-paper-ink)", fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis hide />
              <Tooltip
                formatter={(value) => usd(Number(value))}
                contentStyle={{
                  background: "var(--color-paper)",
                  border: "1px solid color-mix(in srgb, var(--color-paper-ink) 15%, transparent)",
                  borderRadius: 12,
                }}
              />
              <Bar dataKey="value" fill="var(--color-melt)" radius={6} />
            </BarChart>
          </ResponsiveContainer>
        ) : null}
      </div>
    </div>
  );
}
