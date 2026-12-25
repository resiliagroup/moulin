import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Report, Sheet } from "@/components/moulin/report";
import { DAY, MOD, WINDOW, explorerAddress, shortAddr, todayKey, windowFor } from "@/lib/moulin";

export const Route = createFileRoute("/day-book")({
  component: DayBookPage,
  head: () => ({ meta: [{ title: "Day Book · Moulin" }] }),
});

const HOOKS = [
  { bit: 13, name: "beforeInitialize", note: "Once, when the pool is created." },
  { bit: 12, name: "afterInitialize", note: "Once, after the pool exists." },
  { bit: 11, name: "beforeAddLiquidity", note: "Can refuse a deposit." },
  { bit: 10, name: "afterAddLiquidity", note: "Sees the position that was just opened." },
  { bit: 9, name: "beforeRemoveLiquidity", note: "Can refuse a withdrawal." },
  { bit: 8, name: "afterRemoveLiquidity", note: "Sees the position that just left." },
  { bit: 7, name: "beforeSwap", note: "Runs first. Can revert, or return a fee." },
  { bit: 6, name: "afterSwap", note: "Sees the result. Can take a delta." },
  { bit: 5, name: "beforeDonate", note: "Before a donation into the pool." },
  { bit: 4, name: "afterDonate", note: "After a donation into the pool." },
];

