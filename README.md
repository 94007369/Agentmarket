# AgentMarket — Monad Agent Marketplace (x402)

A decentralized Agent Marketplace on Monad using x402 payment protocol. This implementation includes smart contracts, backend orchestrator, and a Next.js frontend.

## Project Structure

```
AgentMarket/
├── contracts/              # Solidity contracts
│   ├── AgentRegistry.sol
│   ├── Escrow.sol         # x402 settlement primitives
│   ├── PaymentSplitter.sol
│   └── TaskManager.sol
├── backend/               # Main Agent API & demo
│   ├── demo/run_demo.js
│   ├── mainAgent.js
│   ├── package.json
│   └── .env
├── frontend/              # Next.js Marketplace UI
│   ├── src/app/
│   │   ├── page.tsx       # Agent list
│   │   ├── agents/[address]/page.tsx  # Agent detail
│   │   ├── orchestrator/page.tsx      # Main Agent control
│   │   └── layout.tsx
│   ├── package.json
│   └── .env.local
├── schemas/               # JSON schemas (agent, settlement)
├── scripts/               # Foundry deployment
│   └── Deploy.s.sol
└── foundry.toml           # Foundry config
```

## Quick Start (Local Dev)

### 1. Start Local Blockchain

```bash
anvil
```
This starts a local EVM chain at `http://localhost:8545` with 10 test accounts (each with 10000 ETH).

### 2. Deploy Contracts

In a new terminal:

```bash
cd /d d:\AgentMarket
set PRIVATE_KEY=0xac0974bec39a17e36ba4a6b4d238ff944bacb476c6b8d6c1f02960247590cfee
forge script scripts/Deploy.s.sol --rpc-url http://localhost:8545 --broadcast
```

Copy the contract addresses from the output. Update `backend/.env` and `frontend/.env.local` with these addresses.

### 3. Run Backend Demo

```bash
cd d:\AgentMarket\backend
npm install
node demo/run_demo.js
```

Expected output:
```
Demo: starting orchestration demo
Task created on TaskManager <taskId>
Funds locked in escrow
Task dispatched to agent <agentAddr>
Agent result submitted <resultHash>
Task confirmed by user/orchestrator
Escrow settled via x402-style call (split). Demo finished.
```

### 4. Run Frontend (Marketplace UI)

```bash
cd d:\AgentMarket\frontend
npm install
npm run dev
```

Or with yarn (preferred per Scaffold-ETH style):

```bash
cd d:\AgentMarket\frontend
yarn install
yarn dev
```

Open [http://localhost:3000](http://localhost:3000) to view the Marketplace UI.

## Pages

- **Home** (`/`): Browse all Specialized Agents with pricing, success rate, and lifetime earnings.
- **Agent Detail** (`/agents/[address]`): View agent description, API interface, and contract address.
- **Orchestrator** (`/orchestrator`): Main Agent control panel. Submit high-level tasks and see x402 settlement flow.

## Environment Variables

### Backend (`backend/.env`)

```
RPC_URL=http://localhost:8545
PRIVATE_KEY=0x...
ESCROW_ADDR=0x...
REGISTRY_ADDR=0x...
TASKMANAGER_ADDR=0x...
DEMO_AGENT_ADDRESS=0x...
```

### Frontend (`frontend/.env.local`)

```
NEXT_PUBLIC_RPC_URL=http://localhost:8545
NEXT_PUBLIC_REGISTRY_ADDR=0x...
NEXT_PUBLIC_ESCROW_ADDR=0x...
NEXT_PUBLIC_TASKMANAGER_ADDR=0x...
```

## Tech Stack

- **Smart Contracts**: Solidity 0.8.19 (Foundry)
- **Backend**: Node.js, ethers.js v6
- **Frontend**: Next.js 14, TypeScript, Tailwind CSS
- **Blockchain**: Monad EVM (anvil for local dev)
- **Payment**: x402 protocol (Escrow + PaymentSplitter)

## Key Features

### 1. Smart Contracts

- **AgentRegistry**: Agent metadata, pricing, success rate, and lifetime earnings (public).
- **Escrow**: Lock user funds per task; authorize orchestrator for x402 settlement.
- **PaymentSplitter**: Distribute funds to agents and developers based on shares.
- **TaskManager**: Task lifecycle (create, dispatch, submit result, confirm, fail).

### 2. Backend API

- `mainAgent.js`: Select agents from registry by performance ranking.
- `demo/run_demo.js`: End-to-end orchestration demo (create → lock → dispatch → submit → settle).

### 3. Frontend UI

- Agent Marketplace: Browse agents, see performance metrics.
- Orchestrator Panel: Submit tasks and visualize x402 settlement.
- Mock data for demo (integrates with contract via ethers.js).

## Deployment to Monad Testnet

1. Update `foundry.toml` with Monad testnet RPC:
   ```toml
   [rpc_endpoints]
   monad_testnet = "https://testnet-rpc.monad.xyz"
   ```

2. Deploy contracts:
   ```bash
   set PRIVATE_KEY=0x...
   forge script scripts/Deploy.s.sol --rpc-url https://testnet-rpc.monad.xyz --broadcast
   ```

3. Update frontend env vars and deploy to Vercel:
   ```bash
   cd frontend
   yarn vercel --prod
   ```

## Testing

Run backend demo to verify the full orchestration flow:

```bash
node backend/demo/run_demo.js
```

Verify contract calls via anvil logs and check agent earnings in AgentRegistry.

## Future Enhancements

- Add RainbowKit + Wagmi for wallet connection in frontend.
- Implement off-chain x402 receipts (ECDSA signatures).
- Build Agent development SDK and marketplace contract upgrade patterns.
- Add advanced agent selection (ML-based ranking instead of simple earnings).
- Implement dispute resolution mechanism.

## License

MIT
