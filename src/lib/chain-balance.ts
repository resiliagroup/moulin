import { createServerFn } from "@tanstack/react-start";

const ADDR = /^0x[a-fA-F0-9]{40}$/;
const RPCS = [
  "https://rpc.mainnet.chain.robinhood.com",
  "https://robinhood.drpc.org",
];

export type BalanceRead = { whole: number; formatted: string };

async function ethCall(to: string, data: string): Promise<string> {
  let last = "The chain did not answer.";
  for (const rpc of RPCS) {
    try {
      const response = await fetch(rpc, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 1,
          method: "eth_call",
          params: [{ to, data }, "latest"],
        }),
        signal: AbortSignal.timeout(8000),
      });
      if (!response.ok) {
        last = "The chain did not answer.";
        continue;
      }
      const json = (await response.json()) as { result?: string; error?: { message?: string } };
      if (json.error) {
        last = json.error.message || "The read was refused.";
        continue;
      }
      if (typeof json.result === "string") return json.result;
    } catch {
      last = "Could not reach the chain.";
    }
  }
  throw new Error(last);
}

export const readTokenBalance = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const data = input as { token?: unknown; wallet?: unknown };
    if (typeof data?.token !== "string" || typeof data?.wallet !== "string") {
      throw new Error("Address missing.");
    }
    if (!ADDR.test(data.token) || !ADDR.test(data.wallet)) {
      throw new Error("Address must start with 0x and contain 40 hex characters.");
    }
    return { token: data.token, wallet: data.wallet };
  })
  .handler(async ({ data }): Promise<BalanceRead> => {
    const word = data.wallet.slice(2).toLowerCase().padStart(64, "0");
    const result = await ethCall(data.token, `0x70a08231${word}`);
    const raw = result && result !== "0x" ? BigInt(result) : 0n;
    const whole = raw / 10n ** 18n;
    if (whole > BigInt(Number.MAX_SAFE_INTEGER)) {
      throw new Error("Balance does not fit the practice book.");
    }
    const frac = (raw % 10n ** 18n).toString().padStart(18, "0").slice(0, 4);
    return { whole: Number(whole), formatted: `${whole.toString()}.${frac}` };
  });
