import { ethers } from "ethers";
import dotenv from "dotenv";
dotenv.config();

const RPC = process.env.RPC_URL || "http://localhost:8545";
const provider = new ethers.JsonRpcProvider(RPC);
const signer = new ethers.Wallet(process.env.PRIVATE_KEY || "0x".padEnd(66, "0"), provider);

const AgentRegistryAbi = [
  "function getAgentCount() view returns (uint256)",
  "function agentList(uint256) view returns (address)",
  "function agents(address) view returns (address owner,string metadataURI,uint256 basePriceWei,uint256 successCount,uint256 failureCount,uint256 lifetimeEarningsWei,bool enabled)"
];

export async function selectAgents(registryAddr, topN) {
  const reg = new ethers.Contract(registryAddr, AgentRegistryAbi, provider);
  const count = Number(await reg.getAgentCount());
  const agents = [];
  for (let i = 0; i < Math.min(count, 1000); i++) {
    try {
      const addr = await reg.agentList(i);
      const info = await reg.agents(addr);
      agents.push({ address: addr, basePriceWei: info.basePriceWei, successCount: Number(info.successCount), failures: Number(info.failureCount), lifetimeEarningsWei: info.lifetimeEarningsWei, enabled: info.enabled });
    } catch (e) {
      // skip
    }
  }
  // simple ranking: enabled and by lifetimeEarnings then successRate
  agents.sort((a, b) => {
    const ae = BigInt(a.lifetimeEarningsWei || 0);
    const be = BigInt(b.lifetimeEarningsWei || 0);
    if (ae !== be) return be > ae ? 1 : -1;
    const asr = a.successCount - a.failures;
    const bsr = b.successCount - b.failures;
    return bsr - asr;
  });
  return agents.slice(0, topN);
}

export async function invokeAgent(agentAddr, payload) {
  // invocation is off-chain or via an agent contract API; here it's a placeholder
  // In practice, this will call the agent's contract or an off-chain endpoint.
  return { success: true, resultHash: ethers.keccak256(ethers.toUtf8Bytes(JSON.stringify(payload))) };
}
