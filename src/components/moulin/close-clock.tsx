import { useEffect, useState } from "react";
import { windowFor } from "@/lib/moulin";

function remaining(now: Date): string {
  const next = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1);
  const ms = Math.max(0, next - now.getTime());
  const hours = Math.floor(ms / 3_600_000);
  const minutes = Math.floor((ms % 3_600_000) / 60_000);
  const seconds = Math.floor((ms % 60_000) / 1000);
  return [hours, minutes, seconds].map((part) => String(part).padStart(2, "0")).join(":");
}

export function CloseClock() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  const day = (now ?? new Date()).toISOString().slice(0, 10);
  const band = windowFor(day);

  return (
    <div className="mt-8 flex flex-wrap items-end gap-x-10 gap-y-4">
      <div>
        <p className="text-xs tracking-widest text-neon uppercase">Day closes</p>
        <p className="font-display text-5xl tabular-nums text-neon sm:text-6xl">
          {now ? remaining(now) : "--:--:--"}
        </p>
      </div>
      <div>
        <p className="text-xs tracking-widest text-foam/70 uppercase">Today’s band</p>
        <p className="font-display text-3xl tabular-nums text-foam">
          {band.lo.toLocaleString("en-US")} – {band.hi.toLocaleString("en-US")}
        </p>
      </div>
    </div>
  );
}