function DayBookPage() {
  const day = todayKey();
  const band = windowFor(day);
  const [print, setPrint] = useState(741);
  const pushed = Math.floor(print) % (MOD - WINDOW);

  return (
    <Report plate={{ src: "/still-how.jpg", alt: "" }}>
      <Sheet
        exhibit="How"
        kicker="Three moves"
        title="Buy. Sell. Lock."
        lede="Buy does not raise today’s low. Sell prints it, and the streak breaks. Lock one number inside the band before the clock hits zero. That is the whole game."
      >
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="paper-inset p-5">
            <p className="font-display text-3xl text-paper-ink">Buy</p>
            <p className="mt-2 text-sm text-paper-mute">Your stack grows. The day’s low does not.</p>
          </div>
          <div className="paper-inset p-5">
            <p className="font-display text-3xl text-paper-ink">Sell</p>
            <p className="mt-2 text-sm text-paper-mute">The low prints. The streak is gone for today.</p>
          </div>
          <div className="paper-inset p-5">
            <p className="font-display text-3xl text-paper-ink">Lock</p>
            <p className="mt-2 text-sm text-paper-mute">One number. Inside the band, the streak holds.</p>
          </div>
        </div>
        <p className="mt-10 text-xs tracking-widest text-paper-mute uppercase">Why it is not a dice roll</p>
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <div className="paper-inset p-5">
            <p className="text-xs tracking-widest text-paper-mute uppercase">What the opcode returns</p>
            <p className="mt-4 font-display text-6xl text-paper-ink">1</p>
            <p className="mt-2 text-sm leading-relaxed text-paper-mute">
              <code>block.prevrandao</code> and the old <code>block.difficulty</code> both return 1.
              On Ethereum they return the beacon chain’s RANDAO mix. Here they do not.
            </p>
          </div>
          <div className="paper-inset p-5">
            <p className="text-xs tracking-widest text-paper-mute uppercase">Today’s band, from the date</p>
            <p className="mt-4 font-display text-4xl tabular-nums text-paper-ink">
              {band.lo.toLocaleString("en-US")}
              <span className="text-paper-mute"> – </span>
              {band.hi.toLocaleString("en-US")}
            </p>
            <p className="mt-2 text-sm text-paper-mute">
              UTC {day}. Hash of the date, modulo {MOD - WINDOW}, width {WINDOW.toLocaleString("en-US")}.
              Moving a price does not move it. The same numbers are in{" "}
              <a href={explorerAddress(DAY)} className="text-paper-ink underline underline-offset-4">
                {shortAddr(DAY)}
              </a>
              .
            </p>
          </div>
        </div>

        <div className="paper-inset mt-4 p-5">
          <p className="text-xs tracking-widest text-paper-mute uppercase">Try to push tomorrow</p>
          <label className="mt-4 block text-sm text-paper-ink">
            A SPY print, in dollars
            <input
              type="number"
              min={1}
              value={print}
              onChange={(event) => setPrint(Number(event.target.value) || 0)}
              className="mt-2 block h-11 w-full rounded-xl border border-paper-ink/15 bg-paper px-3 tabular-nums"
            />
          </label>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <p className="text-sm text-paper-mute">
              If the band followed this print, it would open at{" "}
              <span className="tabular-nums text-paper-ink">{pushed.toLocaleString("en-US")}</span>. A large trade
              at the close could choose it. We do not do that.
            </p>
            <p className="text-sm text-paper-mute">
              If the band followed prevrandao, it would open at{" "}
              <span className="tabular-nums text-paper-ink">1</span>, every day, because the opcode is 1. A die that
              cannot change is not a game.
            </p>
          </div>
        </div>

        <ol className="mt-8">
          <Row
            n="01"
            title="The other fields are not a die either."
            body="blockhash on Arbitrum is a cryptographically insecure pseudo-random value, and the docs say not to use it as randomness. block.number is an estimate of the ancestor chain’s block when the sequencer received the transaction, not the chain’s own height. The real height is ArbSys.arbBlockNumber(). block.timestamp is the sequencer’s clock: it does not go backwards, and it is bounded, so it can name a UTC day. It cannot hide a number."
          />
          <Row
            n="02"
            title="A hook is a permission mask, not a pool."
            body="Uniswap v4 keeps every pool inside one PoolManager. On this chain that contract is 0x8366…0951. The hook is a separate address. Its lowest 14 bits are flags. The manager calls a function only when that bit is set. Four extra flags let the hook change balances: before and after a swap, and after liquidity is added or removed."
          />
          <Row
            n="03"
            title="The fee on the pool is not the fee you pay."
            body="beforeSwap may return a fee override when the pool was opened with the dynamic-fee flag and the returned value carries bit 0x400000. afterSwap may also take tokens through a delta. A September 2026 read of this chain found hooks on about three quarters of v4 swaps, and one hook advertising a 0% pool fee while taking about two cents on the dollar. The swap record did not show that cut. 1.17% of swaps were reverted by the hook that runs first."
          />
          <Row
            n="04"
            title="The useful hooks read a reference. They do not mint a game."
            body="Uniswap’s StablePairHook raises the fee when two assets that should match have drifted, and it resets that reading once a block. A stock hook on this chain reads a Chainlink round and charges more when a pool leaves it, especially while the equity market is shut. Both are fee curves. Neither is a place to hide a mill."
          />
        </ol>

        <div className="mt-8 grid gap-px overflow-hidden rounded-2xl bg-paper-ink/10 sm:grid-cols-2">
          {HOOKS.map((hook) => (
            <div key={hook.name} className="bg-paper px-5 py-4">
              <p className="text-xs text-paper-mute">bit {hook.bit}</p>
              <p className="mt-1 font-display text-xl text-paper-ink">{hook.name}</p>
              <p className="mt-1 text-sm text-paper-mute">{hook.note}</p>
            </div>
          ))}
        </div>
        <p className="mt-3 text-xs leading-relaxed text-paper-mute">
          Bits 3 to 0 are the delta flags: beforeSwap, afterSwap, afterAddLiquidity, afterRemoveLiquidity. A Moulin
          pool, if one is ever opened, will not set them. The mill does not take a cut the quote cannot show, and it
          does not buy SPY.
        </p>

        <div className="mt-10">
          <p className="text-xs tracking-widest text-paper-mute uppercase">The day, without a signature</p>
          <ol className="mt-4 grid gap-4 sm:grid-cols-4">
            <Step n="1" title="Name the day" body="The UTC date is the input. It is known before the day opens." />
            <Step n="2" title="Recompute" body="Hash, then modulo. The band is 1,024 wide inside 8,192." />
            <Step n="3" title="Lock, later" body="A stone is a number you commit. This page does not ask a wallet." />
            <Step n="4" title="Keep the sheet" body="A sell prints the low. A buy does not lift it. The streak is not for sale." />
          </ol>
        </div>

        <p className="mt-8 text-sm">
          <Link to="/window" className="underline decoration-shaft underline-offset-4">
            The window, as a ruler
          </Link>
        </p>
        <p className="mt-6 text-xs leading-relaxed text-paper-mute">
          Sources: Arbitrum Docs, Solidity support, opcode table for PREVRANDAO, DIFFICULTY and BLOCKHASH. Arbitrum
          Docs, block numbers and time, for NUMBER, TIMESTAMP and ArbSys. Uniswap v4 Hooks, the 14-bit mask and the
          dynamic-fee override. Bitquery, Uniswap v4 hooks on Robinhood Chain, 4–8 September 2026, corrected 26
          October 2026. Not an audit. Not a promise that a later contract will match this page.
        </p>
      </Sheet>
    </Report>
  );
}

function Row({ n, title, body }: { n: string; title: string; body: string }) {
  return (
    <li className="border-t border-paper-ink/15 py-5">
      <p className="font-display text-3xl text-shaft-ink">{n}</p>
      <h2 className="mt-2 font-display text-2xl text-paper-ink">{title}</h2>
      <p className="mt-2 max-w-3xl text-sm leading-relaxed text-paper-mute">{body}</p>
    </li>
  );
}

function Step({ n, title, body }: { n: string; title: string; body: string }) {
  return (
    <li className="paper-inset p-5">
      <p className="font-display text-3xl text-neon-ink">{n}</p>
      <h2 className="mt-2 font-display text-xl text-paper-ink">{title}</h2>
      <p className="mt-2 text-sm leading-relaxed text-paper-mute">{body}</p>
    </li>
  );
}
