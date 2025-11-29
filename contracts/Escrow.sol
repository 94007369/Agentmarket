// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "./PaymentSplitter.sol";

/// @title Escrow (x402 compliant primitives)
/// @notice Holds user funds locked for tasks and settles via x402-style settlement messages.
contract Escrow {
    struct LockedFunds {
        address payer;
        uint256 amount;
        bool released;
    }

    address public admin; // deployer
    mapping(bytes32 => LockedFunds) public locks; // taskId -> funds

    // Authorized orchestrators (Main Agents) allowed to submit x402 settlements
    mapping(address => bool) public orchestrator; 

    PaymentSplitter public splitter;

    event Locked(bytes32 indexed taskId, address indexed payer, uint256 amount);
    event Settled(bytes32 indexed taskId, address indexed by, uint256 amount);
    event Refunded(bytes32 indexed taskId, address indexed to, uint256 amount);

    modifier onlyAdmin() {
        require(msg.sender == admin, "only admin");
        _;
    }

    constructor(address splitterAddr) {
        admin = msg.sender;
        splitter = PaymentSplitter(splitterAddr);
    }

    function setOrchestrator(address addr, bool ok) external onlyAdmin {
        orchestrator[addr] = ok;
    }

    /// @notice Lock funds for a task. The `taskId` must be unique.
    function lockForTask(bytes32 taskId) external payable {
        require(msg.value > 0, "zero value");
        require(locks[taskId].amount == 0, "already locked");
        locks[taskId] = LockedFunds({payer: msg.sender, amount: msg.value, released: false});
        emit Locked(taskId, msg.sender, msg.value);
    }

    /// @notice x402 settlement: must be invoked by an authorized orchestrator.
    /// `recipients` and `shares` are passed and funds are split accordingly.
    function settle(bytes32 taskId, address[] calldata recipients, uint256[] calldata shares) external {
        require(orchestrator[msg.sender], "not authorized orchestrator");
        LockedFunds storage lf = locks[taskId];
        require(lf.amount > 0 && !lf.released, "not locked or already released");
        uint256 amount = lf.amount;
        lf.released = true;
        // call splitter with value
        // forward all funds to splitter which will distribute
        (bool ok, ) = address(splitter).call{value: amount}(abi.encodeWithSelector(splitter.splitPayments.selector, recipients, shares));
        require(ok, "split failed");
        emit Settled(taskId, msg.sender, amount);
    }

    /// @notice Refund to payer (e.g., failed tasks)
    function refund(bytes32 taskId) external {
        LockedFunds storage lf = locks[taskId];
        require(lf.amount > 0 && !lf.released, "not locked or already released");
        require(msg.sender == lf.payer || msg.sender == admin, "not allowed");
        uint256 amount = lf.amount;
        lf.released = true;
        (bool ok, ) = lf.payer.call{value: amount}("");
        require(ok, "refund failed");
        emit Refunded(taskId, lf.payer, amount);
    }

    // allow admin to rescue tiny dust
    function rescue(address to, uint256 amount) external onlyAdmin {
        (bool ok, ) = to.call{value: amount}("");
        require(ok, "rescue failed");
    }

    receive() external payable {}
}
