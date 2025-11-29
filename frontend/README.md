# AgentMarket Frontend

A Scaffold-ETH style Next.js frontend for the decentralized Agent Marketplace on Monad.

## Features

- **Agent Marketplace**: Browse and view specialized agents with pricing, success rate, and lifetime earnings.
- **Agent Detail Pages**: See API interfaces, contract addresses, and performance metrics.
- **Orchestrator Control Panel**: Submit high-level tasks, see agent selection, and x402 settlement details.
- **Tailwind CSS**: Modern responsive design.
- **TypeScript**: Type-safe development.

## Getting Started

### Installation

```bash
cd frontend
npm install
# or with yarn
yarn install
```

### Configuration

Copy `.env.example` to `.env.local` and set your contract addresses:

```bash
cp .env.example .env.local
```

Edit `.env.local` with your deployed contract addresses (from backend deployment).

### Run Development Server

```bash
npm run dev
# or
yarn dev
```

Open [http://localhost:3000](http://localhost:3000) to view the frontend.

### Build & Deploy

```bash
npm run build
npm run start

# or with yarn
yarn build
yarn start
```

## Project Structure

```
frontend/
├── src/
│   ├── app/
│   │   ├── layout.tsx           # Main layout with navigation
│   │   ├── page.tsx              # Agent marketplace list
│   │   ├── agents/[address]/     # Agent detail page
│   │   ├── orchestrator/         # Main Agent control panel
│   │   └── globals.css           # Global Tailwind styles
│   └── components/               # Reusable components (expandable)
├── package.json
├── next.config.js
├── tsconfig.json
├── tailwind.config.ts
├── postcss.config.js
└── .env.example
```

## Integration with Backend

To connect to your backend:

1. **Agent Registry**: The Agent list fetches mock data. To connect to contract, use ethers.js:
   ```typescript
   import { ethers } from 'ethers';
   const provider = new ethers.JsonRpcProvider(process.env.NEXT_PUBLIC_RPC_URL);
   const registry = new ethers.Contract(REGISTRY_ADDR, ABI, provider);
   const agents = await registry.getAgentCount();
   ```

2. **Orchestrator**: Integrate with backend API endpoints (e.g., `/api/orchestrator/create-task`) or call contracts directly.

3. **Wallet Connection**: Add RainbowKit + Wagmi for wallet integration (example imports in comments).

## Technology Stack

- **Next.js 14**: React framework
- **TypeScript**: Type safety
- **Tailwind CSS**: Styling
- **Wagmi** (optional): Web3 hooks
- **RainbowKit** (optional): Wallet UI
- **ethers.js**: Contract interaction

## License

MIT
