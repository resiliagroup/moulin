import { Link, useRouterState } from "@tanstack/react-router";

const LINKS = [
  { to: "/", label: "Brief" },
  { to: "/sheet", label: "Sheet" },
  { to: "/window", label: "Window" },
  { to: "/quote", label: "Quote" },
  { to: "/pair", label: "Pair" },
  { to: "/day-book", label: "Day Book" },
] as const;

export function SiteNav() {
  const path = useRouterState({ select: (state) => state.location.pathname });
  const onMill = path === "/mill";

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-ink/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-3">
        <Link to="/" className="flex min-h-11 items-center gap-3">
          <span className="relative block h-8 w-3 shrink-0" aria-hidden>
            <span className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-line" />
            <span className="absolute top-3 left-1/2 h-2 w-px -translate-x-1/2 bg-neon" />
          </span>
          <span className="font-display text-xl leading-none text-foam">Moulin</span>
        </Link>
        <nav className="hidden items-center gap-5 text-sm text-mist md:flex">
          {LINKS.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={path === item.to ? "text-neon" : "hover:text-foam"}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        {onMill ? (
          <Link to="/" className="inline-flex min-h-11 items-center rounded-full border border-line px-4 text-foam">
            The brief
          </Link>
        ) : (
          <Link
            to="/mill"
            className="inline-flex min-h-11 items-center rounded-full bg-neon px-4 font-medium text-neon-ink"
          >
            The mill
          </Link>
        )}
      </div>
      <nav className="flex gap-4 overflow-x-auto px-5 pb-3 text-sm text-mist md:hidden">
        {LINKS.map((item) => (
          <Link key={item.to} to={item.to} className={`shrink-0 ${path === item.to ? "text-neon" : "hover:text-foam"}`}>
            {item.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
