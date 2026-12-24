import { useState } from "react";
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

const RIBBON = [
  "Sheet",
  "Day’s low",
  "A sell cracks the streak",
  "Window 1024",
  "0–8191",
  "Pair ×3",
  "Out of range is zero",
  "ANT stays out",
  "Attempts, not a yield",
];

const LADDER = [
  { score: "1–9", attempts: "1", note: "A toe on the sheet." },
  { score: "10–99", attempts: "2", note: "The log steps up." },
  { score: "100–999", attempts: "3", note: "A real hold." },
  { score: "1,000–9,999", attempts: "4", note: "The shaft deepens." },
  { score: "10,000+", attempts: "5", note: "The cap. Buying more does not print a sixth." },
];

const ROOMS = [
  {
    id: "sheet",
    index: "01",
    title: "Sheet",
    kicker: "The day’s low",
    image: "/moulin-sheet.jpg",
    alt: "Cracked glacial ice with a gold seam of meltwater",
    align: "start" as const,
    body: "Today’s score is the lowest MOULIN balance you held. A late buy does not raise it. A sell cracks the streak back to zero.",
  },
  {
    id: "window",
    index: "02",
    title: "Window",
    kicker: "1024 inside 0–8191",
    image: "/moulin-window.jpg",
    alt: "Three stones locked in a dark ice shaft under a gold band",
    align: "end" as const,
    body: "Each UTC day hides a 1024-wide band. You lock a number while the band stays dark. It is drawn when the day closes — not when you ask.",
  },
  {
    id: "pair",
    index: "03",
    title: "Pair",
    kicker: "In range counts triple",
    image: "/moulin-pair.jpg",
    alt: "Cyan and gold currents locked together in ice",
    align: "start" as const,
    body: "MOULIN sitting in range counts as three times spot. Out-of-range liquidity counts as zero. ANT never goes into the mill.",
  },
];

const DAY = [
  ["01", "Hold", "The sheet writes the lowest balance of the UTC day. Later buys do not lift it."],
  ["02", "Lock", "Drop a stone into 0–8191. Attempts are min(5, 1 + floor(log10(score)))."],
  ["03", "Close", "The day ends. A 1024-wide window opens. Hits pay grain in the practice book only."],
  ["04", "Crack", "A sell zeros the streak. Seven clean days add one attempt, still capped at five."],
];

const GALLERY = [
  { src: "/moulin-hero.jpg", title: "The shaft", caption: "One gold band in the ice.", pos: "object-center" },
  { src: "/moulin-sheet.jpg", title: "The crack", caption: "A sell is a fracture.", pos: "object-top" },
  { src: "/x-banner.jpg", title: "The night", caption: "Meltwater under the glacier.", pos: "object-center" },
  { src: "/moulin-window.jpg", title: "The stones", caption: "Locked before the band opens.", pos: "object-top" },
  { src: "/og.jpg", title: "The open", caption: "The window, after the close.", pos: "object-center" },
  { src: "/moulin-pair.jpg", title: "The pair", caption: "MOULIN in. ANT out.", pos: "object-bottom" },
];

const QUIZ = [
  {
    q: "What is today’s score?",
    options: [
      "The biggest buy of the day",
      "The lowest MOULIN balance you held",
      "The wallet balance at midnight",
    ],
    answer: 1,
  },
  {
    q: "A sell before the day closes…",
    options: ["Raises the day’s low", "Cracks the streak", "Opens the window early"],
    answer: 1,
  },
  {
    q: "Liquidity that sits out of range…",
    options: ["Counts triple", "Counts the same as spot", "Counts as zero"],
    answer: 2,
  },
  {
    q: "How many attempts can a day give?",
    options: [
      "One per wallet, forever",
      "As many as you can buy",
      "At most five, from the log of the score",
    ],
    answer: 2,
  },
];

