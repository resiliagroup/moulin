import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Report, Sheet } from "@/components/moulin/report";
import { MOD, WINDOW, todayKey, windowFor } from "@/lib/moulin";

export const Route = createFileRoute("/window")({
  component: WindowPage,
  head: () => ({ meta: [{ title: "Window · Moulin" }] }),
});

function WindowPage() {
  const day = todayKey();
  const band = windowFor(day);
  const [stone, setStone] = useState(4096);
  const [cast, setCast] = useState<number | null>(null);
  const span = ((WINDOW / MOD) * 100).toFixed(4);
  const start = ((band.lo / MOD) * 100).toFixed(4);
  const mark = ((stone / MOD) * 100).toFixed(4);
  const inside = cast !== null && cast >= band.lo && cast < band.hi;

  return (
    <Report plate={{ src: "/moulin-window.jpg", alt: "" }}>
      <Sheet
        exhibit="Exhibit 02"
        kicker={`UTC ${day}`}
        title="One band. Then it is shut."
        lede="Each day cuts a window 1,024 numbers wide inside 0 to 8,191. You lock a stone before the close. The band is not a price target, and it is not a dice roll from the sequencer."
      >
        <div className="paper-inset p-5 sm:p-8">
          <div className="flex items-end justify-between gap-4">
            <p className="font-display text-4xl tabular-nums text-paper-ink">
              {band.lo.toLocaleString("en-US")}
              <span className="text-paper-mute"> – </span>
              {band.hi.toLocaleString("en-US")}
            </p>
            <p className="text-sm text-paper-mute">width {WINDOW.toLocaleString("en-US")}</p>
          </div>
          <div className="relative mt-6 h-16 rounded-full bg-ink">
            <div
              className="absolute inset-y-2 rounded-full bg-melt"
              style={{ left: `${start}%`, width: `${span}%` }}
            />
            <div
              className="absolute top-1/2 h-7 w-px -translate-y-1/2 bg-shaft"
              style={{ left: `${mark}%` }}
            />
          </div>
          <div className="mt-2 flex justify-between text-xs text-paper-mute">
            <span>0</span>
            <span>{MOD.toLocaleString("en-US")}</span>
          </div>
          <label className="mt-6 block text-sm text-paper-ink">
            Stone {stone.toLocaleString("en-US")}
            <input
              type="range"
              min={0}
              max={MOD - 1}
              value={stone}
              onChange={(event) => setStone(Number(event.target.value))}
              className="mt-3 block h-11 w-full accent-melt"
            />
          </label>
          <button
            type="button"
            onClick={() => setCast(stone)}
            className="mt-4 inline-flex min-h-11 items-center rounded-full bg-paper-ink px-5 text-sm text-paper"
          >
            Lock this stone
          </button>
          {cast !== null ? (
            <p className={`mt-4 text-sm ${inside ? "text-bid" : "text-ask"}`}>
              {inside
                ? `${cast.toLocaleString("en-US")} sits in the band.`
                : `${cast.toLocaleString("en-US")} is outside. The stone stays locked.`}
            </p>
          ) : (
            <p className="mt-4 text-sm text-paper-mute">Nothing is locked yet.</p>
          )}
        </div>
        <ol className="mt-8 grid gap-4 sm:grid-cols-3">
          <Note n="01" title="Committed by the date" body="The practice band is a hash of the UTC date. It does not read prevrandao. That value is not randomness here." />
          <Note n="02" title="Known before you throw" body="You can see the band and still have to choose. Seeing it is not the same as landing in it." />
          <Note n="03" title="Five is the ceiling" body="Attempts come from the sheet: the log of the score, plus one day of streak past six, and never a sixth throw." />
        </ol>
        <p className="mt-8">
          <Link to="/mill" className="text-sm text-paper-ink underline decoration-shaft underline-offset-4">
            Drop the stone in the mill
          </Link>
        </p>
      </Sheet>
    </Report>
  );
}

function Note({ n, title, body }: { n: string; title: string; body: string }) {
  return (
    <li className="paper-inset p-5">
      <p className="font-display text-3xl text-shaft-ink">{n}</p>
      <h2 className="mt-2 font-display text-2xl text-paper-ink">{title}</h2>
      <p className="mt-2 text-sm leading-relaxed text-paper-mute">{body}</p>
    </li>
  );
}
