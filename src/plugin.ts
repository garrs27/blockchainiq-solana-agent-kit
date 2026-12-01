import type { Plugin } from "solana-agent-kit";
import { BlockchainIQActions } from "./actions.js";
import { biqGet } from "./client.js";

/**
 * Solana Agent Kit plugin that registers the Blockchain IQ actions and
 * exposes matching convenience methods on `agent.methods`.
 */
export const BlockchainIQPlugin: Plugin = {
  name: "blockchainiq",
  methods: {
    /** Paid call ($0.01): Blockchain IQ market brief + settlement proof. */
    blockchainiqMarketBrief: async () => {
      const { data, settlement } = await biqGet("/brief");
      return { brief: data, settlement };
    },
    /** Paid call ($0.05): Blockchain IQ event risk + settlement proof. */
    blockchainiqEventRisk: async (days = 7, minImportance = 1) => {
      const { data, settlement } = await biqGet(
        `/event-risk?days=${days}&minImportance=${minImportance}`
      );
      return { eventRisk: data, settlement };
    },
  },
  actions: BlockchainIQActions,
  initialize: () => {
    // No per-agent state: payment config comes from the environment.
  },
};

export default BlockchainIQPlugin;
