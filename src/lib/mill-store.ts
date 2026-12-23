import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  amountOf,
  attemptsFor,
  type Book,
  catchUp,
  coerceBook,
  initialBook,
  MOD,
  scoreOf,
  settleOnce,
} from "@/lib/moulin";

type Mill = Book & {
  hydrated: boolean;
  buy: (n: number) => void;
  sell: (n: number) => void;
  toLp: (n: number) => void;
  fromLp: (n: number) => void;
  setInRange: (on: boolean) => void;
  cast: (value: number) => boolean;
  closeDay: () => void;
  setWatch: (token: string, wallet: string) => void;
  applyChainBalance: (whole: number) => void;
  resetPractice: () => void;
};

function bookOf(state: Mill): Book {
  return {
    balance: state.balance,
    dayLow: state.dayLow,
    lp: state.lp,
    lpInRange: state.lpInRange,
    day: state.day,
    streak: state.streak,
    soldToday: state.soldToday,
    casts: state.casts,
    tane: state.tane,
    burned: state.burned,
    treasury: state.treasury,
    last: state.last,
    token: state.token,
    wallet: state.wallet,
  };
}

const seed = initialBook();

export const useMill = create<Mill>()(
  persist(
    (set, get) => ({
      ...seed,
      hydrated: false,
      buy: (n) => {
        const add = amountOf(n);
        if (!add) return;
        set({ balance: get().balance + add });
      },
      sell: (n) => {
        const sub = Math.min(amountOf(n), get().balance);
        if (!sub) return;
        const balance = get().balance - sub;
        set({
          balance,
          dayLow: Math.min(get().dayLow, balance),
          soldToday: true,
          streak: 0,
        });
      },
      toLp: (n) => {
        const move = Math.min(amountOf(n), get().balance);
        if (!move) return;
        const balance = get().balance - move;
        set({
          balance,
          dayLow: Math.min(get().dayLow, balance),
          lp: get().lp + move,
        });
      },
      fromLp: (n) => {
        const move = Math.min(amountOf(n), get().lp);
        if (!move) return;
        set({ lp: get().lp - move, balance: get().balance + move });
      },
      setInRange: (on) => set({ lpInRange: on }),
      cast: (value) => {
        const state = get();
        const clean = Math.floor(value);
        if (!Number.isInteger(clean) || clean < 0 || clean >= MOD) return false;
        const left = attemptsFor(scoreOf(state), state.streak) - state.casts.length;
        if (left <= 0) return false;
        set({ casts: [...state.casts, { value: clean }] });
        return true;
      },
      closeDay: () => set(settleOnce(bookOf(get()))),
      setWatch: (token, wallet) => set({ token, wallet }),
      applyChainBalance: (whole) => {
        const balance = amountOf(whole) || (whole === 0 ? 0 : get().balance);
        set({ balance, dayLow: Math.min(get().dayLow, balance) });
      },
      resetPractice: () => {
        const fresh = initialBook();
        set({ ...fresh, token: get().token, wallet: get().wallet, hydrated: true });
      },
    }),
    {
      name: "moulin-mill",
      skipHydration: true,
      partialize: (state) => bookOf(state),
      merge: (persisted, current) => ({ ...current, ...coerceBook(persisted) }),
    },
  ),
);

export async function hydrateMill(): Promise<void> {
  await useMill.persist.rehydrate();
  useMill.setState((state) => ({ ...catchUp(bookOf(state)), hydrated: true }));
}
