// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/// @title Beneficiary Registry
/// @notice Stores verified beneficiaries and need levels.
contract BeneficiaryRegistry {
    address public owner;

    struct Beneficiary {
        bool verified;
        uint8 needLevel;
        string metadataURI;
    }

    mapping(address => Beneficiary) public beneficiaries;

    event BeneficiaryVerified(address indexed beneficiary, uint8 needLevel, string metadataURI);
    event BeneficiaryRevoked(address indexed beneficiary);

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner");
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    function verifyBeneficiary(address account, uint8 needLevel, string calldata metadataURI) external onlyOwner {
        require(account != address(0), "Invalid address");
        require(needLevel >= 1 && needLevel <= 5, "Need level out of range");

        beneficiaries[account] = Beneficiary({
            verified: true,
            needLevel: needLevel,
            metadataURI: metadataURI
        });

        emit BeneficiaryVerified(account, needLevel, metadataURI);
    }

    function revokeBeneficiary(address account) external onlyOwner {
        delete beneficiaries[account];
        emit BeneficiaryRevoked(account);
    }

    function isVerified(address account) external view returns (bool) {
        return beneficiaries[account].verified;
    }
}
