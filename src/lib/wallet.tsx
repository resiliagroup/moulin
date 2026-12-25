import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { CHAIN_ID_HEX, SPY } from "@/lib/moulin";

type Eip1193 = {
  request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
  on?: (event: string, handler: (...args: unknown[]) => void) => void;
  removeListener?: (event: string, handler: (...args: unknown[]) => void) => void;
};

export type Move = {
  token: string;
  to: string;
  amount: string;
  decimals: number;
};

export type WalletState = {
  address: string | null;
  onChain: boolean;
  eth: string | null;
  spy: string | null;
  note: string | null;
  busy: boolean;
  connect: () => void;
  switchChain: () => void;
  send: (move: Move) => Promise<string>;
  allow: (move: Move) => Promise<string>;
  look: (token: string) => Promise<{ balance: string; decimals: number }>;
};

const WalletContext = createContext<WalletState | null>(null);

const CHAIN = {
  chainId: CHAIN_ID_HEX,
  chainName: "Robinhood Chain",
  nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
  rpcUrls: ["https://rpc.mainnet.chain.robinhood.com"],
  blockExplorerUrls: ["https://robinhoodchain.blockscout.com"],
};

const EXPLORER = "https://robinhoodchain.blockscout.com";

function provider(): Eip1193 | null {
  if (typeof window === "undefined") return null;
  const eth = (window as Window & { ethereum?: Eip1193 }).ethereum;
  return eth?.request ? eth : null;
}

function formatUnits(hex: string, decimals: number): string {
  if (!hex || hex === "0x") return "0";
  const value = BigInt(hex);
  const scale = 10n ** BigInt(decimals);
  const whole = value / scale;
  const frac = (value % scale).toString().padStart(decimals, "0").slice(0, 4);
  return decimals === 0 ? whole.toString() : `${whole.toString()}.${frac}`;
}

function parseUnits(amount: string, decimals: number): bigint | null {
  const trimmed = amount.trim();
  if (!/^\d+(\.\d+)?$/.test(trimmed)) return null;
  if (decimals < 0 || decimals > 18) return null;
  const [whole, frac = ""] = trimmed.split(".");
  if (frac.length > decimals) return null;
  const fracPart = frac ? BigInt(frac.padEnd(decimals, "0")) : 0n;
  const value = BigInt(whole) * 10n ** BigInt(decimals) + fracPart;
  return value > 0n ? value : null;
}

function isAddress(value: string): boolean {
  return /^0x[a-fA-F0-9]{40}$/.test(value.trim());
}

function word(value: bigint): string {
  return value.toString(16).padStart(64, "0");
}

function addressWord(value: string): string {
  return value.trim().slice(2).toLowerCase().padStart(64, "0");
}

function short(address: string): string {
  return `${address.slice(0, 6)}…${address.slice(-4)}`;
}

async function waitForReceipt(hash: string): Promise<void> {
  const ethereum = provider();
  if (!ethereum) return;
  for (let attempt = 0; attempt < 8; attempt += 1) {
    const receipt = await ethereum.request({ method: "eth_getTransactionReceipt", params: [hash] });
    if (receipt) return;
    await new Promise((resolve) => setTimeout(resolve, 2000));
  }
}

async function broadcast(tx: { from: string; to: string; data?: string; value?: string }): Promise<string> {
  const ethereum = provider();
  if (!ethereum) throw new Error("No wallet in this browser.");
  try {
    return (await ethereum.request({ method: "eth_sendTransaction", params: [tx] })) as string;
  } catch (error) {
    const code = (error as { code?: number }).code;
    if (code === 4001) throw new Error("You cancelled in the wallet.");
    throw new Error("The wallet did not send it.");
  }
}

