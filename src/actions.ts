import { z } from "zod";
import type { Action } from "solana-agent-kit";
import { biqGet } from "./client.js";

/**
 * Solana Agent Kit actions for the Blockchain IQ x402 data API.
 *
 * Each action pays for its own data via x402 (HTTP 402 -> sign -> retry)
 * and returns the API payload plus the x402 settlement proof (transaction
 * hash, network, payer) decoded from the PAYMENT-RESPONSE header.
 *
 * Payment rail: the Blockchain IQ API accepts USDC on Base, Solana and
 * Polygon. By default the payment is signed on Base (EIP-3009, gasless)
 * by the wallet in AGENT_PRIVATE_KEY — see client.ts. Set
 * BIQ_PAY_WITH=solana + SOLANA_PRIVATE_KEY to pay in USDC on Solana.
 */

export const BlockchainIQMarketBriefAction: Action = {
  name: "BLOCKCHAINIQ_MARKET_BRIEF",
  similes: [
    "get the market brief",
    "crypto market overview",
    "bitcoin ethereum solana xrp prices",
    "what is the market doing today",
    "market brief",
  ],
  description:
    "Get the Blockchain IQ crypto market brief: BTC, ETH, SOL and XRP prices with 24h/7d/30d moves, scheduled macro and crypto events in the next 48 hours, and short risk flags. Costs $0.01 USDC per call, paid automatically via x402. Returns the brief JSON plus the x402 settlement proof (transaction hash, network, payer).",
  examples: [
    [
      {
        input: {},
        output: {
          status: "success",
          brief: { assets: "BTC/ETH/SOL/XRP snapshot with moves" },
          settlement: {
            success: true,
            transaction: "0x...",
            network: "eip155:8453",
            payer: "0x...",
          },
        },
        explanation:
          "Fetches the paid Blockchain IQ market brief and returns it with its on-chain payment proof.",
      },
    ],
  ],
  schema: z.object({}),
  handler: async (_agent, _input) => {
    const { data, settlement } = await biqGet("/brief");
    return { status: "success", brief: data, settlement };
  },
};

export const BlockchainIQEventRiskAction: Action = {
  name: "BLOCKCHAINIQ_EVENT_RISK",
  similes: [
    "event risk",
    "upcoming macro events",
    "what events could move the market",
    "cpi fomc calendar",
    "scheduled market events",
  ],
  description:
    "Get scheduled market-moving events from Blockchain IQ for the next N days: US data releases (CPI, jobs, GDP, PCE), FOMC, ECB and Bank of Japan decisions, Treasury auctions and dated crypto/regulatory milestones, each ranked by importance (1-3). Costs $0.05 USDC per call, paid automatically via x402. Returns the events JSON plus the x402 settlement proof.",
  examples: [
    [
      {
        input: { days: 7, minImportance: 2 },
        output: {
          status: "success",
          eventRisk: { events: "ranked list of scheduled events" },
          settlement: {
            success: true,
            transaction: "0x...",
            network: "eip155:8453",
            payer: "0x...",
          },
        },
        explanation:
          "Fetches one week of importance-2+ events from Blockchain IQ with its payment proof.",
      },
    ],
  ],
  schema: z.object({
    days: z
      .number()
      .int()
      .min(1)
      .max(90)
      .default(7)
      .describe("Look-ahead window in days (1-90, default 7)"),
    minImportance: z
      .number()
      .int()
      .min(1)
      .max(3)
      .default(1)
      .describe("Minimum importance 1-3 (default 1 = everything)"),
  }),
  handler: async (_agent, input) => {
    const days = Number(input?.days ?? 7);
    const minImportance = Number(input?.minImportance ?? 1);
    const { data, settlement } = await biqGet(
      `/event-risk?days=${days}&minImportance=${minImportance}`
    );
    return { status: "success", eventRisk: data, settlement };
  },
};

export const BlockchainIQActions: Action[] = [
  BlockchainIQMarketBriefAction,
  BlockchainIQEventRiskAction,
];
