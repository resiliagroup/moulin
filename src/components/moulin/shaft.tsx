import { MOD, WINDOW } from "@/lib/moulin";

export type ShaftMark = { value: number; tone: "open" | "hit" | "miss" | "draft" };

type ShaftProps = {
  marks: ShaftMark[];
  band: { lo: number; hi: number } | null;
  draft: number;
  onPick?: (value: number) => void;
  falling?: number | null;
  label: string;
};

function depthToPct(value: number): number {
  return (value / (MOD - 1)) * 100;
}

export function Shaft({ marks, band, draft, onPick, label, falling = null }: ShaftProps) {
  function pickFrom(clientY: number, height: number, top: number) {
    if (!onPick || height <= 0) return;
    const t = Math.min(1, Math.max(0, (clientY - top) / height));
    onPick(Math.round(t * (MOD - 1)));
  }

  const shown =
    onPick && falling === null ? [...marks, { value: draft, tone: "draft" as const }] : marks;

  return (
    <div className="flex items-stretch gap-4">
      <div
        role={onPick ? "slider" : "img"}
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={MOD - 1}
        aria-valuenow={draft}
        tabIndex={onPick ? 0 : undefined}
        onPointerDown={(event) => {
          const rect = event.currentTarget.getBoundingClientRect();
          pickFrom(event.clientY, rect.height, rect.top);
        }}
        onKeyDown={(event) => {
          if (!onPick) return;
          if (event.key === "ArrowDown") {
            event.preventDefault();
            onPick(Math.min(MOD - 1, draft + 64));
          }
          if (event.key === "ArrowUp") {
            event.preventDefault();
            onPick(Math.max(0, draft - 64));
          }
        }}
        className="relative h-96 w-16 shrink-0 overflow-hidden rounded-full border border-line bg-ink"
      >
        <span className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-line" />
        {band ? (
          <span
            className="absolute inset-x-1 border-y border-shaft bg-shaft/25"
            style={{
              top: `${(band.lo / MOD) * 100}%`,
              height: `${(WINDOW / MOD) * 100}%`,
            }}
          />
        ) : null}
        {falling !== null ? (
          <span
            className="pointer-events-none absolute inset-x-0 top-0"
            style={{ height: `${Math.max(depthToPct(falling), 2)}%` }}
          >
            <span className="stone-fall absolute bottom-0 left-1/2 h-2 w-2 rounded-full bg-foam" />
          </span>
        ) : null}
        {shown.map((mark, index) => (
          <span
            key={`${mark.tone}-${mark.value}-${index}`}
            className={
              "absolute left-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full " +
              (mark.tone === "hit"
                ? "bg-shaft"
                : mark.tone === "miss"
                  ? "bg-mist"
                  : mark.tone === "draft"
                    ? "bg-melt"
                    : "bg-foam")
            }
            style={{ top: `${depthToPct(mark.value)}%` }}
          />
        ))}
      </div>
      <div className="flex flex-col justify-between py-1 text-xs text-mist tabular-nums">
        <span>0</span>
        <span>{draft}</span>
        <span>{MOD - 1}</span>
      </div>
    </div>
  );
}
