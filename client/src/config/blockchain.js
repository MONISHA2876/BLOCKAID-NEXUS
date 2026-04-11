export const FLOW_EVM_TESTNET = {
  chainIdHex: "0x221",
  chainIdDecimal: 545,
  chainName: "Flow EVM Testnet",
  rpcUrls: ["https://testnet.evm.nodes.onflow.org"],
  blockExplorerUrls: ["https://evm-testnet.flowscan.io"],
  nativeCurrency: {
    name: "Flow",
    symbol: "FLOW",
    decimals: 18
  }
};

export const DEPLOYED_CONTRACTS = {
  ReliefAidToken: "0xF91De202F59514A500e5cdc83c8517a61E3b0B2D",
  BeneficiaryRegistry: "0x85705eBbcC6021F9E50C0AD610c8092BF63848aC",
  ReliefTransactionLogger: "0x9B452Ab11c2456CC8a4241e4D3624F99d02C7143"
};

export const RELIEF_AID_TOKEN_ABI = [
  "function mint(address to, uint256 amount) external",
  "function burn(address from, uint256 amount) external",
  "function balanceOf(address account) external view returns (uint256)"
];

export const RELIEF_LOGGER_ABI = [
  "function logAction(address from, address to, uint256 amount, string actionType, string referenceId) external"
];
