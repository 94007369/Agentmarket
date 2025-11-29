// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "./AgentRegistry.sol";

/// @title TaskManager
/// @notice Manages tasks lifecycle: create tasks, record agent outputs, and coordinate settlement.
contract TaskManager {
    enum TaskState { Created, Dispatched, Completed, Confirmed, Failed }

    struct Task {
        bytes32 id;
        address user;
        uint256 value; // wei locked for this task
        TaskState state;
        address[] agents; // agent contract addresses assigned
        bytes[] results; // result hashes from agents
    }

    mapping(bytes32 => Task) public tasks;
    address public escrow; // Escrow contract
    AgentRegistry public registry;

    event TaskCreated(bytes32 indexed taskId, address indexed user, uint256 value);
    event TaskDispatched(bytes32 indexed taskId, address[] agents);
    event AgentResult(bytes32 indexed taskId, address indexed agent, bytes resultHash);
    event TaskConfirmed(bytes32 indexed taskId);
    event TaskFailed(bytes32 indexed taskId);

    constructor(address escrowAddr, address registryAddr) {
        escrow = escrowAddr;
        registry = AgentRegistry(registryAddr);
    }

    function createTask(bytes32 taskId) external payable {
        require(tasks[taskId].id == 0, "task exists");
        require(msg.value > 0, "need value");
        Task storage t = tasks[taskId];
        t.id = taskId;
        t.user = msg.sender;
        t.value = msg.value;
        t.state = TaskState.Created;
        // Caller should separately call `lockForTask` on escrow, or TaskManager could forward
        emit TaskCreated(taskId, msg.sender, msg.value);
    }

    function dispatch(bytes32 taskId, address[] calldata agents) external {
        Task storage t = tasks[taskId];
        require(t.id != 0, "no task");
        require(t.state == TaskState.Created, "bad state");
        t.agents = agents;
        t.state = TaskState.Dispatched;
        emit TaskDispatched(taskId, agents);
    }

    /// Called by specialized agent to submit result hash
    function submitResult(bytes32 taskId, bytes calldata resultHash) external {
        Task storage t = tasks[taskId];
        require(t.id != 0, "no task");
        require(t.state == TaskState.Dispatched, "not dispatched");
        // record
        t.results.push(resultHash);
        emit AgentResult(taskId, msg.sender, resultHash);
    }

    /// Confirm by user -> triggers Escrow.settle via off-chain orchestrator or direct call
    function confirmTask(bytes32 taskId) external {
        Task storage t = tasks[taskId];
        require(t.id != 0, "no task");
        require(msg.sender == t.user, "only user");
        require(t.state == TaskState.Dispatched || t.state == TaskState.Completed, "bad state");
        t.state = TaskState.Confirmed;
        emit TaskConfirmed(taskId);
    }

    function markFailed(bytes32 taskId) external {
        Task storage t = tasks[taskId];
        require(t.id != 0, "no task");
        t.state = TaskState.Failed;
        emit TaskFailed(taskId);
    }
}
