# blockchainiq-solana-agent-kit

A [Solana Agent Kit](https://github.com/sendaifun/solana-agent-kit) (v2)
plugin for the [Blockchain IQ](https://www.blockchainiq.co) x402
pay-per-call crypto data API. It adds two actions to any Solana Agent Kit
agent:

| Action | Data | Cost per call |
| --- | --- | --- |
| `BLOCKCHAINIQ_MARKET_BRIEF` | BTC/ETH/SOL/XRP prices with 24h/7d/30d moves, next-48h macro & crypto events, risk flags | $0.01 |
| `BLOCKCHAINIQ_EVENT_RISK` | Scheduled market-moving events for the next 1–90 days, ranked by importance | $0.05 |

Payments settle via the [x402 protocol](https://www.x402.org): the API
answers HTTP 402, the plugin signs the payment and retries, and the
action returns the payload **plus the settlement proof** (transaction
hash, network, payer) decoded from the `PAYMENT-RESPONSE` header. The
Blockchain IQ API accepts USDC on Base, Solana and Polygon; by default
this plugin pays on **Base** from the wallet in `AGENT_PRIVATE_KEY`
(EIP-3009, gasless for the payer) — set `BIQ_PAY_WITH=solana` and
`SOLANA_PRIVATE_KEY` to pay in USDC on Solana instead.

Built for the Blockchain IQ Happy Holidays Build Contest (Solana Agent
Kit slot).

## Quick start (make a real paid call)

```bash
git clone https://github.com/garrs27/blockchainiq-solana-agent-kit
cd blockchainiq-solana-agent-kit
npm install
AGENT_PRIVATE_KEY=0x... npm run example:brief
```

The example builds a `SolanaAgentKit` agent with this plugin registered,
lists the actions it exposes, and invokes the market-brief action — one
real paid call ($0.01) — printing the brief and its settlement proof (see
`PROOF.md` for a verified run). Keys are read from the environment only;
use a dedicated wallet with a small USDC balance, **never a main wallet**.

## Use in your agent

```ts
import { SolanaAgentKit } from "solana-agent-kit";
import { BlockchainIQPlugin } from "blockchainiq-solana-agent-kit";

const agent = new SolanaAgentKit(
  process.env.SOLANA_PRIVATE_KEY!,
  process.env.SOLANA_RPC_URL!,
  {}
).use(BlockchainIQPlugin);
```

## Spend safety

- Per-payment cap (default $0.10) enforced by the x402 client before
  signing; resources priced above the cap are refused.
- No secrets in the repo: keys come only from the environment.

## Tests

```bash
npm test
```

## License

MIT — see `LICENSE`. Market data and analysis from Blockchain IQ, not
investment advice.
