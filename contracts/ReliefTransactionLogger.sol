// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/// @title Relief Transaction Logger
/// @notice Immutable on-chain log for aid movements and redemptions.
contract ReliefTransactionLogger {
    address public owner;

    struct AidRecord {
        uint256 id;
        address from;
        address to;
        uint256 amount;
        string actionType;
        string referenceId;
        uint256 timestamp;
    }

    uint256 public recordCount;
    mapping(uint256 => AidRecord) public records;

    event AidActionLogged(
        uint256 indexed id,
        address indexed from,
        address indexed to,
        uint256 amount,
        string actionType,
        string referenceId,
        uint256 timestamp
    );

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner");
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    function logAction(
        address from,
        address to,
        uint256 amount,
        string calldata actionType,
        string calldata referenceId
    ) external onlyOwner {
        require(amount > 0, "Amount must be positive");
        require(bytes(actionType).length > 0, "Action type required");

        recordCount++;
        records[recordCount] = AidRecord({
            id: recordCount,
            from: from,
            to: to,
            amount: amount,
            actionType: actionType,
            referenceId: referenceId,
            timestamp: block.timestamp
        });

        emit AidActionLogged(recordCount, from, to, amount, actionType, referenceId, block.timestamp);
    }
}
