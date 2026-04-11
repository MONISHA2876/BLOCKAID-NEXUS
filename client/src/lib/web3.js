import { BrowserProvider, Contract, formatUnits, parseUnits } from "ethers";
import { DEPLOYED_CONTRACTS, FLOW_EVM_TESTNET, RELIEF_AID_TOKEN_ABI, RELIEF_LOGGER_ABI } from "../config/blockchain";

const getEthereum = () => {
  if (typeof window === "undefined" || !window.ethereum) {
    throw new Error("MetaMask not found. Install MetaMask to use blockchain features.");
  }
  return window.ethereum;
};

export const getProvider = () => new BrowserProvider(getEthereum());

export const ensureFlowTestnet = async () => {
  const ethereum = getEthereum();
  const currentChainId = await ethereum.request({ method: "eth_chainId" });
  if (currentChainId === FLOW_EVM_TESTNET.chainIdHex) return;

  try {
    await ethereum.request({
      method: "wallet_switchEthereumChain",
      params: [{ chainId: FLOW_EVM_TESTNET.chainIdHex }]
    });
  } catch (err) {
    if (err?.code !== 4902) throw err;
    await ethereum.request({
      method: "wallet_addEthereumChain",
      params: [FLOW_EVM_TESTNET]
    });
  }
};

export const connectWallet = async () => {
  const ethereum = getEthereum();
  await ensureFlowTestnet();
  const accounts = await ethereum.request({ method: "eth_requestAccounts" });
  return accounts?.[0] || "";
};

export const getReliefAidTokenContract = async () => {
  const provider = getProvider();
  const signer = await provider.getSigner();
  return new Contract(DEPLOYED_CONTRACTS.ReliefAidToken, RELIEF_AID_TOKEN_ABI, signer);
};

export const getReliefLoggerContract = async () => {
  const provider = getProvider();
  const signer = await provider.getSigner();
  return new Contract(DEPLOYED_CONTRACTS.ReliefTransactionLogger, RELIEF_LOGGER_ABI, signer);
};

export const getOnChainTokenBalance = async (walletAddress) => {
  const token = await getReliefAidTokenContract();
  const balance = await token.balanceOf(walletAddress);
  return Number(formatUnits(balance, 18));
};

export const mintTokens = async (to, amount) => {
  const token = await getReliefAidTokenContract();
  const tx = await token.mint(to, parseUnits(String(amount), 18));
  const receipt = await tx.wait();
  return { hash: tx.hash, receipt };
};

export const burnTokens = async (from, amount) => {
  const token = await getReliefAidTokenContract();
  const tx = await token.burn(from, parseUnits(String(amount), 18));
  const receipt = await tx.wait();
  return { hash: tx.hash, receipt };
};

export const logAidAction = async ({ from, to, amount, actionType, referenceId }) => {
  const logger = await getReliefLoggerContract();
  const tx = await logger.logAction(from, to, parseUnits(String(amount), 18), actionType, referenceId);
  const receipt = await tx.wait();
  return { hash: tx.hash, receipt };
};
