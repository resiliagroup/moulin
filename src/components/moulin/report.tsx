import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { SiteNav } from "@/components/moulin/site-nav";
import { DAY, MOULIN, X_URL, explorerAddress, shortAddr } from "@/lib/moulin";

export function Report({
  children,
  plate,
}: {
  children: ReactNode;
  plate?: { src: string; alt: string };
}) {
  return (
    <div className="ink-grid min-h-screen">
      <SiteNav />
      {plate ? (
        <div className="relative h-56 sm:h-72">
          <img src={plate.src} alt={plate.alt} className="cover-plate" />
          <div className="ink-veil" />
        </div>
      ) : null}
      <div className={plate ? "relative z-10 -mt-24" : ""}>{children}</div>
      <footer className="mx-auto max-w-6xl px-5 py-12 text-sm leading-relaxed text-mist">
        <p>
          Not affiliated with Robinhood, Long, Invesco, SPDR, S&P Dow Jones Indices, or Anthropic.
          The SPY token tracks a price. It is not the ETF share, and it never enters the mill. This
          site takes no deposit and pays no yield. A send or an allow opens your wallet. Nothing
          moves unless you confirm there. The token is{" "}
          <a href={explorerAddress(MOULIN)} className="text-foam">
            {shortAddr(MOULIN)}
          </a>
          . The day band is{" "}
          <a href={explorerAddress(DAY)} className="text-foam">
            {shortAddr(DAY)}
          </a>
          .{" "}
          <a href={X_URL} target="_blank" rel="noreferrer" className="text-foam">
            MoulinXYZ
          </a>
          .
        </p>
      </footer>
    </div>
  );
}

export function Sheet({
  exhibit,
  kicker,
  title,
  lede,
  children,
}: {
  exhibit: string;
  kicker: string;
  title: string;
  lede: string;
  children: ReactNode;
}) {
  return (
    <article className="paper-sheet mx-auto max-w-6xl rounded-t-3xl px-5 py-6 sm:px-10 sm:py-8">
      <p className="text-xs tracking-widest text-paper-mute uppercase">{exhibit}</p>
      <p className="mt-4 text-sm text-melt-ink">{kicker}</p>
      <h1 className="mt-2 max-w-3xl font-display text-4xl leading-none text-paper-ink sm:text-6xl">{title}</h1>
      <p className="mt-6 max-w-2xl text-lg leading-relaxed text-paper-ink">{lede}</p>
      <div className="mt-10">{children}</div>
    </article>
  );
}

export function Finding({ n, title, body }: { n: string; title: string; body: string }) {
  return (
    <li className="border-t border-paper-ink/15 py-5">
      <p className="font-display text-3xl text-shaft-ink">{n}</p>
      <h2 className="mt-2 font-display text-2xl text-paper-ink">{title}</h2>
      <p className="mt-2 max-w-xl text-sm leading-relaxed text-paper-mute">{body}</p>
    </li>
  );
}

export const CHAPTERS = [
  {
    to: "/sheet",
    n: "01",
    title: "Sheet",
    image: "/still-stone.jpg",
    line: "The day’s low is the score. A sell cracks the streak.",
  },
  {
    to: "/window",
    n: "02",
    title: "Window",
    image: "/still-band.jpg",
    line: "One band, 1,024 wide, inside 8,192. Attempts grow with the log.",
  },
  {
    to: "/quote",
    n: "03",
    title: "Quote",
    image: "/still-cover.jpg",
    line: "The unit is SPY. The dollar chart is two prices, not one.",
  },
  {
    to: "/pair",
    n: "04",
    title: "Pair",
    image: "/still-pair.jpg",
    line: "In-range liquidity counts three times. Out of range counts zero.",
  },
] as const;

export function ChapterIndex() {
  return (
    <ol className="grid gap-4 sm:grid-cols-2">
      {CHAPTERS.map((chapter) => (
        <li key={chapter.to}>
          <Link to={chapter.to} className="paper-inset block overflow-hidden">
            <img
              src={chapter.image}
              alt=""
              className="h-40 w-full object-cover outline outline-1 -outline-offset-1 outline-paper-ink/10"
            />
            <span className="flex flex-col gap-3 p-5">
              <span className="font-display text-3xl text-shaft-ink">{chapter.n}</span>
              <span>
                <span className="block font-display text-2xl text-paper-ink">{chapter.title}</span>
                <span className="mt-1 block text-sm text-paper-mute">{chapter.line}</span>
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
}
