import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ChapterIndex, Finding, Report, Sheet } from "@/components/moulin/report";
import { TapeBoard } from "@/components/moulin/tape-board";
import { CloseClock } from "@/components/moulin/close-clock";
import { MOULIN, SPY, SPY_ISIN, explorerAddress, shortAddr } from "@/lib/moulin";
import { hydrateMill, useMill } from "@/lib/mill-store";
import { MoveCard } from "@/components/moulin/move-card";
import { useWallet } from "@/lib/wallet";

export const Route = createFileRoute("/")({
  component: Home,
  head: () => ({
    meta: [{ title: "Moulin · Pick a number before the day ends" }],
  }),
});

function Home() {
  const wallet = useWallet();
  const hydrated = useMill((state) => state.hydrated);
  const balance = useMill((state) => state.balance);
  const streak = useMill((state) => state.streak);
  const sold = useMill((state) => state.soldToday);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!hydrated) void hydrateMill();
  }, [hydrated]);

  return (
    <Report>
      <section className="mx-auto max-w-6xl px-5 pt-6">
        <div className="ice-plaque rounded-3xl border border-neon p-5 shadow-[0_0_40px_rgba(204,255,0,0.18)] sm:p-7">
          <p className="text-xs tracking-widest text-neon uppercase">Token</p>
          <p className="mt-2 font-display text-5xl leading-none text-foam">MOULIN</p>
          <p className="mt-4 break-all font-mono text-xl leading-snug text-foam sm:text-3xl">{MOULIN}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                void navigator.clipboard.writeText(MOULIN).then(() => {
                  setCopied(true);
                  window.setTimeout(() => setCopied(false), 1600);
                });
              }}
              className="inline-flex min-h-11 items-center rounded-full bg-neon px-5 font-medium text-neon-ink"
            >
              {copied ? "Copied" : "Copy"}
            </button>
            <a
              href={explorerAddress(MOULIN)}
              className="inline-flex min-h-11 items-center rounded-full border border-neon/60 px-5 text-neon"
            >
              View
            </a>
          </div>
        </div>
      </section>
      <section className="mx-auto grid max-w-6xl gap-4 px-5 pt-4 pb-6 lg:grid-cols-[300px_1fr]">
        <aside className="ice-plaque overflow-hidden rounded-3xl">
          <img src="/logo.jpg" alt="" className="h-40 w-full object-cover" />
          <div className="p-5">
            <p className="text-xs tracking-widest text-neon uppercase">Your board</p>
            <h1 className="mt-2 font-display text-4xl leading-none text-foam">Your bag</h1>
            <p className="mt-3 text-sm leading-relaxed text-mist">
              {wallet.address
                ? "This wallet can send. You confirm every time. Practice Moulin stays in this browser."
                : "Connect a wallet to see what it holds. Then you can send it, if you confirm."}
            </p>
            <button
              type="button"
              onClick={wallet.address && !wallet.onChain ? wallet.switchChain : wallet.address ? undefined : wallet.connect}
              className="mt-5 inline-flex min-h-11 items-center rounded-full bg-neon px-5 font-medium text-neon-ink"
            >
              {wallet.busy ? "Opening…" : wallet.address ? "Wallet connected" : "Connect wallet"}
            </button>
            {wallet.note ? <p className="mt-3 text-sm text-ask">{wallet.note}</p> : null}
            {wallet.address && !wallet.onChain ? (
              <p className="mt-3 text-sm text-shaft">This wallet is on another chain.</p>
            ) : null}
          </div>
        </aside>
        <div className="grid gap-3 sm:grid-cols-3">
          <Slot
            k="Chain ETH"
            v={wallet.address && wallet.onChain ? wallet.eth ?? "…" : "—"}
            hint="Gas money. Not Moulin."
          />
          <Slot
            k="SPY token"
            v={wallet.address && wallet.onChain ? wallet.spy ?? "…" : "—"}
            hint="The price unit. Not a share."
          />
          <Slot
            k="Practice Moulin"
            v={hydrated ? balance.toLocaleString("en-US") : "…"}
            hint="This browser. Not a chain balance."
          />
          <div className="ice-plaque rounded-3xl p-5 sm:col-span-3">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs tracking-widest text-neon uppercase">Days in a row</p>
                <p className="mt-2 font-display text-5xl text-foam">{sold ? "Broken" : hydrated ? streak : "…"}</p>
                <p className="mt-2 text-sm text-mist">{sold ? "A sell ended today." : "A sell ends it. A buy does not."}</p>
              </div>
              <Link to="/mill" className="inline-flex min-h-11 items-center rounded-full bg-neon px-5 font-medium text-neon-ink">
                Play the day
              </Link>
            </div>
            <CloseClock />
          </div>
        </div>
      </section>
      <div className="px-5">
        <MoveCard />
      </div>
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

function Slot({ k, v, hint }: { k: string; v: string; hint: string }) {
  return (
    <div className="ice-plaque rounded-3xl p-5">
      <p className="text-xs tracking-widest text-mist uppercase">{k}</p>
      <p className="mt-3 font-display text-4xl tabular-nums text-foam">{v}</p>
      <p className="mt-2 text-sm text-mist">{hint}</p>
    </div>
  );
}
