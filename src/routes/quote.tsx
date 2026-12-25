import { createFileRoute } from "@tanstack/react-router";
import { Report, Sheet } from "@/components/moulin/report";
import { TapeBoard } from "@/components/moulin/tape-board";
import { QQQ, SPY, SPY_ISIN, shortAddr } from "@/lib/moulin";

export const Route = createFileRoute("/quote")({
  component: QuotePage,
  head: () => ({ meta: [{ title: "Quote · Moulin" }] }),
});

function QuotePage() {
  return (
    <Report plate={{ src: "/moulin-pair.jpg", alt: "" }}>
      <Sheet
        exhibit="Exhibit 03"
        kicker="The quote"
        title="Priced against the day."
        lede="On Long the chart is denominated in the stock token you pick. MOULIN/SPY means a rise is Moulin against the S&P token, not against a chip and not against a dollar."
      >
        <TapeBoard depth="full" />
        <div className="mt-8 grid gap-4 lg:grid-cols-2">
          <Formula />
          <div className="paper-inset p-5">
            <p className="text-xs tracking-widest text-paper-mute uppercase">The instrument</p>
            <dl className="mt-4 space-y-3 text-sm">
              <Row k="Token" v={SPY} />
              <Row k="Symbol" v="SPY" />
              <Row k="ISIN referenced" v={SPY_ISIN} />
              <Row k="What it is not" v="The ETF share. A vote. A dividend. A Moulin treasury." />
              <Row k="QQQ, refused" v={shortAddr(QQQ)} />
            </dl>
            <a
              href={`https://robin.etherscan.io/token/${SPY}`}
              className="mt-5 inline-flex min-h-11 items-center text-sm text-paper-ink underline decoration-shaft underline-offset-4"
            >
              Read the token on the explorer
            </a>
          </div>
        </div>
        <ol className="mt-8 grid gap-4 lg:grid-cols-3">
          <Reason
            title="Not NVDA"
            body="That seat already has a vault. A Moulin chart in NVDA would be a second bet on one chip, and the mill would be decoration."
          />
          <Reason
            title="Not QQQ"
            body="The tech index is a subset of the day, and a large part of its own book trades against SPY. Quoting QQQ would price us in a price."
          />
          <Reason
            title="Not a vault"
            body="SPY sits in the launch pool because a pair needs a unit. Fees do not buy more of it. The token never enters the mill contract. A freeze stays outside."
          />
        </ol>
      </Sheet>
    </Report>
  );
}

function Formula() {
  return (
    <div className="paper-inset p-5">
      <p className="text-xs tracking-widest text-paper-mute uppercase">How a dollar appears</p>
      <p className="mt-4 font-display text-3xl leading-tight text-paper-ink">
        (MOULIN / SPY) × (SPY / USD)
      </p>
      <p className="mt-4 text-sm leading-relaxed text-paper-mute">
        The window can change the first term only by what the market does with the token. The second
        term gaps when the cash session gaps. Two clocks. The mill keeps the UTC one.
      </p>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex flex-col gap-1 border-t border-paper-ink/10 pt-3 sm:flex-row sm:justify-between">
      <dt className="text-paper-mute">{k}</dt>
      <dd className="break-all text-paper-ink sm:max-w-[16rem] sm:text-right">{v}</dd>
    </div>
  );
}

function Reason({ title, body }: { title: string; body: string }) {
  return (
    <li className="paper-inset p-5">
      <h2 className="font-display text-2xl text-paper-ink">{title}</h2>
      <p className="mt-2 text-sm leading-relaxed text-paper-mute">{body}</p>
    </li>
  );
}
