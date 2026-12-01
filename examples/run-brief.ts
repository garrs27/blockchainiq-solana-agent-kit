// Runnable demo: builds a SolanaAgentKit agent with the Blockchain IQ
// plugin, lists the registered actions, and invokes the market-brief
// action — ONE real paid call ($0.01 USDC via x402).
//
//   AGENT_PRIVATE_KEY=0x... npm run example:brief
//
// SOLANA_PRIVATE_KEY (JSON byte array, Solana CLI format) is optional:
// if absent, a throwaway keypair is generated for the demo — the
// Blockchain IQ actions pay the x402 API from the configured payer
// wallet, they do not need a funded Solana wallet unless
// BIQ_PAY_WITH=solana is set.
import { Keypair } from "@solana/web3.js";
import { SolanaAgentKit, KeypairWallet, executeAction } from "solana-agent-kit";
import { BlockchainIQPlugin } from "../src/plugin.js";
import { BlockchainIQMarketBriefAction } from "../src/actions.js";

function loadKeypair(): Keypair {
  const raw = process.env.SOLANA_PRIVATE_KEY;
  if (!raw) return Keypair.generate();
  return Keypair.fromSecretKey(Uint8Array.from(JSON.parse(raw)));
}

const rpcUrl = process.env.SOLANA_RPC_URL ?? "https://api.mainnet-beta.solana.com";
const wallet = new KeypairWallet(loadKeypair(), rpcUrl);
const agent = new SolanaAgentKit(wallet, rpcUrl, {}).use(BlockchainIQPlugin);

console.log(
  "Registered actions:",
  agent.actions.map((a) => a.name).join(", ")
);

const result = await executeAction(BlockchainIQMarketBriefAction, agent, {});
console.log(JSON.stringify(result, null, 2));
if ((result as any)?.settlement?.success !== true) {
  console.error("Paid call did not settle successfully");
  process.exit(1);
}
console.log("\nPaid call settled:", (result as any).settlement.transaction);
