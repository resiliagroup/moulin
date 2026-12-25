import { createFileRoute, Link } from "@tanstack/react-router";
import { ChapterIndex, Finding, Report, Sheet } from "@/components/moulin/report";
import { TapeBoard } from "@/components/moulin/tape-board";
import { CloseClock } from "@/components/moulin/close-clock";
import { CHAIN_ID, SPY, SPY_ISIN, shortAddr } from "@/lib/moulin";

export const Route = createFileRoute("/")({
  component: Home,
  head: () => ({
    meta: [{ title: "Moulin · Pick a number before the day ends" }],
  }),
});

function Home() {
  return (
    <Report>
      <section className="relative min-h-[88svh]">
        <img src="/moulin-hero.jpg" alt="" className="cover-plate" />
        <div className="ink-veil" />
        <div className="relative z-10 mx-auto flex min-h-[88svh] max-w-6xl flex-col justify-end px-5 pt-16 pb-28">
          <p className="text-xs tracking-widest text-neon uppercase">Robinhood Chain {CHAIN_ID} · one number a day</p>
          <h1 className="mt-4 max-w-4xl font-display text-6xl leading-none text-foam sm:text-8xl">
            Pick a number before the day ends.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-foam">
            Hit the band and the streak holds. Sell, and today’s low stays. A buy does not lift it.
          </p>
          <CloseClock />
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/mill"
              className="inline-flex min-h-11 items-center rounded-full bg-neon px-5 font-medium text-neon-ink"
            >
              Play the day
            </Link>
            <Link
              to="/day-book"
              className="inline-flex min-h-11 items-center rounded-full border border-foam/30 px-5 text-foam"
            >
              Three moves
            </Link>
          </div>
        </div>
      </section>
      <Sheet
        exhibit="The brief"
        kicker="MOULIN / SPY"
        title="Buy. Sell. Come back tomorrow."
        lede="You trade MOULIN against SPY. The game is one number, once a day. No vault. No dice. No fee that buys the token back."
      >
        <TapeBoard depth="brief" />
        <p className="mt-6 text-sm text-paper-mute">
          SPY token {shortAddr(SPY)} · ISIN {SPY_ISIN}. Issued as a price-tracking instrument by
          Robinhood Assets (Jersey) Limited. No share, no vote, no dividend from this site.
        </p>
        <ol className="mt-10">
          <Finding
            n="01"
            title="The low is the day."
            body="Score starts at the lowest balance of the UTC day. A buy does not lift it. A sell prints the low and cracks the streak."
          />
          <Finding
            n="02"
            title="Attempts are a log, not a pile."
            body="One plus the order of magnitude, capped at five. A seven-day streak adds one, still inside the cap. A larger stack does not buy a sixth throw."
          />
          <Finding
            n="03"
            title="The quote is not the score."
            body="SPY denominates the chart. It never enters the mill. In-range MOULIN liquidity counts three times. Out of range counts zero. ANT counts as nothing."
          />
          <Finding
            n="04"
            title="The dollar is a product."
            body="Dollar price is (MOULIN/SPY) times (SPY in dollars). When the index gaps, the chart gaps. The sealed window does not manage that."
          />
        </ol>
        <div className="mt-10">
          <ChapterIndex />
        </div>
      </Sheet>
    </Report>
  );
}
