import { useState } from "react";
import { SPY } from "@/lib/moulin";
import { txUrl, useWallet } from "@/lib/wallet";

const KINDS = [
  { id: "eth", label: "ETH" },
  { id: "spy", label: "SPY" },
  { id: "other", label: "Another token" },
] as const;

export function MoveCard() {
  const wallet = useWallet();
  const [kind, setKind] = useState<(typeof KINDS)[number]["id"]>("eth");
  const [token, setToken] = useState("");
  const [amount, setAmount] = useState("");
  const [to, setTo] = useState("");
  const [spender, setSpender] = useState("");
  const [held, setHeld] = useState<string | null>(null);
  const [decimals, setDecimals] = useState(18);
  const [status, setStatus] = useState<string | null>(null);
  const [hash, setHash] = useState<string | null>(null);
  const [pending, setPending] = useState<"send" | "allow" | "look" | null>(null);

  const tokenAddress = kind === "eth" ? "ETH" : kind === "spy" ? SPY : token.trim();

  async function run(action: "send" | "allow" | "look") {
    setStatus(null);
    setHash(null);
    setPending(action);
    try {
      if (action === "look") {
        const found = await wallet.look(tokenAddress);
        setHeld(found.balance);
        setDecimals(found.decimals);
        setStatus("That is what this wallet holds.");
        return;
      }
      const move = {
        token: tokenAddress,
        to: action === "allow" ? spender : to,
        amount,
        decimals: kind === "eth" ? 18 : decimals,
      };
      const sent = action === "allow" ? await wallet.allow(move) : await wallet.send(move);
      setHash(sent);
      setStatus(action === "allow" ? "Allowed. Only this amount." : "Sent.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "It did not go.");
    } finally {
      setPending(null);
    }
  }

  if (!wallet.address || !wallet.onChain) {
    return (
      <section className="ice-plaque mx-auto mt-2 max-w-6xl rounded-3xl px-5 py-6">
        <p className="text-xs tracking-widest text-neon uppercase">Move</p>
        <p className="mt-2 text-sm text-mist">Connect on Robinhood Chain. Then you can send. The wallet still has to confirm.</p>
      </section>
    );
  }

  return (
    <section className="ice-plaque mx-auto mt-2 max-w-6xl rounded-3xl px-5 py-6">
      <p className="text-xs tracking-widest text-neon uppercase">Move</p>
      <h2 className="mt-2 font-display text-3xl text-foam">Send what you hold.</h2>
      <p className="mt-2 max-w-xl text-sm leading-relaxed text-mist">
        Your wallet opens and asks you to confirm. This page cannot skip that, and it never asks for unlimited spend.
      </p>
      <div className="mt-5 flex flex-wrap gap-2">
        {KINDS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              setKind(item.id);
              setHeld(null);
              setDecimals(18);
            }}
            className={`min-h-11 rounded-full px-4 text-sm ${kind === item.id ? "bg-neon text-neon-ink" : "border border-line text-foam"}`}
          >
            {item.label}
          </button>
        ))}
      </div>
      {kind === "other" ? (
        <label className="mt-4 block text-sm text-mist">
          Token address
          <input
            value={token}
            onChange={(event) => setToken(event.target.value)}
            className="mt-2 w-full rounded-2xl border border-line bg-ink px-4 py-3 text-foam"
            placeholder="0x…"
            spellCheck={false}
          />
        </label>
      ) : null}
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="block text-sm text-mist">
          How many
          <input
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            inputMode="decimal"
            className="mt-2 w-full rounded-2xl border border-line bg-ink px-4 py-3 text-foam"
            placeholder="0.01"
          />
        </label>
        <label className="block text-sm text-mist">
          Send to
          <input
            value={to}
            onChange={(event) => setTo(event.target.value)}
            className="mt-2 w-full rounded-2xl border border-line bg-ink px-4 py-3 text-foam"
            placeholder="0x…"
            spellCheck={false}
          />
        </label>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {kind !== "eth" ? (
          <button
            type="button"
            disabled={pending !== null}
            onClick={() => void run("look")}
            className="inline-flex min-h-11 items-center rounded-full border border-line px-4 text-sm text-foam"
          >
            {pending === "look" ? "Looking…" : "See balance"}
          </button>
        ) : null}
        <button
          type="button"
          disabled={pending !== null}
          onClick={() => void run("send")}
          className="inline-flex min-h-11 items-center rounded-full bg-neon px-5 text-sm font-medium text-neon-ink"
        >
          {pending === "send" ? "Waiting for you…" : "Send, and confirm"}
        </button>
      </div>
      {held ? <p className="mt-3 text-sm text-foam">This wallet holds {held}.</p> : null}
      {kind !== "eth" ? (
        <div className="mt-6 border-t border-line pt-5">
          <p className="text-sm text-mist">
            Allow is separate. It lets one address spend exactly this many. It does not send them.
          </p>
          <label className="mt-3 block text-sm text-mist">
            Who may spend
            <input
              value={spender}
              onChange={(event) => setSpender(event.target.value)}
              className="mt-2 w-full rounded-2xl border border-line bg-ink px-4 py-3 text-foam"
              placeholder="0x…"
              spellCheck={false}
            />
          </label>
          <button
            type="button"
            disabled={pending !== null}
            onClick={() => void run("allow")}
            className="mt-3 inline-flex min-h-11 items-center rounded-full border border-neon/50 px-4 text-sm text-neon"
          >
            {pending === "allow" ? "Waiting for you…" : "Allow this amount"}
          </button>
        </div>
      ) : null}
      {status ? <p className="mt-4 text-sm text-foam">{status}</p> : null}
      {hash ? (
        <a href={txUrl(hash)} className="mt-2 inline-flex text-sm text-neon">
          See it on the chain
        </a>
      ) : null}
    </section>
  );
}
