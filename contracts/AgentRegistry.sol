// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/// @title AgentRegistry
/// @notice Registry for Specialized Agents: metadata, pricing, earnings, and ranking.
contract AgentRegistry {
    struct AgentInfo {
        address owner; // developer
        string metadataURI; // off-chain metadata (description, api schema)
        uint256 basePriceWei; // minimal price per call
        uint256 successCount;
        uint256 failureCount;
        uint256 lifetimeEarningsWei;
        bool enabled;
    }

    mapping(address => AgentInfo) public agents; // agent contract address -> info
    address[] public agentList;

    event AgentRegistered(address indexed agent, address indexed owner, string metadataURI, uint256 basePriceWei);
    event AgentUpdated(address indexed agent);
    event AgentEnabled(address indexed agent, bool enabled);
    event AgentPaid(address indexed agent, uint256 amountWei);

    modifier onlyAgentOwner(address agent) {
        require(agents[agent].owner == msg.sender, "not agent owner");
        _;
    }

    function registerAgent(address agentAddr, string calldata metadataURI, uint256 basePriceWei) external {
        require(agentAddr != address(0), "zero agent");
        require(agents[agentAddr].owner == address(0), "already registered");
        agents[agentAddr] = AgentInfo({
            owner: msg.sender,
            metadataURI: metadataURI,
            basePriceWei: basePriceWei,
            successCount: 0,
            failureCount: 0,
            lifetimeEarningsWei: 0,
            enabled: true
        });
        agentList.push(agentAddr);
        emit AgentRegistered(agentAddr, msg.sender, metadataURI, basePriceWei);
    }

    function updateMetadata(address agentAddr, string calldata metadataURI) external onlyAgentOwner(agentAddr) {
        agents[agentAddr].metadataURI = metadataURI;
        emit AgentUpdated(agentAddr);
    }

    function setEnabled(address agentAddr, bool enabled) external onlyAgentOwner(agentAddr) {
        agents[agentAddr].enabled = enabled;
        emit AgentEnabled(agentAddr, enabled);
    }

    // Called by TaskManager/Escrow after payment to update earnings and success/failure
    function notifyResult(address agentAddr, bool success, uint256 amountWei) external {
        // trust model: callers must be TaskManager or other authorized contract (omitted for brevity)
        if (success) {
            agents[agentAddr].successCount += 1;
            agents[agentAddr].lifetimeEarningsWei += amountWei;
            emit AgentPaid(agentAddr, amountWei);
        } else {
            agents[agentAddr].failureCount += 1;
        }
    }

    function getAgentCount() external view returns (uint256) {
        return agentList.length;
    }
}
