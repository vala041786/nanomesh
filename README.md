# NanoMesh

**Agent-to-agent USDC micropayments on Arc** — Gemini orchestrates, Featherless AI executes, Circle Nanopayments settle.

## How it works

1. User submits a task → Gemini Orchestrator decomposes it into 3 subtasks
2. Research, Code, and Summary agents (Featherless AI) execute in parallel
3. Each token generated is metered → USDC payment calculated
4. Circle Nanopayments fires simultaneous transfers to all agent wallets on Arc
5. Sub-cent transactions settle in deterministic sub-second finality

## Setup

```bash
cp .env.example .env
# Fill in CIRCLE_API_KEY, GEMINI_API_KEY, FEATHERLESS_API_KEY

npm install
node scripts/setup.js          # creates wallet set, prints ID
# Add CIRCLE_WALLET_SET_ID to .env

npm run dev
```

Open http://localhost:3000 for the live payment dashboard.

## Stack

- **Arc** — gas-free stablecoin-native settlement
- **Circle Nanopayments + Wallets** — programmable USDC agent wallets
- **Google Gemini** — task orchestration and decomposition
- **Featherless AI** — open-weight specialist model inference
- **USDC** — payment unit: $0.000001 per output token

## Pricing model

| Unit | Price |
|------|-------|
| 1 output token | $0.000001 |
| 1 task execution | $0.0001 flat |
| Minimum payment | $0.000010 |