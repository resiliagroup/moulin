import { Link, useRouterState } from "@tanstack/react-router";
import { X_URL } from "@/lib/moulin";
import { useWallet, walletLabel } from "@/lib/wallet";

const LINKS = [
  { to: "/", label: "Bag" },
  { to: "/sheet", label: "Low" },
  { to: "/window", label: "Band" },
  { to: "/quote", label: "Price" },
  { to: "/pair", label: "Weight" },
  { to: "/day-book", label: "How" },
] as const;

export function SiteNav() {
  const path = useRouterState({ select: (state) => state.location.pathname });
  const onMill = path === "/mill";
  const wallet = useWallet();

  return (
    <header className="sticky top-0 z-30 px-3 pt-3">
      <div className="mx-auto flex max-w-6xl items-center gap-2 rounded-full border border-neon/40 bg-ink/90 px-2 py-2 backdrop-blur-md">
        <Link to="/" className="inline-flex min-h-11 items-center gap-2 rounded-full px-3">
          <span className="h-2.5 w-2.5 rounded-full bg-neon" aria-hidden />
          <span className="font-display text-lg leading-none text-foam">Moulin</span>
        </Link>
        <nav className="hidden items-center gap-1 md:flex">
          {LINKS.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={`inline-flex min-h-10 items-center rounded-full px-3 text-sm ${
                path === item.to ? "bg-neon text-neon-ink" : "text-mist hover:text-foam"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <a
            href={X_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-11 items-center rounded-full border border-line px-4 text-sm text-foam"
          >
            X
          </a>
          <button
            type="button"
            onClick={wallet.address && !wallet.onChain ? wallet.switchChain : wallet.connect}
            className="inline-flex min-h-11 items-center rounded-full border border-neon/50 px-4 text-sm text-neon"
          >
            {wallet.busy ? "Opening…" : wallet.address && !wallet.onChain ? "Switch chain" : walletLabel(wallet.address)}
          </button>
          {onMill ? (
            <Link to="/" className="inline-flex min-h-11 items-center rounded-full border border-line px-4 text-sm text-foam">
              Bag
            </Link>
          ) : (
            <Link
              to="/mill"
              className="inline-flex min-h-11 items-center rounded-full bg-neon px-4 text-sm font-medium text-neon-ink"
            >
              Play
            </Link>
          )}
        </div>
      </div>
      <nav className="mx-auto flex max-w-6xl gap-2 overflow-x-auto px-1 pt-2 md:hidden">
        {LINKS.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className={`shrink-0 rounded-full px-3 py-2 text-sm ${
              path === item.to ? "bg-neon text-neon-ink" : "text-mist"
            }`}
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
