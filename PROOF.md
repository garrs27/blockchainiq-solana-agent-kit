# Verified paid call

This repository's example was run for real against the production
Blockchain IQ x402 API on **2026-12-01**, from a fresh clone, through the
`BLOCKCHAINIQ_MARKET_BRIEF` Solana Agent Kit action. The call paid for
itself in USDC on Base via x402 and returned live data. `npm run build`
compiles cleanly and `npm test` passes (4/4).

## Run

```bash
git clone https://github.com/garrs27/blockchainiq-solana-agent-kit
cd blockchainiq-solana-agent-kit
npm install
npm run build
AGENT_PRIVATE_KEY=0x… npm run example:brief
```

(The demo generates a throwaway Solana keypair when `SOLANA_PRIVATE_KEY`
is unset — the Blockchain IQ actions pay the x402 API from the configured
Base payer wallet unless `BIQ_PAY_WITH=solana` is set.)

- Endpoint: `GET https://www.blockchainiq.co/api/x402/v1/brief`
- Price paid: **$0.01 USDC** (x402, gasless EIP-3009 authorization)
- Response: live market brief JSON (BTC/ETH/SOL/XRP prices, upcoming
  macro/regulatory events, risk flags)

## Settlement proof (decoded from the PAYMENT-RESPONSE header)

```json
{
  "success": true,
  "payer": "0x73701fb8B2D544F1A8d853C1c272719E5c476d58",
  "transaction": "0xd833290015f3cbc4e9fd15efddb5127bc1d92fc6d815e608164108ced15247e4",
  "network": "eip155:8453"
}
```

- On-chain verification: transaction receipt status `0x1` (success),
  block **64608067** on Base.
- Explorer: https://basescan.org/tx/0xd833290015f3cbc4e9fd15efddb5127bc1d92fc6d815e608164108ced15247e4