function Home() {
  return (
    <div className="min-h-screen bg-ink text-foam">
      <SiteNav />
      <main>
        <section className="relative min-h-[92vh] overflow-hidden">
          <img
            src="/moulin-hero.jpg"
            alt="A vertical shaft of gold light cut through blue glacier ice"
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/50 to-ink/20" />
          <div className="relative mx-auto flex min-h-[92vh] max-w-6xl flex-col justify-end px-5 pb-14 pt-28">
            <p className="flex items-center gap-2 text-sm text-mist">
              <span className="seal-dot inline-block h-2 w-2 rounded-full bg-shaft" aria-hidden />
              Window sealed · Robinhood Chain {CHAIN_ID} · MOULIN/ANT
            </p>
            <h1 className="mt-4 font-display text-6xl leading-none text-foam sm:text-8xl">Moulin</h1>
            <p className="mt-3 max-w-xl font-display text-3xl leading-tight text-foam italic sm:text-5xl">
              The shaft in the ice.
            </p>
            <p className="mt-5 max-w-lg text-lg text-foam">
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
              <a
                href="#sheet"
                className="inline-flex min-h-11 items-center rounded-full border border-foam/30 bg-ink/40 px-5 text-foam"
              >
                Read the rooms
              </a>
            </div>
            <p className="mt-6 max-w-lg text-sm text-mist">
              Not run by Anthropic, Robinhood, or Long. ANT in a wallet is not Anthropic stock.
            </p>
          </div>
        </section>

        <div className="overflow-hidden border-y border-line bg-ice">
          <div className="ribbon-track flex w-max">
            {[0, 1].map((copy) => (
              <p key={copy} className="flex gap-8 px-4 py-3 text-sm text-mist">
                {RIBBON.map((item) => (
                  <span key={`${copy}-${item}`} className="flex items-center gap-8">
                    {item}
                    <span className="text-shaft" aria-hidden>
                      ·
                    </span>
                  </span>
                ))}
              </p>
            ))}
          </div>
        </div>

        <section id="ladder" className="scroll-mt-24 mx-auto max-w-6xl px-5 py-16">
          <p className="text-sm text-shaft">Attempts</p>
          <h2 className="mt-2 font-display text-4xl text-foam sm:text-5xl">The ladder</h2>
          <p className="mt-3 max-w-2xl text-mist">
            Attempts = min(5, 1 + floor(log10(score))). A seven-day streak adds one, and the
            cap still holds. A bigger buy after the low is written does not climb the ladder.
          </p>
          <ol className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {LADDER.map((step) => (
              <li key={step.score} className="ice-plaque rounded-3xl p-5">
                <p className="text-xs text-mist">Score</p>
                <p className="mt-1 text-sm text-foam tabular-nums">{step.score}</p>
                <p className="mt-4 font-display text-5xl text-shaft tabular-nums">{step.attempts}</p>
                <p className="mt-1 text-xs text-mist">attempts</p>
                <p className="mt-3 text-sm text-foam">{step.note}</p>
              </li>
            ))}
          </ol>
        </section>

        {ROOMS.map((room) => (
          <section
            key={room.id}
            id={room.id}
            className="relative min-h-[88vh] scroll-mt-24 overflow-hidden"
          >
            <img src={room.image} alt={room.alt} className="absolute inset-0 h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/35 to-ink/25" />
            <div
              className={
                "relative mx-auto flex min-h-[88vh] max-w-6xl items-end px-5 py-14 " +
                (room.align === "end" ? "justify-end" : "justify-start")
              }
            >
              <article className="ice-plaque max-w-md rounded-3xl p-6 sm:p-8">
                <p className="text-sm text-shaft tabular-nums">{room.index}</p>
                <h2 className="mt-2 font-display text-5xl text-foam">{room.title}</h2>
                <p className="mt-2 text-sm text-mist">{room.kicker}</p>
                <p className="mt-4 text-foam">{room.body}</p>
              </article>
            </div>
          </section>
        ))}

        <section className="relative overflow-hidden">
          <img
            src="/x-banner.jpg"
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-ink/75" />
          <div className="relative mx-auto grid max-w-6xl gap-8 px-5 py-16 sm:grid-cols-2 lg:grid-cols-4">
            {DAY.map(([index, title, body]) => (
              <article key={index}>
                <p className="text-sm text-shaft tabular-nums">{index}</p>
                <h2 className="mt-2 font-display text-3xl text-foam">{title}</h2>
                <p className="mt-3 text-sm text-foam">{body}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="rooms" className="scroll-mt-24 mx-auto max-w-6xl px-5 py-16">
          <p className="text-sm text-shaft">Rooms</p>
          <h2 className="mt-2 font-display text-4xl text-foam sm:text-5xl">Six frames of the same ice</h2>
          <p className="mt-3 max-w-2xl text-mist">
            The mill is a practice book. These rooms are the rules, not a promise of price,
            partnership, or yield.
          </p>
          <ul className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-3">
            {GALLERY.map((frame) => (
              <li key={frame.title} className="relative aspect-[3/4] overflow-hidden rounded-3xl">
                <img
                  src={frame.src}
                  alt=""
                  className={`h-full w-full object-cover ${frame.pos}`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink via-transparent to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4">
                  <p className="font-display text-2xl text-foam">{frame.title}</p>
                  <p className="text-sm text-mist">{frame.caption}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <Quiz />

        <section id="rules" className="scroll-mt-24 border-t border-line">
          <div className="mx-auto max-w-6xl px-5 py-16">
            <h2 className="font-display text-4xl text-foam sm:text-5xl">The Long table</h2>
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
          </div>
        </section>

        <section className="border-t border-line">
          <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 lg:grid-cols-[1fr_18rem]">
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
              alt="Stones waiting in the shaft"
              className="h-72 w-full rounded-3xl object-cover lg:h-full"
            />
          </div>
        </section>

        <section className="border-t border-line">
          <div className="mx-auto max-w-6xl px-5 py-16">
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
          </div>
        </section>
      </main>
    </div>
  );
}

function Quiz() {
  const [picks, setPicks] = useState<Array<number | null>>(() => QUIZ.map(() => null));
  const answered = picks.every((pick) => pick !== null);
  const correct = picks.filter((pick, index) => pick === QUIZ[index].answer).length;

  return (
    <section id="read" className="scroll-mt-24 border-t border-line bg-ice">
      <div className="mx-auto max-w-6xl px-5 py-16">
        <p className="text-sm text-shaft">Read the ice</p>
        <h2 className="mt-2 font-display text-4xl text-foam sm:text-5xl">Four questions. Then the shaft.</h2>
        <p className="mt-3 max-w-2xl text-mist">
          This is the rule, not a prize. Miss one and the rooms above still hold the answer.
        </p>
        <ol className="mt-8 grid gap-4 lg:grid-cols-2">
          {QUIZ.map((item, index) => (
            <li key={item.q} className="rounded-3xl border border-line bg-ink p-5">
              <p className="text-sm text-mist tabular-nums">0{index + 1}</p>
              <p className="mt-2 font-display text-2xl text-foam">{item.q}</p>
              <div className="mt-4 grid gap-2">
                {item.options.map((option, optionIndex) => {
                  const picked = picks[index] === optionIndex;
                  const show = picks[index] !== null;
                  const right = optionIndex === item.answer;
                  const tone = !show
                    ? "border-line text-foam"
                    : right
                      ? "border-melt bg-melt text-melt-ink"
                      : picked
                        ? "border-shaft text-shaft"
                        : "border-line text-mist";
                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() =>
                        setPicks((current) =>
                          current.map((value, pickIndex) =>
                            pickIndex === index ? optionIndex : value,
                          ),
                        )
                      }
                      className={`min-h-11 rounded-2xl border px-4 text-left text-sm ${tone}`}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
            </li>
          ))}
        </ol>
        {answered ? (
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <p className="text-foam">
              {correct} / {QUIZ.length} read clean.
              {correct === QUIZ.length
                ? " The sheet is open. Drop a stone."
                : " The band is still dark. Read the rooms again."}
            </p>
            <Link
              to="/mill"
              className="inline-flex min-h-11 items-center rounded-full bg-melt px-5 font-medium text-melt-ink"
            >
              Enter the mill
            </Link>
          </div>
        ) : null}
      </div>
    </section>
  );
}
