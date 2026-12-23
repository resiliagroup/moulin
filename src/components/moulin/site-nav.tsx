import { Link } from "@tanstack/react-router";
import { X_URL } from "@/lib/moulin";

export function SiteNav() {
  return (
    <header className="border-b border-line">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-5 py-3">
        <Link to="/" className="flex min-h-11 items-center gap-3">
          <span className="relative block h-8 w-3 shrink-0" aria-hidden>
            <span className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-line" />
            <span className="absolute top-3 left-1/2 h-2 w-px -translate-x-1/2 bg-shaft" />
          </span>
          <span className="font-display text-xl leading-none text-foam">Moulin</span>
        </Link>
        <nav className="flex items-center gap-1 text-sm">
          <Link
            to="/mill"
            className="inline-flex min-h-11 items-center rounded-full px-3 text-mist hover:text-foam"
          >
            The Mill
          </Link>
          <Link
            to="/"
            hash="rules"
            className="inline-flex min-h-11 items-center rounded-full px-3 text-mist hover:text-foam"
          >
            Rules
          </Link>
          <a
            href={X_URL}
            className="inline-flex min-h-11 items-center rounded-full bg-melt px-4 font-medium text-melt-ink"
          >
            <span className="sm:hidden">X</span>
            <span className="hidden sm:inline">@MoulinXYZ</span>
          </a>
        </nav>
      </div>
    </header>
  );
}
