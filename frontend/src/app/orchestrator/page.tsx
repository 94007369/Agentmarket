'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function OrchestratorPage() {
  const [taskInput, setTaskInput] = useState('');
  const [taskId, setTaskId] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState('');

  const handleCreateTask = async () => {
    setIsLoading(true);
    setError('');
    setResult(null);

    try {
      // In production: call backend Main Agent API or invoke contract directly
      // Example: POST /api/orchestrator/create-task with taskInput
      // The orchestrator would:
      // 1. Parse user request (taskInput)
      // 2. Search AgentRegistry for suitable agents
      // 3. Lock funds in Escrow
      // 4. Dispatch to agents
      // 5. Aggregate results
      // 6. Settle via x402

      // Mock response for demo
      const mockTaskId = '0x' + Math.random().toString(16).substring(2, 66);
      const mockResult = {
        taskId: mockTaskId,
        input: taskInput,
        selectedAgents: ['PriceCompareAgent', 'DataExtractAgent'],
        status: 'completed',
        aggregatedOutput: `Processed request: "${taskInput}". Found 3 best offers. Task settled via x402.`,
        settlementDetails: {
          totalAmount: '0.02 ETH',
          agentPayouts: [
            { agent: 'PriceCompareAgent', amount: '0.012 ETH' },
            { agent: 'DataExtractAgent', amount: '0.008 ETH' },
          ],
          txHash: '0x' + Math.random().toString(16).substring(2, 66),
        },
      };

      setTaskId(mockTaskId);
      setResult(mockResult);
    } catch (e) {
      setError(`Error: ${e instanceof Error ? e.message : 'Unknown error'}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Main Agent Orchestrator</h1>
      <p className="text-gray-600 mb-6">
        Submit high-level tasks. The orchestrator will decompose, select agents, lock funds, and settle via x402.
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Task Input */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-2xl font-bold mb-4">Create Task</h2>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-bold mb-2">Task Description</label>
              <textarea
                value={taskInput}
                onChange={(e) => setTaskInput(e.target.value)}
                placeholder="E.g., 'Book a 3-day trip to Tokyo within 2000 USD'"
                className="w-full h-32 border rounded px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <button
              onClick={handleCreateTask}
              disabled={isLoading || !taskInput.trim()}
              className="w-full bg-blue-600 text-white py-2 rounded font-bold hover:bg-blue-700 disabled:bg-gray-400 transition"
            >
              {isLoading ? 'Processing...' : 'Submit Task'}
            </button>

            {error && <div className="bg-red-100 border border-red-400 text-red-800 px-4 py-2 rounded text-sm">{error}</div>}
          </div>
        </div>

        {/* Result / Status */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-2xl font-bold mb-4">Task Result</h2>

          {result ? (
            <div className="space-y-4">
              <div>
                <h3 className="text-sm text-gray-500 mb-1">Task ID</h3>
                <p className="font-mono text-xs break-all">{result.taskId}</p>
              </div>

              <div>
                <h3 className="text-sm text-gray-500 mb-1">Status</h3>
                <span className="inline-block px-3 py-1 bg-green-100 text-green-800 rounded font-bold text-sm">
                  {result.status}
                </span>
              </div>

              <div>
                <h3 className="text-sm text-gray-500 mb-1">Selected Agents</h3>
                <ul className="list-disc pl-5 text-sm">
                  {result.selectedAgents.map((agent: string, i: number) => (
                    <li key={i}>{agent}</li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-sm text-gray-500 mb-1">Aggregated Output</h3>
                <p className="text-sm bg-gray-50 p-3 rounded">{result.aggregatedOutput}</p>
              </div>

              <div className="border-t pt-4">
                <h3 className="text-sm font-bold mb-2">x402 Settlement</h3>
                <div className="space-y-2 text-sm">
                  <p>
                    <span className="text-gray-500">Total Amount:</span> {result.settlementDetails.totalAmount}
                  </p>
                  <div className="bg-gray-50 p-3 rounded">
                    {result.settlementDetails.agentPayouts.map((payout: any, i: number) => (
                      <p key={i}>
                        {payout.agent}: <span className="font-bold">{payout.amount}</span>
                      </p>
                    ))}
                  </div>
                  <p className="text-xs text-gray-600">
                    TX: <span className="font-mono">{result.settlementDetails.txHash}</span>
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-gray-500">Submit a task to see results and settlement details.</p>
          )}
        </div>
      </div>

      {/* Info Section */}
      <div className="bg-blue-50 rounded-lg p-6 mt-8">
        <h3 className="font-bold mb-3">How It Works</h3>
        <ol className="list-decimal pl-5 space-y-2 text-sm text-gray-700">
          <li>You submit a high-level task description.</li>
          <li>The Main Agent parses your request and searches the Agent Marketplace for suitable Specialized Agents.</li>
          <li>User funds are locked in an Escrow contract.</li>
          <li>Tasks are dispatched to selected agents.</li>
          <li>Agents submit results; the Main Agent aggregates outputs.</li>
          <li>Upon confirmation, an x402 payment is triggered.</li>
          <li>Funds are settled to agents via PaymentSplitter (gas-efficient batching).</li>
          <li>All agent earnings are recorded in AgentRegistry (public reputation metric).</li>
        </ol>
      </div>
    </div>
  );
}
