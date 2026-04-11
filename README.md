# ReliefProof

ReliefProof is a full-stack MVP showing how blockchain-style logging and simple AI rules can improve transparency in disaster relief.

## Folder Structure

- `client` - React frontend (minimal pastel UI)
- `server` - Node.js + Express + MongoDB API
- `contracts` - Solidity contracts for Flow EVM-compatible deployment via Remix

## Features Included

- JWT auth with roles: Donor, Beneficiary, Shop
- Donor dashboard:
  - Simulated donation input
  - Donation-to-token conversion
  - Allocation tracking and history
- Beneficiary dashboard:
  - QR-based beneficiary ID generation (on signup)
  - Token balance and history
- Shop dashboard:
  - Simulated QR scan via beneficiary ID input
  - Token redemption and purchase logs
- Shared logs feed for transparency
- Rule-based AI:
  - Priority scoring using need level + recent allocations
  - Fraud flags for repeated/unusual redemptions

## Backend Setup

1. `cd server`
2. `npm install`
3. Copy `.env.example` to `.env` and fill values.
4. Start MongoDB locally.
5. `npm run dev`

Server runs on `http://localhost:5000`.

## Frontend Setup

1. Open a new terminal and `cd client`
2. `npm install`
3. `npm run dev`

Client runs on `http://localhost:5173`.

## Smart Contracts (Hardhat + Flow EVM Testnet)

Deploy these contracts with Hardhat:

- `contracts/ReliefAidToken.sol`
- `contracts/BeneficiaryRegistry.sol`
- `contracts/ReliefTransactionLogger.sol`

### Setup

1. `cp .env.example .env`
2. Fill `FLOW_EVM_TESTNET_PRIVATE_KEY` in `.env`
3. `npm install`
4. `npm run compile:contracts`
5. `npm run deploy:flow:testnet`

All contracts are intentionally simple, readable, and event-driven for auditability.
