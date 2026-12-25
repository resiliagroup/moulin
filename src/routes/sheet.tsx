import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Report, Sheet } from "@/components/moulin/report";
import { attemptsFor, scoreOf } from "@/lib/moulin";

export const Route = createFileRoute("/sheet")({
  component: SheetPage,
  head: () => ({ meta: [{ title: "Sheet · Moulin" }] }),
});

type Demo = {
  balance: number;
  dayLow: number;
  lp: number;
  lpInRange: boolean;
  streak: number;
  sold: boolean;
  path: { step: string; low: number }[];
};

const STORY = [
  { step: "Open", low: 800 },
  { step: "Buy", low: 800 },
  { step: "Buy", low: 800 },
  { step: "Sell", low: 700 },
  { step: "Buy back", low: 700 },
];

const OPEN: Demo = {
  balance: 800,
  dayLow: 800,
  lp: 0,
  lpInRange: false,
  streak: 6,
  sold: false,
  path: [{ step: "Open", low: 800 }],
};

function SheetPage() {
  const [book, setBook] = useState<Demo>(OPEN);
  const score = scoreOf(book);
  const attempts = attemptsFor(score, book.streak);

  function push(next: Demo, step: string) {
    setBook({ ...next, path: [...next.path, { step, low: next.dayLow }].slice(-8) });
  }

  function buy() {
    push({ ...book, balance: book.balance + 100 }, "Buy");
  }

  function sell() {
    const balance = Math.max(0, book.balance - 100);
    push(
      { ...book, balance, dayLow: Math.min(book.dayLow, balance), sold: true, streak: 0 },
      "Sell",
    );
  }

  const ladder = useMemo(
    () =>
      [1, 10, 100, 1_000, 10_000, 100_000].map((n) => ({
        name: n >= 1000 ? `${n / 1000}k` : String(n),
        attempts: attemptsFor(n, 0),
        withStreak: attemptsFor(n, 7),
      })),
    [],
  );

  return (
    <Report plate={{ src: "/still-stone.jpg", alt: "" }}>
      <Sheet
        exhibit="Exhibit 01"
        kicker="The sheet"
        title="The low is the day."
        lede="The score remembers the worst balance, not the last one. Buying back does not erase the print. Selling does, and it ends the streak."
      >
        <div className="paper-inset mb-4 p-5">
          <p className="text-xs tracking-widest text-paper-mute uppercase">A day, already written</p>
          <p className="mt-1 text-sm text-paper-mute">
            Two buys leave the low where it opened. The sell prints 700. Buying back does not lift it.
          </p>
          <div className="mt-4 h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={STORY}>
                <XAxis dataKey="step" tick={{ fill: "var(--color-paper-ink)", fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis hide />
                <Tooltip
                  contentStyle={{
                    background: "var(--color-paper)",
                    border: "1px solid color-mix(in srgb, var(--color-paper-ink) 15%, transparent)",
                    borderRadius: 12,
                  }}
                />
                <Bar dataKey="low" fill="var(--color-shaft)" radius={6} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="grid gap-4 lg:grid-cols-5">
          <div className="paper-inset p-5 lg:col-span-2">
            <p className="text-xs tracking-widest text-paper-mute uppercase">A practice sheet</p>
            <p className="mt-1 text-sm text-paper-mute">This page does not write the mill book.</p>
            <dl className="mt-5 grid grid-cols-2 gap-4">
              <Meter label="Balance" value={String(book.balance)} />
              <Meter label="Day’s low" value={String(book.dayLow)} />
              <Meter label="Streak" value={book.sold ? "Cracked" : String(book.streak)} />
              <Meter label="Attempts" value={String(attempts)} />
            </dl>
            <p className="mt-4 text-sm text-paper-mute">Score {score}. In-range weight is counted on the pair page.</p>
            <div className="mt-5 flex flex-wrap gap-2">
              <Action onClick={buy}>Buy 100</Action>
              <Action onClick={sell}>Sell 100</Action>
              <Action onClick={() => setBook(OPEN)}>Reset</Action>
            </div>
          </div>
          <div className="paper-inset p-5 lg:col-span-3">
            <p className="text-xs tracking-widest text-paper-mute uppercase">The low, step by step</p>
            <div className="mt-4 h-52">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={book.path}>
                    <XAxis dataKey="step" tick={{ fill: "var(--color-paper-mute)", fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis hide />
                    <Tooltip
                      contentStyle={{
                        background: "var(--color-paper)",
                        border: "1px solid color-mix(in srgb, var(--color-paper-ink) 15%, transparent)",
                        borderRadius: 12,
                      }}
                    />
                    <Bar dataKey="low" fill="var(--color-shaft)" radius={6} />
                  </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
        <div className="paper-inset mt-4 p-5">
          <p className="text-xs tracking-widest text-paper-mute uppercase">Attempts against the log</p>
          <p className="mt-1 text-sm text-paper-mute">
            One plus the order of magnitude, never past five. A seven-day streak adds one inside that cap.
          </p>
          <div className="mt-4 h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ladder}>
                <XAxis dataKey="name" tick={{ fill: "var(--color-paper-ink)", fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fill: "var(--color-paper-mute)", fontSize: 12 }} axisLine={false} tickLine={false} width={28} />
                <Tooltip
                  contentStyle={{
                    background: "var(--color-paper)",
                    border: "1px solid color-mix(in srgb, var(--color-paper-ink) 15%, transparent)",
                    borderRadius: 12,
                  }}
                />
                <Bar dataKey="attempts" fill="var(--color-melt)" radius={6} />
                <Bar dataKey="withStreak" fill="var(--color-shaft)" radius={6} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-2 text-xs text-paper-mute">Teal is a clean streak under seven days. Gold includes the seventh day.</p>
        </div>
        <p className="mt-8">
          <Link to="/mill" className="text-sm text-paper-ink underline decoration-shaft underline-offset-4">
            Take the sheet into the mill
          </Link>
        </p>
      </Sheet>
    </Report>
  );
}

function Meter({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-paper-mute">{label}</dt>
      <dd className="mt-1 font-display text-3xl tabular-nums text-paper-ink">{value}</dd>
    </div>
  );
}

function Action({ children, onClick }: { children: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex min-h-11 items-center rounded-full bg-paper-ink px-4 text-sm text-paper"
    >
      {children}
    </button>
  );
}
