import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteNav } from "@/components/moulin/site-nav";
import {
  ANT,
  CHAIN_ID,
  LONG_APP,
  LONG_FACTORY,
  SITE,
  SUPPLY,
  VOID_COIN,
  X_URL,
  shortAddr,
} from "@/lib/moulin";

export const Route = createFileRoute("/")({ component: Home });

const RULES = [
  ["Supply", `${SUPPLY} tokens, 18 decimals. Long’s fixed supply. No team allocation.`],
  ["Pool", "Uniswap v4, no curve. The token stays in the pool. No graduation."],
  ["Pair", `ANT only · ${shortAddr(ANT)}`],
  ["Chain", `Robinhood Chain ${CHAIN_ID}. Gas is ETH.`],
  ["Address", "Long tokens end in …1e18. The Moulin address is written at launch."],
  ["Sample", `Void Coin ${shortAddr(VOID_COIN)} is not this project. It shows the factory shape.`],
  ["First seconds", "Long’s anti-snipe tax falls from 100% to 1.4% over 10 seconds. It cannot be turned off."],
  ["Factory", shortAddr(LONG_FACTORY)],
];

const NOTES = [
  "Name, site, and account are set: Moulin, appmoulin.xyz, @MoulinXYZ. No Anthropic or Robinhood mark.",
  "On the Long form, the quote is ANT and nothing else.",
  "Site and X go in the social fields. Being visible is not Long’s verification.",
  "The whole supply sits in the pool. What the creator holds is what they buy at the open.",
  "ANT never enters this app’s contract. A stock token can be frozen. That risk stays out of the mill.",
  "The first version only reads: balance, day’s low, streak, range. No stake button.",
  "A fee share exists only when there is volume. No router discount on an empty pool.",
];

const CARDS = [
  {
    index: "01",
    title: "Sheet",
    image: "/moulin-sheet.jpg",
    alt: "Cracked glacial ice with a gold seam",
    body: "Today’s score is the lowest MOULIN balance you held. A late buy does not raise it. A sell cracks the streak.",
  },
  {
    index: "02",
    title: "Window",
    image: "/moulin-window.jpg",
    alt: "A dark ice shaft with a gold band and three stones",
    body: "Each UTC day hides a 1024-wide band inside 0–8191. Attempts are 1 + floor(log10(score)), capped at 5. A 7-day streak adds one, still capped at 5.",
  },
  {
    index: "03",
    title: "Pair",
    image: "/moulin-pair.jpg",
    alt: "Cyan and gold currents locked in ice",
    body: "MOULIN sitting in range counts as three times spot. Out-of-range liquidity counts as zero. ANT never goes in.",
  },
];

