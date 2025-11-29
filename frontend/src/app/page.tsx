'use client';

import React, { useState, useEffect } from 'react';
import {
  Cpu,
  Search,
  Wallet,
  CheckCircle,
  Clock,
  Zap,
  Database,
  Code,
  ArrowRight,
  ShieldCheck,
  Globe,
  Coins,
  Terminal,
  Play,
} from 'lucide-react';
import { ethers } from 'ethers';

type Agent = {
  id: number;
  name: string;
  description: string;
  price: number;
  earnings: number;
  category: 'Data' | 'Booking' | 'Analysis' | 'Utility';
  latency: number;
};

type TaskStep = {
  id: number;
  description: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  assignedAgent?: Agent;
  result?: string;
  txHash?: string;
};

const INITIAL_AGENTS: Agent[] = [
  {
    id: 101,
    name: 'PriceScout Pro',
    description: 'Global flight & hotel price comparison engine.',
    price: 0.0001,
    earnings: 0.05,
    category: 'Data',
    latency: 45,
  },
  {
    id: 102,
    name: 'SecureBook Bot',
    description: 'Executes bookings via API with x402 verification.',
    price: 0.0002,
    earnings: 0.08,
    category: 'Booking',
    latency: 120,
  },
  {
    id: 103,
    name: 'VisaCheck AI',
    description: 'Real-time visa requirement analysis for any passport.',
    price: 0.00005,
    earnings: 0.02,
    category: 'Analysis',
    latency: 30,
  },
  {
    id: 104,
    name: 'ExtractX',
    description: 'High-performance web scraper for structured data.',
    price: 0.00015,
    earnings: 0.12,
    category: 'Utility',
    latency: 80,
  },
];