export function WalletProvider({ children }: { children: ReactNode }) {
  const [address, setAddress] = useState<string | null>(null);
  const [chainId, setChainId] = useState<string | null>(null);
  const [eth, setEth] = useState<string | null>(null);
  const [spy, setSpy] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function readBalances(addr: string, chain: string) {
    if (chain.toLowerCase() !== CHAIN_ID_HEX) {
      setEth(null);
      setSpy(null);
      return;
    }
    const ethereum = provider();
    if (!ethereum) return;
    try {
      const native = (await ethereum.request({
        method: "eth_getBalance",
        params: [addr, "latest"],
      })) as string;
      setEth(formatUnits(native, 18));
    } catch {
      setEth(null);
    }
    try {
      const data = `0x70a08231${addressWord(addr)}`;
      const raw = (await ethereum.request({
        method: "eth_call",
        params: [{ to: SPY, data }, "latest"],
      })) as string;
      setSpy(formatUnits(raw, 18));
    } catch {
      setSpy(null);
    }
  }

  useEffect(() => {
    const ethereum = provider();
    if (!ethereum) return;
    let live = true;
    void ethereum
      .request({ method: "eth_accounts" })
      .then(async (accounts) => {
        if (!live) return;
        const list = accounts as string[];
        const chain = (await ethereum.request({ method: "eth_chainId" })) as string;
        if (!live) return;
        setChainId(chain);
        if (list[0]) {
          setAddress(list[0]);
          void readBalances(list[0], chain);
        }
      })
      .catch(() => undefined);

    const onAccounts = (accounts: unknown) => {
      const next = (accounts as string[])[0] ?? null;
      setAddress(next);
      if (next && chainId) void readBalances(next, chainId);
      if (!next) {
        setEth(null);
        setSpy(null);
      }
    };
    const onChain = (next: unknown) => {
      const chain = String(next);
      setChainId(chain);
      setAddress((current) => {
        if (current) void readBalances(current, chain);
        return current;
      });
    };
    ethereum.on?.("accountsChanged", onAccounts);
    ethereum.on?.("chainChanged", onChain);
    return () => {
      live = false;
      ethereum.removeListener?.("accountsChanged", onAccounts);
      ethereum.removeListener?.("chainChanged", onChain);
    };
  }, [chainId]);

  async function connect() {
    const ethereum = provider();
    if (!ethereum) {
      setNote("No wallet in this browser. Open MetaMask or OKX.");
      return;
    }
    setBusy(true);
    setNote(null);
    try {
      const accounts = (await ethereum.request({ method: "eth_requestAccounts" })) as string[];
      const chain = (await ethereum.request({ method: "eth_chainId" })) as string;
      setAddress(accounts[0] ?? null);
      setChainId(chain);
      if (accounts[0]) await readBalances(accounts[0], chain);
    } catch {
      setNote("The wallet closed. Tap again if you want it.");
    } finally {
      setBusy(false);
    }
  }

  async function switchChain() {
    const ethereum = provider();
    if (!ethereum) return;
    setBusy(true);
    setNote(null);
    try {
      await ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: CHAIN_ID_HEX }],
      });
    } catch (error) {
      const code = (error as { code?: number }).code;
      if (code === 4902) {
        try {
          await ethereum.request({ method: "wallet_addEthereumChain", params: [CHAIN] });
        } catch {
          setNote("The chain was not added.");
        }
      } else {
        setNote("The switch was cancelled.");
      }
    } finally {
      setBusy(false);
    }
  }

  function readyMove(move: Move): { from: string; units: bigint; to: string } {
    if (!address || chainId?.toLowerCase() !== CHAIN_ID_HEX) {
      throw new Error("Connect on Robinhood Chain first.");
    }
    if (!isAddress(move.to)) throw new Error("That address is not complete.");
    if (move.to.toLowerCase() === "0x0000000000000000000000000000000000000000") {
      throw new Error("That address is empty.");
    }
    const units = parseUnits(move.amount, move.decimals);
    if (!units) throw new Error("Type a number bigger than zero.");
    return { from: address, units, to: move.to.trim() };
  }

  async function send(move: Move): Promise<string> {
    const { from, units, to } = readyMove(move);
    const token = move.token.trim();
    if (token.toLowerCase() !== "eth" && !isAddress(token)) throw new Error("Pick ETH or paste a token.");
    const hash =
      token.toLowerCase() === "eth"
        ? await broadcast({ from, to, value: `0x${units.toString(16)}` })
        : await broadcast({
            from,
            to: token,
            data: `0xa9059cbb${addressWord(to)}${word(units)}`,
          });
    await waitForReceipt(hash);
    if (chainId) await readBalances(from, chainId);
    return hash;
  }

  async function allow(move: Move): Promise<string> {
    const { from, units, to } = readyMove(move);
    const token = move.token.trim();
    if (!isAddress(token) || token.toLowerCase() === "eth") {
      throw new Error("Pick the token, not ETH.");
    }
    const hash = await broadcast({
      from,
      to: token,
      data: `0x095ea7b3${addressWord(to)}${word(units)}`,
    });
    return hash;
  }

  async function look(token: string): Promise<{ balance: string; decimals: number }> {
    if (!address) throw new Error("Connect first.");
    if (!isAddress(token)) throw new Error("Paste the token address.");
    const ethereum = provider();
    if (!ethereum) throw new Error("No wallet in this browser.");
    const decimalsRaw = (await ethereum.request({
      method: "eth_call",
      params: [{ to: token.trim(), data: "0x313ce567" }, "latest"],
    })) as string;
    const decimals = Number(BigInt(decimalsRaw || "0x0"));
    if (!Number.isInteger(decimals) || decimals < 0 || decimals > 18) {
      throw new Error("That contract did not answer.");
    }
    const raw = (await ethereum.request({
      method: "eth_call",
      params: [{ to: token.trim(), data: `0x70a08231${addressWord(address)}` }, "latest"],
    })) as string;
    return { balance: formatUnits(raw, decimals), decimals };
  }

  const onChain = chainId?.toLowerCase() === CHAIN_ID_HEX;

  return (
    <WalletContext.Provider value={{ address, onChain, eth, spy, note, busy, connect, switchChain, send, allow, look }}>
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet(): WalletState {
  const value = useContext(WalletContext);
  if (!value) throw new Error("Wallet is outside its provider");
  return value;
}

export function walletLabel(address: string | null): string {
  return address ? short(address) : "Connect";
}

export function txUrl(hash: string): string {
  return `${EXPLORER}/tx/${hash}`;
}
