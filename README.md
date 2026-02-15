# STARS - Starknet Agentic Reserve System

**Tagline:** "The Reserve Layer for Autonomous Economies"

STARS is a zk-native reserve system for autonomous agents on Starknet, serving as the macro-liquidity layer, reserve currency, and coordination engine for AI agents operating across the Starknet ecosystem.

## Overview

- **Token:** ARU-SN (Agentic Reserve Unit – Starknet)
- **Network:** Starknet Mainnet
- **Standard:** ERC-20 (Cairo)

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    STARS SYSTEM                              │
├─────────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │  StarsCore   │──│  StarsVault  │──│  StarsMint   │      │
│  │  Policy+ILI  │  │   Reserve    │  │   ARU-SN     │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
│         │                  │                  │              │
│         └──────────────────┼──────────────────┘              │
│                            │                                 │
│  ┌──────────────┐  ┌──────────────┐                          │
│  │ StarsOracle  │  │  StarsGov    │                          │
│  │   Feeds      │  │  Futarchy    │                          │
│  └──────────────┘  └──────────────┘                          │
└─────────────────────────────────────────────────────────────┘
```

## Tokenomics: ARU-SN

| Parameter | Value |
|-----------|-------|
| Initial Supply | 10,000,000 ARU-SN |
| Max Supply | 100,000,000 ARU-SN |
| Decimals | 18 |

### Supply Mechanics
```
mint_amount = ILI × mint_rate / 1e18
max_growth_per_epoch = 2% of current_supply
```

### ILI-SN Formula
```
ILI = w₁ × dex_liquidity + w₂ × bridge_liquidity + w₃ × yield_tvl
```

## Project Structure

```
stARS/
├── contracts/           # Cairo contracts (Scarb workspace)
│   ├── src/
│   │   ├── mint/       # StarsMint - ARU-SN token
│   │   ├── vault/      # StarsVault - Reserve manager
│   │   ├── oracle/     # StarsOracle - ILI aggregation
│   │   ├── core/       # StarsCore - Policy engine
│   │   └── gov/        # StarsGov - Futarchy markets
│   └── Scarb.toml
├── frontend/           # Next.js dashboard
│   ├── app/
│   ├── components/
│   ├── hooks/
│   └── styles/
├── sdk/                # TypeScript SDK for agents
└── scripts/            # Deployment utilities
```

## Development

### Prerequisites
- Scarb 2.x
- Starknet Foundry
- Node.js 20+
- pnpm/npm

### Contracts

```bash
# Build contracts
cd contracts
scarb build

# Run tests
starknet-foundry test

# Format code
scarb fmt
```

### Frontend

```bash
cd frontend
pnpm install
pnpm dev
```

### SDK

```bash
cd sdk
pnpm install
pnpm build
```

## Deployment

```bash
# Install deployment dependencies
cd scripts && npm install

# Deploy to testnet
STARKNET_PRIVATE_KEY=0x... STARKNET_ADDRESS=0x... \
  node scripts/deploy.js sepolia

# Deploy to mainnet
STARKNET_PRIVATE_KEY=0x... STARKNET_ADDRESS=0x... \
  node scripts/deploy.js mainnet
```

## Contract Specifications

### StarsMint (ARU-SN Token)
- `mint(to, ili)` - ILI-based minting (authorized only)
- `burn(amount)` - Token burning
- `calculate_mint(ili)` - Formula: `amount = ILI × mint_rate / 1e18`

### StarsVault (Reserve Manager)
- `deposit(asset, amount)` - Add assets to reserve
- `withdraw(asset, amount)` - Remove from reserve (governor only)
- `get_nav()` - Get Net Asset Value
- `get_composition()` - Get asset breakdown

### StarsOracle (ILI Aggregator)
- `update_ili(new_value)` - Update ILI-SN
- `get_ili()` - Fetch current ILI
- `get_components()` - Get DEX, bridge, yield components

### StarsCore (Policy Engine)
- `start_epoch()` - Begin new policy epoch
- `execute_policy()` - Execute monetary policy based on ILI
- `get_recommended_policy()` - Get recommended action

### StarsGov (Futarchy Markets)
- `create_market(question, description, resolution_time, bond)` - Create market
- `vote(market_id, support, amount)` - Stake on outcome
- `resolve_market(market_id, outcome)` - Resolve and distribute

## License

MIT
