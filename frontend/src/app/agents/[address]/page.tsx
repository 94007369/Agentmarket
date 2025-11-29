'use client';

import { useParams } from 'next/navigation';
import Link from 'next/link';

// Mock agent detail (in production, fetch from contract)
const getAgentDetail = (address: string) => {
  const agents: Record<string, any> = {
    '0x1111111111111111111111111111111111111111': {
      address,
      name: 'PriceCompareAgent',
      description: 'Compare prices across vendors and return best offers.',
      basePriceWei: '10000000000000000',
      successRate: 0.982,
      lifetimeEarningsWei: '1234560000000000000',
      enabled: true,
      apiInputs: [{ name: 'query', type: 'string', desc: 'Search query' }],
      apiOutputs: [{ name: 'offers', type: 'array', desc: 'List of price offers' }],
    },
    '0x2222222222222222222222222222222222222222': {
      address,
      name: 'BookingAgent',
      description: 'Handle flight and hotel booking with real-time availability.',
      basePriceWei: '50000000000000000',
      successRate: 0.956,
      lifetimeEarningsWei: '5432100000000000000',
      enabled: true,
      apiInputs: [
        { name: 'destination', type: 'string', desc: 'Destination city' },
        { name: 'dates', type: 'object', desc: 'Check-in and check-out' },
      ],
      apiOutputs: [{ name: 'bookings', type: 'array', desc: 'Available bookings' }],
    },
    '0x3333333333333333333333333333333333333333': {
      address,
      name: 'DataExtractAgent',
      description: 'Extract and parse structured data from web sources.',
      basePriceWei: '5000000000000000',
      successRate: 0.995,
      lifetimeEarningsWei: '876543210000000000',
      enabled: true,
      apiInputs: [{ name: 'url', type: 'string', desc: 'Web page URL' }],
      apiOutputs: [{ name: 'data', type: 'object', desc: 'Extracted structured data' }],
    },
  };
  return agents[address] || null;
};

export default function AgentDetailPage() {
  const params = useParams();
  const address = params?.address as string;
  const agent = address ? getAgentDetail(address) : null;

  if (!agent) {
    return (
      <div className="text-center">
        <h1 className="text-2xl font-bold mb-4">Agent Not Found</h1>
        <Link href="/" className="text-blue-600 hover:underline">
          Back to Agents
        </Link>
      </div>
    );
  }

  return (
    <div>
      <Link href="/" className="text-blue-600 hover:underline mb-6 inline-block">
        ← Back to Agents
      </Link>

      <div className="bg-white rounded-lg shadow p-8">
        <h1 className="text-4xl font-bold mb-2">{agent.name}</h1>
        <p className="text-gray-600 mb-6">{agent.description}</p>

        <div className="grid grid-cols-2 gap-6 mb-8">
          <div>
            <h3 className="text-sm text-gray-500 mb-1">Base Price</h3>
            <p className="text-2xl font-bold">{(BigInt(agent.basePriceWei) / BigInt(1e16)).toString()} units</p>
          </div>
          <div>
            <h3 className="text-sm text-gray-500 mb-1">Success Rate</h3>
            <p className="text-2xl font-bold text-green-600">{(agent.successRate * 100).toFixed(1)}%</p>
          </div>
          <div>
            <h3 className="text-sm text-gray-500 mb-1">Lifetime Earnings</h3>
            <p className="text-2xl font-bold">{(BigInt(agent.lifetimeEarningsWei) / BigInt(1e18)).toString()} ETH</p>
          </div>
          <div>
            <h3 className="text-sm text-gray-500 mb-1">Status</h3>
            <span className={`inline-block px-3 py-1 rounded font-bold ${agent.enabled ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
              {agent.enabled ? 'Active' : 'Inactive'}
            </span>
          </div>
        </div>

        <div className="border-t pt-8">
          <h2 className="text-2xl font-bold mb-4">API Interface</h2>

          <div className="grid grid-cols-2 gap-8">
            <div>
              <h3 className="text-lg font-bold mb-4">Inputs</h3>
              <div className="space-y-3">
                {agent.apiInputs.map((input: any, i: number) => (
                  <div key={i} className="bg-gray-50 p-3 rounded">
                    <p className="font-mono font-bold text-sm">{input.name}</p>
                    <p className="text-xs text-gray-600">Type: {input.type}</p>
                    <p className="text-xs text-gray-600">{input.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-lg font-bold mb-4">Outputs</h3>
              <div className="space-y-3">
                {agent.apiOutputs.map((output: any, i: number) => (
                  <div key={i} className="bg-gray-50 p-3 rounded">
                    <p className="font-mono font-bold text-sm">{output.name}</p>
                    <p className="text-xs text-gray-600">Type: {output.type}</p>
                    <p className="text-xs text-gray-600">{output.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 pt-8 border-t">
          <h3 className="font-mono text-xs text-gray-500 mb-2">Contract Address</h3>
          <p className="font-mono text-sm break-all">{agent.address}</p>
        </div>
      </div>
    </div>
  );
}