function Home() {
  return (
    <div className="min-h-screen bg-ink text-foam">
      <SiteNav />
      <main className="mx-auto max-w-5xl px-5 pb-20">
        <section className="mt-6 grid overflow-hidden rounded-3xl border border-line bg-ice lg:grid-cols-2">
          <img
            src="/moulin-hero.jpg"
            alt="A vertical shaft through blue ice, with one gold band of light"
            className="h-72 w-full object-cover lg:order-2 lg:h-full"
          />
          <div className="flex flex-col justify-end p-6 sm:p-10 lg:order-1">
            <p className="flex items-center gap-2 text-sm text-mist">
              <span className="seal-dot inline-block h-2 w-2 rounded-full bg-shaft" aria-hidden />
              Window sealed · Robinhood Chain · MOULIN/ANT
            </p>
            <h1 className="mt-4 font-display text-6xl leading-none text-foam sm:text-7xl">Moulin</h1>
            <p className="mt-4 max-w-md font-display text-3xl leading-tight text-foam italic">
              The shaft in the ice.
            </p>
            <p className="mt-5 max-w-md text-lg text-mist">
              A sell cracks the sheet. You lock a number while the band stays dark. It opens
              when the day closes. Holding buys attempts, not a printed yield.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/mill"
                className="inline-flex min-h-11 items-center rounded-full bg-melt px-5 font-medium text-melt-ink"
              >
                Enter the mill
              </Link>
              <Link
                to="/"
                hash="rules"
                className="inline-flex min-h-11 items-center rounded-full border border-line px-5 text-foam"
              >
                Rules
              </Link>
            </div>
            <p className="mt-6 max-w-md text-sm text-mist">
              Not run by Anthropic, Robinhood, or Long. ANT in a wallet is not Anthropic stock.
            </p>
          </div>
        </section>

        <section className="mt-8 overflow-hidden rounded-3xl border border-line">
          <img
            src="/x-banner.jpg"
            alt="A glacier split by a shaft of gold light, cyan meltwater bursting into the night"
            className="h-56 w-full object-cover sm:h-80"
          />
        </section>

        <section className="mt-8 grid gap-4 md:grid-cols-3">
          {CARDS.map((card) => (
            <article key={card.index} className="overflow-hidden rounded-3xl border border-line bg-ice">
              <img src={card.image} alt={card.alt} className="h-52 w-full object-cover" />
              <div className="p-5">
                <p className="text-sm text-shaft tabular-nums">{card.index}</p>
                <h2 className="mt-2 font-display text-3xl text-foam">{card.title}</h2>
                <p className="mt-3 text-sm text-mist">{card.body}</p>
              </div>
            </article>
          ))}
        </section>

        <section id="rules" className="scroll-mt-8 border-t border-line py-14">
          <h2 className="font-display text-4xl text-foam">The Long table</h2>
          <p className="mt-3 max-w-2xl text-mist">
            The token opens on Long. This page does not create the pool, pull from a wallet,
            or ask for an approval.
          </p>
          <dl className="mt-8 border-t border-line">
            {RULES.map(([term, detail]) => (
              <div
                key={term}
                className="grid gap-1 border-b border-line py-4 sm:grid-cols-[11rem_1fr] sm:gap-6"
              >
                <dt className="text-mist">{term}</dt>
                <dd className="text-foam">{detail}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm">
            <a className="text-melt underline-offset-4 hover:underline" href={LONG_APP}>
              app.long.xyz
            </a>
            <a className="text-melt underline-offset-4 hover:underline" href={`${LONG_APP}/terms`}>
              Long terms
            </a>
            <a className="text-melt underline-offset-4 hover:underline" href={X_URL}>
              @MoulinXYZ
            </a>
            <a className="text-melt underline-offset-4 hover:underline" href={SITE}>
              appmoulin.xyz
            </a>
            <a
              className="text-melt underline-offset-4 hover:underline"
              href={`https://robin.etherscan.io/token/${ANT}`}
            >
              ANT contract
            </a>
            <a
              className="text-melt underline-offset-4 hover:underline"
              href={`https://robin.etherscan.io/token/${VOID_COIN}`}
            >
              Void Coin sample
            </a>
          </div>
        </section>

        <section className="grid gap-10 border-t border-line py-14 lg:grid-cols-[1fr_16rem]">
          <div>
            <h2 className="font-display text-4xl text-foam">Desk note</h2>
            <p className="mt-3 text-mist">Launch order. Not a list of promises.</p>
            <ol className="mt-8 space-y-5">
              {NOTES.map((note, index) => (
                <li key={note} className="grid grid-cols-[2.5rem_1fr] gap-3">
                  <span className="text-shaft tabular-nums">0{index + 1}</span>
                  <span className="text-foam">{note}</span>
                </li>
              ))}
            </ol>
          </div>
          <img
            src="/moulin-window.jpg"
            alt=""
            className="h-64 w-full rounded-3xl object-cover lg:h-full"
          />
        </section>

        <section className="border-t border-line py-14">
          <h2 className="font-display text-4xl text-foam">Close</h2>
          <div className="mt-6 grid gap-8 lg:grid-cols-2">
            <p className="text-mist">
              When an entry fee exists, the pot splits 85% to hits, 10% burned, 5% to an open
              treasury. No hit and the grain melts. A random player’s expected value is
              negative. The edge is more attempts, not more tickets printed.
            </p>
            <p className="text-mist">
              Grain in the practice mill cannot be withdrawn and is not written onto a MOULIN
              or ANT balance. A live read, after launch, looks at the pasted token. The
              balance does not move.
            </p>
          </div>
          <Link
            to="/mill"
            className="mt-8 inline-flex min-h-11 items-center rounded-full bg-melt px-5 font-medium text-melt-ink"
          >
            Open the practice mill
          </Link>
        </section>
      </main>
    </div>
  );
}
