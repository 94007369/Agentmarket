// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/// @title PaymentSplitter
/// @notice Minimal payment splitter used by Escrow to distribute settled funds.
contract PaymentSplitter {
    event PaymentReleased(address indexed to, uint256 amount);

    // Distribute `amount` to recipients according to `shares` array.
    // `recipients` and `shares` must be equal length and sum(shares)>0.
    function splitPayments(address[] calldata recipients, uint256[] calldata shares) external payable {
        require(recipients.length == shares.length, "len mismatch");
        uint256 totalShares = 0;
        for (uint256 i = 0; i < shares.length; i++) {
            totalShares += shares[i];
        }
        require(totalShares > 0, "zero shares");
        uint256 amount = msg.value;
        for (uint256 i = 0; i < recipients.length; i++) {
            uint256 pay = (amount * shares[i]) / totalShares;
            if (pay > 0) {
                (bool ok, ) = recipients[i].call{value: pay}("");
                require(ok, "transfer failed");
                emit PaymentReleased(recipients[i], pay);
            }
        }
    }
}