export default function AgentMarketplace() {
  const [activeTab, setActiveTab] = useState<'market' | 'developer' | 'chat'>('market');
  const [agents, setAgents] = useState<Agent[]>(INITIAL_AGENTS);

  const [userBalance, setUserBalance] = useState(100.0);
  const [inputTask, setInputTask] = useState('');
  const [currentTaskSteps, setCurrentTaskSteps] = useState<TaskStep[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [escrowLocked, setEscrowLocked] = useState(0);
  const [logs, setLogs] = useState<string[]>([]);

  const [newAgent, setNewAgent] = useState({ name: '', price: '', description: '' });

  const log = (msg: string) =>
    setLogs((prev) => [`[${new Date().toLocaleTimeString()}] ${msg}`, ...prev]);

  // 从链上读取钱包余额
  useEffect(() => {
    const fetchBalance = async () => {
      try {
        const rpcUrl = process.env.NEXT_PUBLIC_RPC_URL || 'https://testnet-rpc.monad.xyz';
        const provider = new ethers.JsonRpcProvider(rpcUrl);
        
        // 使用环境变量中的钱包地址，或从 localStorage 读取，或从钱包连接库获取
        // 这里简化：使用硬编码的演示地址（你需要改成你的实际地址）
        const demoAddress = process.env.NEXT_PUBLIC_DEMO_WALLET_ADDRESS || 
          '0xf39fd6e51aad88f6f4ce6ab8827279cfffb92266'; // anvil 默认账户

        const balance = await provider.getBalance(demoAddress);
        const balanceInMon = parseFloat(ethers.formatUnits(balance, 18));
        setUserBalance(balanceInMon);
        log(`Fetched wallet balance: ${balanceInMon.toFixed(6)} MON from ${demoAddress}`);
      } catch (error) {
        console.error('Failed to fetch balance:', error);
        // Fallback to mock balance
        setUserBalance(100.0);
      }
    };

    fetchBalance();
    // 每 10 秒刷新一次余额
    const interval = setInterval(fetchBalance, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleRegisterAgent = () => {
    if (!newAgent.name || !newAgent.price) return;
    const agent: Agent = {
      id: Math.floor(Math.random() * 1000) + 200,
      name: newAgent.name,
      description: newAgent.description || 'Custom specialized agent',
      price: parseFloat(newAgent.price),
      earnings: 0,
      category: 'Utility',
      latency: Math.floor(Math.random() * 100) + 20,
    };
    setAgents([...agents, agent]);
    log(`Contract Interaction: registerAgent("${agent.name}", ${agent.price} MON) confirmed on Monad.`);
    setNewAgent({ name: '', price: '', description: '' });
    setActiveTab('market');
  };

  const simulateMainAgentWorkflow = async () => {
    if (!inputTask) return;
    setIsProcessing(true);
    setLogs([]);
    setCurrentTaskSteps([]);

    log(`User Input: "${inputTask}"`);
    log('Main Agent: Analyzing intent...');

    await new Promise((r) => setTimeout(r, 800));

    const steps: TaskStep[] = [
      { id: 1, description: 'Scan travel sites for prices < 3000 CNY', status: 'pending' },
      { id: 2, description: 'Verify visa requirements for destination', status: 'pending' },
      { id: 3, description: 'Execute booking transaction', status: 'pending' },
    ];
    setCurrentTaskSteps(steps);
    log(`Decomposed into ${steps.length} sub-tasks.`);

    await new Promise((r) => setTimeout(r, 800));
    const estimatedCost = 0.0005;
    setUserBalance((prev) => prev - estimatedCost);
    setEscrowLocked(estimatedCost);
    log(`x402 Protocol: createTask() call. Locked ${estimatedCost} MON in Escrow Contract.`);

    const updatedSteps = [...steps];

    for (let i = 0; i < updatedSteps.length; i++) {
      const step = updatedSteps[i];

      log(`Main Agent: Searching registry for step ${step.id}...`);
      await new Promise((r) => setTimeout(r, 600));

      const categoryMap: Record<number, string> = { 1: 'Data', 2: 'Analysis', 3: 'Booking' };
      const matchedAgent = agents.find((a) => a.category === categoryMap[step.id]) || agents[0];

      updatedSteps[i] = { ...step, status: 'processing', assignedAgent: matchedAgent };
      setCurrentTaskSteps([...updatedSteps]);

      log(`Dispatched to Agent: ${matchedAgent.name} (Price: ${matchedAgent.price} MON)`);

      await new Promise((r) => setTimeout(r, 1000));

      updatedSteps[i] = {
        ...step,
        status: 'completed',
        assignedAgent: matchedAgent,
        txHash: '0x' + Math.random().toString(16).substr(2, 40),
        result: 'Success',
      };
      setCurrentTaskSteps([...updatedSteps]);

      setEscrowLocked((prev) => parseFloat((prev - matchedAgent.price).toFixed(2)));

      setAgents((prevAgents) =>
        prevAgents.map((a) =>
          a.id === matchedAgent.id ? { ...a, earnings: a.earnings + matchedAgent.price } : a
        )
      );

      log(`Contract Event: TaskSettled(taskId, agentId=${matchedAgent.id}, amount=${matchedAgent.price})`);
    }

    log('All subtasks completed. Aggregating results...');
    await new Promise((r) => setTimeout(r, 500));
    log('Refund: Returning remaining dust ' + escrowLocked.toFixed(2) + ' MON to user.');
    setUserBalance((prev) => prev + escrowLocked);
    setEscrowLocked(0);
    setIsProcessing(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans flex flex-col md:flex-row">
      {/* Sidebar Navigation */}
      <div className="w-full md:w-64 bg-slate-900 text-white p-6 flex flex-col shadow-xl z-10">
        <div className="flex items-center gap-3 mb-10">
          <div className="p-2 bg-purple-500 rounded-lg">
            <Cpu size={24} className="text-white" />
          </div>
          <div>
            <h1 className="font-bold text-lg leading-tight">Monad Agent</h1>
            <p className="text-xs text-purple-300">Marketplace</p>
          </div>
        </div>

        <nav className="flex-1 space-y-2">
          <button
            onClick={() => setActiveTab('market')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
              activeTab === 'market' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:bg-slate-800'
            }`}
          >
            <Search size={18} /> Market (Taobao)
          </button>
          <button
            onClick={() => setActiveTab('chat')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
              activeTab === 'chat' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:bg-slate-800'
            }`}
          >
            <Play size={18} /> Run Task
          </button>
          <button
            onClick={() => setActiveTab('developer')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
              activeTab === 'developer' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:bg-slate-800'
            }`}
          >
            <Code size={18} /> Developer
          </button>
        </nav>

        <div className="mt-auto pt-6 border-t border-slate-700">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-slate-400">Wallet Balance</span>
            <span className="text-xs font-mono text-emerald-400">Monad Testnet</span>
          </div>
          <div className="flex items-center gap-2 text-xl font-bold">
            <Wallet size={20} className="text-purple-400" />
            {userBalance.toFixed(2)} <span className="text-sm font-normal text-slate-400">MON</span>
          </div>
          {escrowLocked > 0 && (
            <div className="mt-2 text-xs text-yellow-500 flex items-center gap-1">
              <ShieldCheck size={12} /> {escrowLocked.toFixed(2)} MON Locked
            </div>
          )}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-8">
          <h2 className="text-xl font-semibold text-gray-800">
            {activeTab === 'market' && 'Agent Discovery Protocol'}
            {activeTab === 'chat' && 'Main Agent Orchestrator'}
            {activeTab === 'developer' && 'Registry Management'}
          </h2>
          <div className="flex items-center gap-4 text-sm text-gray-500">
            <div className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
              TPS: 9,842
            </div>
            <div className="flex items-center gap-1">
              <Zap size={14} />
              Finality: 1s
            </div>
          </div>
        </header>

        {/* Dynamic View */}
        <main className="flex-1 overflow-auto p-8 bg-slate-50">
          {/* MARKETPLACE */}
          {activeTab === 'market' && (
            <div className="space-y-6">
              <div className="flex gap-4 mb-6">
                <input
                  type="text"
                  placeholder="Search agents (e.g. 'Data', 'Booking')"
                  className="flex-1 p-3 border rounded-lg shadow-sm focus:ring-2 focus:ring-purple-500 outline-none"
                />
                <button className="bg-purple-600 text-white px-6 rounded-lg font-medium">Filter</button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {agents.sort((a, b) => b.earnings - a.earnings).map((agent) => (
                  <div
                    key={agent.id}
                    className="bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow p-5 flex flex-col"
                  >
                    <div className="flex justify-between items-start mb-3">
                      <div
                        className={`p-2 rounded-lg ${
                          agent.category === 'Booking'
                            ? 'bg-blue-100 text-blue-600'
                            : 'bg-orange-100 text-orange-600'
                        }`}
                      >
                        {agent.category === 'Booking' ? (
                          <Globe size={20} />
                        ) : (
                          <Database size={20} />
                        )}
                      </div>
                      <span className="bg-slate-100 text-slate-600 text-xs px-2 py-1 rounded-full font-mono">
                        ID: {agent.id}
                      </span>
                    </div>

                    <h3 className="font-bold text-lg text-gray-800">{agent.name}</h3>
                    <p className="text-sm text-gray-500 mt-1 flex-1">{agent.description}</p>

                    <div className="mt-4 pt-4 border-t border-gray-50 flex items-center justify-between">
                      <div className="flex flex-col">
                        <span className="text-xs text-gray-400">Price / Call</span>
                        <span className="font-bold text-purple-600">{agent.price} MON</span>
                      </div>
                      <div className="flex flex-col text-right">
                        <span className="text-xs text-gray-400">Total Earned</span>
                        <span className="font-bold text-emerald-600 flex items-center justify-end gap-1">
                          <Coins size={14} /> {agent.earnings.toFixed(1)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TASK ORCHESTRATION */}
          {activeTab === 'chat' && (
            <div className="flex flex-col lg:flex-row h-full gap-6">
              <div className="flex-1 flex flex-col gap-4">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 flex-1 flex flex-col">
                  <h3 className="font-semibold text-gray-700 mb-4 flex items-center gap-2">
                    <Terminal size={18} /> Task Input
                  </h3>

                  {!isProcessing && currentTaskSteps.length === 0 ? (
                    <div className="flex-1 flex flex-col justify-center items-center text-center p-8 border-2 border-dashed border-gray-200 rounded-lg bg-gray-50">
                      <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center text-purple-600 mb-4">
                        <Cpu size={32} />
                      </div>
                      <h4 className="font-bold text-gray-700">Ready to Orchestrate</h4>
                      <p className="text-gray-500 max-w-sm mt-2">
                        Describe a complex goal. The Main Agent will decompose it, hire specialized agents, and settle
                        payments on-chain.
                      </p>
                    </div>
                  ) : (
                    <div className="flex-1 overflow-auto space-y-4 pr-2">
                      {currentTaskSteps.map((step) => (
                        <div
                          key={step.id}
                          className={`p-4 rounded-lg border flex items-start gap-4 transition-all ${
                            step.status === 'completed'
                              ? 'bg-green-50 border-green-200'
                              : step.status === 'processing'
                              ? 'bg-blue-50 border-blue-200'
                              : 'bg-gray-50 border-gray-200 opacity-60'
                          }`}
                        >
                          <div className="mt-1">
                            {step.status === 'completed' && (
                              <CheckCircle className="text-green-500" size={20} />
                            )}
                            {step.status === 'processing' && (
                              <Clock className="text-blue-500 animate-spin" size={20} />
                            )}
                            {step.status === 'pending' && (
                              <div className="w-5 h-5 rounded-full border-2 border-gray-300" />
                            )}
                          </div>
                          <div className="flex-1">
                            <h5 className="font-medium text-gray-900">{step.description}</h5>
                            {step.assignedAgent && (
                              <div className="mt-2 text-sm flex items-center gap-2 text-gray-600 bg-white/50 p-2 rounded">
                                <span className="font-bold text-purple-700">{step.assignedAgent.name}</span>
                                <span>hired for {step.assignedAgent.price} MON</span>
                              </div>
                            )}
                            {step.txHash && (
                              <div className="mt-1 text-xs font-mono text-gray-400">
                                Tx: {step.txHash.substring(0, 12)}...
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="mt-4 pt-4 border-t border-gray-100">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={inputTask}
                        onChange={(e) => setInputTask(e.target.value)}
                        placeholder="e.g. 'Book a full trip within 3000 CNY including visa check'"
                        disabled={isProcessing}
                        className="flex-1 p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
                      />
                      <button
                        onClick={simulateMainAgentWorkflow}
                        disabled={isProcessing || !inputTask}
                        className={`px-6 py-3 rounded-lg font-bold text-white flex items-center gap-2 ${
                          isProcessing ? 'bg-gray-400' : 'bg-purple-600 hover:bg-purple-700'
                        }`}
                      >
                        {isProcessing ? 'Running...' : 'Execute'} <ArrowRight size={18} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Chain Logs */}
              <div className="w-full lg:w-80 bg-slate-900 rounded-xl p-4 flex flex-col font-mono text-xs overflow-hidden shadow-lg">
                <h4 className="text-slate-400 mb-3 flex items-center gap-2 uppercase tracking-wider text-[10px] font-bold">
                  <Terminal size={12} /> System Logs & Chain Events
                </h4>
                <div className="flex-1 overflow-auto space-y-2 text-slate-300">
                  {logs.length === 0 && <span className="text-slate-600 italic">No activity yet...</span>}
                  {logs.map((log, i) => (
                    <div key={i} className="border-l-2 border-purple-500 pl-2 py-1">
                      {log}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* DEVELOPER */}
          {activeTab === 'developer' && (
            <div className="max-w-2xl mx-auto bg-white p-8 rounded-xl shadow-sm border border-gray-200">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">Deploy New Agent</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Agent Name</label>
                  <input
                    type="text"
                    value={newAgent.name}
                    onChange={(e) => setNewAgent({ ...newAgent, name: e.target.value })}
                    className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
                    placeholder="e.g. WeatherOracle"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Service Endpoint (API)</label>
                  <div className="flex items-center gap-2 bg-gray-50 p-3 border rounded-lg text-gray-500">
                    <Globe size={16} />
                    <span>https://api.monad.xyz/agent/v1/...</span>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Price per Call (MON)</label>
                  <input
                    type="number"
                    value={newAgent.price}
                    onChange={(e) => setNewAgent({ ...newAgent, price: e.target.value })}
                    className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
                    placeholder="0.05"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <textarea
                    value={newAgent.description}
                    onChange={(e) => setNewAgent({ ...newAgent, description: e.target.value })}
                    className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-purple-500 outline-none h-24"
                    placeholder="Describe inputs and outputs..."
                  ></textarea>
                </div>

                <div className="pt-4">
                  <button
                    onClick={handleRegisterAgent}
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-lg flex justify-center items-center gap-2"
                  >
                    <CheckCircle size={20} /> Register on Monad Registry
                  </button>
                  <p className="text-center text-xs text-gray-400 mt-2">Gas fee: ~0.00001 MON</p>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
