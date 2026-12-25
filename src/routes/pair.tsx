import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Report, Sheet } from "@/components/moulin/report";
import { ANT, attemptsFor, scoreOf, shortAddr } from "@/lib/moulin";

export const Route = createFileRoute("/pair")({
  component: PairPage,
  head: () => ({ meta: [{ title: "Pair · Moulin" }] }),
});

function PairPage() {
  const [low, setLow] = useState(800);
  const [lp, setLp] = useState(400);
  const [inRange, setInRange] = useState(true);
  const score = scoreOf({ dayLow: low, lp, lpInRange: inRange });
  const attempts = attemptsFor(score, 6);
  const dead = scoreOf({ dayLow: low, lp, lpInRange: false });

  return (
    <Report plate={{ src: "/moulin-pair.jpg", alt: "" }}>
      <Sheet
        exhibit="Exhibit 04"
        kicker="The pair inside the score"
        title="Three times, or zero."
        lede="This pair is not the quote. SPY denominates the chart and stays out of the contract. Here, pair means MOULIN liquidity that is still in range."
      >
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="paper-inset p-5">
            <p className="text-xs tracking-widest text-paper-mute uppercase">Weight</p>
            <p className="mt-4 font-display text-5xl tabular-nums text-paper-ink">{score}</p>
            <p className="mt-2 text-sm text-paper-mute">
              {low} low + {inRange ? `${lp} × 3` : "0, because the range was left"} = {score}. Attempts {attempts}.
            </p>
            <p className="mt-4 text-sm text-ask">
              Same liquidity, out of range, scores {dead}. The tokens do not get partial credit.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              <Toggle on={inRange} onClick={() => setInRange((value) => !value)}>
                {inRange ? "In range" : "Out of range"}
              </Toggle>
              <Toggle on={false} onClick={() => setLp((value) => Math.min(2000, value + 100))}>
                Add 100 LP
              </Toggle>
              <Toggle on={false} onClick={() => setLow((value) => Math.max(0, value - 100))}>
                Print a lower low
              </Toggle>
            </div>
          </div>
          <div className="paper-inset flex flex-col justify-between p-5">
            <div>
              <p className="text-xs tracking-widest text-paper-mute uppercase">What never counts</p>
              <ul className="mt-4 space-y-3 text-sm leading-relaxed text-paper-ink">
                <li>ANT, {shortAddr(ANT)}. It is not a quote and it is not a score.</li>
                <li>SPY. A freeze on a stock token stays in the pool, not in the mill.</li>
                <li>Out-of-range liquidity. The multiplier is not a consolation prize.</li>
                <li>A vault that buys the quote with fees. There is no such book.</li>
              </ul>
            </div>
            <Link to="/quote" className="mt-6 text-sm underline decoration-shaft underline-offset-4">
              The quote is a different page
            </Link>
          </div>
        </div>
        <div className="mt-4 grid gap-px overflow-hidden rounded-2xl bg-paper-ink/10 sm:grid-cols-3">
          <Cell k="Spot on the sheet" v="× 1" />
          <Cell k="In-range liquidity" v="× 3" />
          <Cell k="Left the range" v="× 0" />
        </div>
      </Sheet>
    </Report>
  );
}

function Toggle({ children, on, onClick }: { children: string; on: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex min-h-11 items-center rounded-full px-4 text-sm ${on ? "bg-melt text-melt-ink" : "bg-paper-ink text-paper"}`}
    >
      {children}
    </button>
  );
}

function Cell({ k, v }: { k: string; v: string }) {
  return (
    <div className="bg-paper px-5 py-6">
      <p className="text-xs text-paper-mute">{k}</p>
      <p className="mt-2 font-display text-4xl text-paper-ink">{v}</p>
    </div>
  );
}
