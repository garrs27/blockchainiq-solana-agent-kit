import { privateKeyToAccount } from "viem/accounts";
import {
  wrapFetchWithPayment,
  x402Client,
  decodePaymentResponseHeader,
} from "@x402/fetch";
import { ExactEvmScheme } from "@x402/evm/exact/client";

export const BIQ_BASE_URL = "https://www.blockchainiq.co/api/x402/v1";

export interface BiqResult<T = unknown> {
  data: T;
  settlement: {
    success?: boolean;
    transaction?: string;
    network?: string;
    payer?: string;
  } | null;
  raw: unknown;
}

/**
 * Build a fetch that pays Blockchain IQ's HTTP 402 challenges automatically
 * in USDC on Base (x402 v2, gasless for the payer).
 *
 * The x402 payer key is read from AGENT_PRIVATE_KEY (or BIQ_PAYER_PRIVATE_KEY).
 * It is intentionally separate from the AgentKit wallet: x402 payments are
 * EIP-3009 transfer authorizations signed by any EVM account holding USDC on
 * Base. Use a dedicated wallet with a small balance — never a main wallet.
 */
export function createBiqPayFetch(maxAmountPerPayment = 0.1) {
  const key = process.env.BIQ_PAYER_PRIVATE_KEY ?? process.env.AGENT_PRIVATE_KEY;
  if (!key) {
    throw new Error(
      "No x402 payer key: set AGENT_PRIVATE_KEY (or BIQ_PAYER_PRIVATE_KEY) to a dedicated Base wallet private key (0x…) holding a little USDC."
    );
  }
  const account = privateKeyToAccount(key as `0x${string}`);
  const client = x402Client.fromConfig({
    schemes: [{ network: "eip155:*", client: new ExactEvmScheme(account) }],
    spendControls: { maxAmountPerPayment },
  });
  return wrapFetchWithPayment(fetch, client);
}

/** Perform one paid GET against the Blockchain IQ x402 API. */
export async function biqGet<T = unknown>(
  path: string,
  maxAmountPerPayment = 0.1
): Promise<BiqResult<T>> {
  const payFetch = createBiqPayFetch(maxAmountPerPayment);
  const res = await payFetch(`${BIQ_BASE_URL}${path}`);
  if (!res.ok) {
    throw new Error(`Blockchain IQ request failed: HTTP ${res.status}`);
  }
  const raw = (await res.json()) as { data?: T };
  const header = res.headers.get("payment-response");
  const settlement = header ? decodePaymentResponseHeader(header) : null;
  return { data: (raw?.data ?? raw) as T, settlement, raw };
}
