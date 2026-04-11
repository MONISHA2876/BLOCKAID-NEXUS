import { defineConfig } from "hardhat/config";
import hardhatEthers from "@nomicfoundation/hardhat-ethers";
import dotenv from "dotenv";

dotenv.config();

const FLOW_EVM_TESTNET_RPC_URL =
  process.env.FLOW_EVM_TESTNET_RPC_URL || "https://testnet.evm.nodes.onflow.org";
const FLOW_EVM_TESTNET_PRIVATE_KEY = process.env.FLOW_EVM_TESTNET_PRIVATE_KEY || "";

export default defineConfig({
  plugins: [hardhatEthers],
  solidity: "0.8.20",
  networks: {
    flowEvmTestnet: {
      type: "http",
      chainType: "l1",
      chainId: 545,
      url: FLOW_EVM_TESTNET_RPC_URL,
      accounts: FLOW_EVM_TESTNET_PRIVATE_KEY ? [FLOW_EVM_TESTNET_PRIVATE_KEY] : []
    }
  }
});
