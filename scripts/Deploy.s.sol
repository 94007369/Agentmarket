// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "forge-std/Script.sol";
import "../contracts/AgentRegistry.sol";
import "../contracts/PaymentSplitter.sol";
import "../contracts/Escrow.sol";
import "../contracts/TaskManager.sol";

contract Deploy is Script {
    function run() public {
        uint256 deployerKey = vm.envUint("PRIVATE_KEY");
        vm.startBroadcast(deployerKey);

        // 1. Deploy AgentRegistry
        AgentRegistry registry = new AgentRegistry();
        console.log("AgentRegistry deployed at:", address(registry));

        // 2. Deploy PaymentSplitter
        PaymentSplitter splitter = new PaymentSplitter();
        console.log("PaymentSplitter deployed at:", address(splitter));

        // 3. Deploy Escrow (需要 PaymentSplitter 地址)
        Escrow escrow = new Escrow(address(splitter));
        console.log("Escrow deployed at:", address(escrow));

        // 4. Deploy TaskManager (需要 Escrow 和 Registry 地址)
        TaskManager taskManager = new TaskManager(address(escrow), address(registry));
        console.log("TaskManager deployed at:", address(taskManager));

        // 设置 orchestrator（部署者本身）
        escrow.setOrchestrator(msg.sender, true);
        console.log("Orchestrator authorized:", msg.sender);

        // 输出所有地址（便于复制到 .env）
        console.log("\n=== DEPLOYMENT SUMMARY ===");
        console.log("ESCROW_ADDR=", address(escrow));
        console.log("REGISTRY_ADDR=", address(registry));
        console.log("TASKMANAGER_ADDR=", address(taskManager));
        console.log("SPLITTER_ADDR=", address(splitter));
        console.log("DEPLOYER_ADDR=", msg.sender);

        vm.stopBroadcast();
    }
}
