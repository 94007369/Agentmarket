import { ethers } from "ethers";
import dotenv from "dotenv";
import fs from "fs";
dotenv.config();

// NOTE: This is a demo orchestration script that assumes the contracts are
// already deployed. Fill in deployed addresses below or load from a deployment artifact.

const ESCROW_ADDR = process.env.ESCROW_ADDR || "0xEscrowAddress";
const REGISTRY_ADDR = process.env.REGISTRY_ADDR || "0xRegistryAddress";
const TASKMANAGER_ADDR = process.env.TASKMANAGER_ADDR || "0xTaskManagerAddress";

const RPC = process.env.RPC_URL || "http://localhost:8545";
const provider = new ethers.JsonRpcProvider(RPC);
const orchestrator = new ethers.Wallet(process.env.PRIVATE_KEY || "0x".padEnd(66, "0"), provider);

// Minimal ABIs for the demo (partial)
const AgentRegistryAbi = ["function getAgentCount() view returns (uint256)", "function agents(address) view returns (address owner,string memory metadataURI,uint256 basePriceWei,uint256 successCount,uint256 failureCount,uint256 lifetimeEarningsWei,bool enabled)"];
const EscrowAbi = ["function lockForTask(bytes32) payable", "function settle(bytes32,address[],uint256[])"];
const TaskManagerAbi = ["function createTask(bytes32) payable", "function dispatch(bytes32,address[])", "function submitResult(bytes32,bytes)", "function confirmTask(bytes32)"];

async function main() {
  console.log("Demo: starting orchestration demo");
  const escrow = new ethers.Contract(ESCROW_ADDR, EscrowAbi, orchestrator);
  const taskManager = new ethers.Contract(TASKMANAGER_ADDR, TaskManagerAbi, orchestrator);

  // Simulate creating a high-level user request -> decomposed to one subtask
  const taskId = ethers.keccak256(ethers.toUtf8Bytes("demo-task-" + Date.now()));
  const paymentWei = ethers.parseUnits("0.0005", "ether"); // 0.0005 MON (small fee for demo)

  // 1) Lock funds in escrow (demonstrated via TaskManager.createTask then lockForTask)
  // Create task in TaskManager and forward funds to escrow (for demo, we call both separately)
  const createTx = await orchestrator.sendTransaction({
    to: TASKMANAGER_ADDR,
    data: taskManager.interface.encodeFunctionData("createTask", [taskId]),
    value: paymentWei
  });
  await createTx.wait();
  console.log("Task created on TaskManager", taskId);

  // separately lock funds in escrow (in real system TaskManager would coordinate)
  const lockTx = await orchestrator.sendTransaction({
    to: ESCROW_ADDR,
    data: escrow.interface.encodeFunctionData("lockForTask", [taskId]),
    value: paymentWei
  });
  await lockTx.wait();
  console.log("Funds locked in escrow");

  // 2) Dispatch to selected agents (here stub addresses)
  const agentAddr = process.env.DEMO_AGENT_ADDRESS || "0xAgentAddr000000000000000000000000000000";
  const dispatchTx = await orchestrator.sendTransaction({
    to: TASKMANAGER_ADDR,
    data: taskManager.interface.encodeFunctionData("dispatch", [taskId, [agentAddr]])
  });
  await dispatchTx.wait();
  console.log("Task dispatched to agent", agentAddr);

  // 3) Simulate agent submitting result (would be done by agent's own EOA or contract)
  const resultHash = ethers.keccak256(ethers.toUtf8Bytes("agent-result-demo"));
  const submitTx = await orchestrator.sendTransaction({
    to: TASKMANAGER_ADDR,
    data: taskManager.interface.encodeFunctionData("submitResult", [taskId, resultHash])
  });
  await submitTx.wait();
  console.log("Agent result submitted", resultHash);

  // 4) User confirms task
  const confirmTx = await orchestrator.sendTransaction({
    to: TASKMANAGER_ADDR,
    data: taskManager.interface.encodeFunctionData("confirmTask", [taskId])
  });
  await confirmTx.wait();
  console.log("Task confirmed by user/orchestrator");

  // 5) Orchestrator triggers escrow.settle using x402 primitives -> split equally to agent and developer
  const recipients = [agentAddr, orchestrator.address];
  const shares = [80, 20]; // example: 80% to agent, 20% to orchestrator (or dev fee)
  const settleTx = await orchestrator.sendTransaction({
    to: ESCROW_ADDR,
    data: escrow.interface.encodeFunctionData("settle", [taskId, recipients, shares])
  });
  await settleTx.wait();
  console.log("Escrow settled via x402-style call (split). Demo finished.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
