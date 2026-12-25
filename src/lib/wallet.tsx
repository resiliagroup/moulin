import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { CHAIN_ID_HEX, SPY } from "@/lib/moulin";

type Eip1193 = {
  request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
  on?: (event: string, handler: (...args: unknown[]) => void) => void;
  removeListener?: (event: string, handler: (...args: unknown[]) => void) => void;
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
};

const WalletContext = createContext<WalletState | null>(null);

const CHAIN = {
  chainId: CHAIN_ID_HEX,
  chainName: "Robinhood Chain",
  nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
  rpcUrls: ["https://rpc.mainnet.chain.robinhood.com"],
  blockExplorerUrls: ["https://robinhoodchain.blockscout.com"],
};

function provider(): Eip1193 | null {
  if (typeof window === "undefined") return null;
  const eth = (window as Window & { ethereum?: Eip1193 }).ethereum;
  return eth?.request ? eth : null;
}

function formatWei(hex: string): string {
  if (!hex || hex === "0x") return "0";
  const value = BigInt(hex);
  const whole = value / 10n ** 18n;
  const frac = (value % 10n ** 18n).toString().padStart(18, "0").slice(0, 4);
  return `${whole.toLocaleString("en-US")}.${frac}`;
}

function short(address: string): string {
  return `${address.slice(0, 6)}…${address.slice(-4)}`;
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
      setEth(formatWei(native));
    } catch {
      setEth(null);
    }
    try {
      const data = `0x70a08231${addr.slice(2).toLowerCase().padStart(64, "0")}`;
      const raw = (await ethereum.request({
        method: "eth_call",
        params: [{ to: SPY, data }, "latest"],
      })) as string;
      setSpy(formatWei(raw));
    } catch {
      setSpy(null);
    }
  }

  useEffect(() => {
    const ethereum = provider();
    if (!ethereum) return;
    let live = true;
    void ethereum.request({ method: "eth_accounts" }).then(async (accounts) => {
      if (!live) return;
      const list = accounts as string[];
      const chain = (await ethereum.request({ method: "eth_chainId" })) as string;
      if (!live) return;
      setChainId(chain);
      if (list[0]) {
        setAddress(list[0]);
        void readBalances(list[0], chain);
      }
    }).catch(() => undefined);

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

  const onChain = chainId?.toLowerCase() === CHAIN_ID_HEX;

  return (
    <WalletContext.Provider value={{ address, onChain, eth, spy, note, busy, connect, switchChain }}>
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
