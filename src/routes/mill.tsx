import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Shaft } from "@/components/moulin/shaft";
import { SiteNav } from "@/components/moulin/site-nav";
import { readTokenBalance } from "@/lib/chain-balance";
import { hydrateMill, useMill } from "@/lib/mill-store";
import {
  ANT,
  MOD,
  attemptsFor,
  formatTane,
  scoreOf,
  shortAddr,
} from "@/lib/moulin";

export const Route = createFileRoute("/mill")({
  component: MillPage,
  head: () => ({
    meta: [{ title: "The Mill · Moulin" }],
  }),
});

function MillPage() {
  const hydrated = useMill((state) => state.hydrated);

  useEffect(() => {
    let live = true;
    void hydrateMill().then(() => {
      if (!live) return;
    });
    return () => {
      live = false;
    };
  }, []);

  return (
    <div className="min-h-screen bg-ink text-foam">
      <SiteNav />
      {hydrated ? <MillLive /> : <MillWaiting />}
    </div>
  );
}

function MillWaiting() {
  return (
    <main className="mx-auto max-w-5xl px-5 py-16">
      <p className="text-mist">Opening the book.</p>
      <div className="mt-8 h-96 w-16 rounded-full border border-line" />
    </main>
  );
}

function MillLive() {
  const mill = useMill();
  const score = scoreOf(mill);
  const attempts = attemptsFor(score, mill.streak);
  const left = Math.max(0, attempts - mill.casts.length);
  const [draft, setDraft] = useState(4096);
  const [qty, setQty] = useState("100");
  const [falling, setFalling] = useState<number | null>(null);
  const [readout, setReadout] = useState<string | null>(null);
  const [reading, setReading] = useState(false);
  const [token, setToken] = useState(mill.token);
  const [wallet, setWallet] = useState(mill.wallet);
  const n = Number(qty);

  function drop() {
    if (falling !== null || left <= 0) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      mill.cast(draft);
      return;
    }
    setFalling(draft);
  }

  useEffect(() => {
    if (falling === null) return;
    const id = window.setTimeout(() => {
      useMill.getState().cast(falling);
      setFalling(null);
    }, 700);
    return () => window.clearTimeout(id);
  }, [falling]);

  return (
    <main className="mx-auto max-w-5xl px-5 py-10">
      <header className="max-w-2xl">
        <h1 className="font-display text-5xl text-foam">The Mill</h1>
        <p className="mt-2 text-sm text-mist">
          UTC {mill.day}. Band sealed — the stone locks now, the window opens at the close.
        </p>
      </header>
      <img
        src="/moulin-hero.jpg"
        alt="Looking down the moulin, a gold band in cyan ice"
        className="mt-6 h-44 w-full rounded-3xl object-cover sm:h-60"
      />
      <div className="mt-8 grid items-start gap-10 lg:grid-cols-[auto_1fr]">
      <section className="flex justify-center lg:block">
        <div>
          <Shaft
            marks={mill.casts.map((cast) => ({ value: cast.value, tone: "open" as const }))}
            falling={falling}
            band={null}
            draft={draft}
            onPick={falling === null ? setDraft : undefined}
            label="Choose a depth. The band opens when the day closes."
          />
        </div>
      </section>

      <section className="space-y-8">
        <p className="text-sm text-mist">
          Practice wallet. Grain cannot be withdrawn. A chain read does not move a balance.
          Pair is {shortAddr(ANT)} only.
        </p>

        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-4">
          <Stat label="Day’s low" value={String(mill.dayLow)} />
          <Stat label="Score" value={String(score)} />
          <Stat label="Streak" value={mill.soldToday ? "cracked" : String(mill.streak)} />
          <Stat label="Attempts" value={`${left} / ${attempts}`} />
        </dl>

        <div className="space-y-3">
          <label className="block text-sm text-mist" htmlFor="depth">
            Depth
          </label>
          <input
            id="depth"
            type="range"
            min={0}
            max={MOD - 1}
            value={draft}
            onChange={(event) => setDraft(Number(event.target.value))}
            className="w-full accent-melt"
          />
          <div className="flex flex-wrap items-center gap-3">
            <input
              inputMode="numeric"
              aria-label="Depth number"
              value={draft}
              onChange={(event) => {
                const next = Number(event.target.value);
                if (Number.isInteger(next)) setDraft(Math.min(MOD - 1, Math.max(0, next)));
              }}
              className="h-11 w-28 rounded-xl border border-line bg-ice px-3 text-foam tabular-nums"
            />
            <button
              type="button"
              onClick={drop}
              disabled={left <= 0 || falling !== null}
              className="inline-flex min-h-11 items-center rounded-full bg-melt px-5 font-medium text-melt-ink disabled:opacity-40"
            >
              Drop the stone
            </button>
            <button
              type="button"
              onClick={() => mill.closeDay()}
              disabled={falling !== null}
              className="inline-flex min-h-11 items-center rounded-full border border-line px-5 text-foam disabled:opacity-40"
            >
              Close the day
            </button>
          </div>
          <p className="text-sm text-mist">
            Score {score} → {attempts} attempts
            {mill.streak >= 7 ? " · streak bonus included" : " · +1 when the streak hits 7"}.
            In-range liquidity counts triple. Out of range counts zero. A sell cracks the streak.
          </p>
        </div>

        <div className="space-y-3 border-t border-line pt-6">
          <h2 className="font-display text-2xl">Practice book</h2>
          <div className="flex flex-wrap gap-2 text-sm text-mist">
            <span>Wallet {mill.balance}</span>
            <span>LP {mill.lp}</span>
            <span>Grain {formatTane(mill.tane)}</span>
            <span>Burned {formatTane(mill.burned)}</span>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <input
              inputMode="numeric"
              aria-label="Amount"
              value={qty}
              onChange={(event) => setQty(event.target.value)}
              className="h-11 w-28 rounded-xl border border-line bg-ice px-3 text-foam tabular-nums"
            />
            <Act onClick={() => mill.buy(n)}>Buy</Act>
            <Act onClick={() => mill.sell(n)}>Sell</Act>
            <Act onClick={() => mill.toLp(n)}>Move into LP</Act>
            <Act onClick={() => mill.fromLp(n)}>Pull from LP</Act>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={mill.lpInRange}
            onClick={() => mill.setInRange(!mill.lpInRange)}
            className={
              "inline-flex min-h-11 items-center rounded-full px-4 " +
              (mill.lpInRange ? "bg-melt text-melt-ink" : "border border-line text-foam")
            }
          >
            {mill.lpInRange ? "In range" : "Out of range"}
          </button>
          <p className="text-sm text-mist">
            A buy does not raise today’s low. Moving into LP lowers it; in range, that
            amount counts triple. Parking out of range eats the score.
          </p>
          <button
            type="button"
            onClick={() => mill.resetPractice()}
            className="text-sm text-mist underline-offset-4 hover:text-foam hover:underline"
          >
            Reset practice to 800 MOULIN
          </button>
        </div>

        {mill.last ? <LastSettle /> : null}

        <div className="space-y-3 border-t border-line pt-6">
          <h2 className="font-display text-2xl">Chain read</h2>
          <p className="text-sm text-mist">
            After launch, paste the Long address. An address ending in …1e18 is the factory
            mark. No approval, no transfer.
          </p>
          <label className="block text-sm text-mist" htmlFor="token">
            MOULIN address
          </label>
          <input
            id="token"
            value={token}
            onChange={(event) => setToken(event.target.value.trim())}
            placeholder="0x…1e18"
            spellCheck={false}
            className="h-11 w-full rounded-xl border border-line bg-ice px-3 text-sm text-foam"
          />
          <label className="block text-sm text-mist" htmlFor="wallet">
            Wallet
          </label>
          <input
            id="wallet"
            value={wallet}
            onChange={(event) => setWallet(event.target.value.trim())}
            placeholder="0x…"
            spellCheck={false}
            className="h-11 w-full rounded-xl border border-line bg-ice px-3 text-sm text-foam"
          />
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              disabled={reading}
              onClick={() => {
                setReading(true);
                setReadout(null);
                mill.setWatch(token, wallet);
                void readTokenBalance({ data: { token, wallet } })
                  .then((read) => {
                    setReadout(`${read.formatted} MOULIN`);
                    setReading(false);
                  })
                  .catch((error: unknown) => {
                    setReadout(error instanceof Error ? error.message : "Could not read.");
                    setReading(false);
                  });
              }}
              className="inline-flex min-h-11 items-center rounded-full bg-melt px-5 font-medium text-melt-ink disabled:opacity-40"
            >
              {reading ? "Reading" : "Read balance"}
            </button>
          </div>
          {readout ? <p className="text-sm text-foam">{readout}</p> : null}
          {readout && /^\d/.test(readout) ? (
            <button
              type="button"
              onClick={() => {
                const whole = Number(readout.split(".")[0]);
                if (Number.isFinite(whole)) mill.applyChainBalance(whole);
              }}
              className="text-sm text-mist underline-offset-4 hover:text-foam hover:underline"
            >
              Set the practice balance to this whole number. The low does not rise.
            </button>
          ) : null}
        </div>
      </section>
      </div>
    </main>
  );
}

function LastSettle() {
  const last = useMill((state) => state.last);
  if (!last) return null;
  const band = { lo: last.lo, hi: last.hi };
  return (
    <div className="border-t border-line pt-6">
      <h2 className="font-display text-2xl">Closed day</h2>
      <p className="mt-2 text-sm text-mist">
        {last.day} · band {band.lo}–{band.hi - 1} · {last.hits}/{last.pot} hits ·{" "}
        {formatTane(last.paid)} grain · burned {formatTane(last.burned)}
      </p>
      <div className="mt-4">
        <Shaft
          marks={last.casts.map((cast) => ({
            value: cast.value,
            tone: cast.value >= band.lo && cast.value < band.hi ? "hit" : "miss",
          }))}
          band={band}
          draft={band.lo}
          label={`Closed window from ${band.lo} to ${band.hi - 1}.`}
        />
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-ice px-4 py-3">
      <dt className="text-xs text-mist">{label}</dt>
      <dd className="mt-1 text-lg text-foam tabular-nums">{value}</dd>
    </div>
  );
}

function Act({ children, onClick }: { children: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex min-h-11 items-center rounded-full border border-line px-4 text-sm text-foam"
    >
      {children}
    </button>
  );
}
