import { useMemo, useState } from "react";
import Card from "./Card";
import { DEPLOYED_CONTRACTS, FLOW_EVM_TESTNET } from "../config/blockchain";

const shorten = (address = "") => `${address.slice(0, 6)}...${address.slice(-4)}`;

const WalletPanel = () => {
  const [wallet, setWallet] = useState("");
  const [chainId, setChainId] = useState("");
  const [error, setError] = useState("");
  const [verification, setVerification] = useState("");

  const hasWallet = typeof window !== "undefined" && Boolean(window.ethereum);
  const isCorrectNetwork = chainId === FLOW_EVM_TESTNET.chainIdHex;

  const status = useMemo(() => {
    if (!wallet) return "Wallet not connected";
    if (!isCorrectNetwork) return "Connected wallet is on a different network";
    return "Wallet connected to Flow EVM Testnet";
  }, [wallet, isCorrectNetwork]);

  const connectWallet = async () => {
    setError("");
    if (!hasWallet) {
      setError("No injected wallet found. Install MetaMask or a compatible wallet.");
      return;
    }

    try {
      const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
      const currentChain = await window.ethereum.request({ method: "eth_chainId" });
      setWallet(accounts?.[0] || "");
      setChainId(currentChain || "");
    } catch (err) {
      setError(err?.message || "Wallet connection failed");
    }
  };

  const switchToFlowTestnet = async () => {
    setError("");
    try {
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: FLOW_EVM_TESTNET.chainIdHex }]
      });
      const currentChain = await window.ethereum.request({ method: "eth_chainId" });
      setChainId(currentChain || "");
    } catch (err) {
      if (err?.code === 4902) {
        try {
          await window.ethereum.request({
            method: "wallet_addEthereumChain",
            params: [FLOW_EVM_TESTNET]
          });
          const currentChain = await window.ethereum.request({ method: "eth_chainId" });
          setChainId(currentChain || "");
          return;
        } catch (addErr) {
          setError(addErr?.message || "Unable to add Flow EVM Testnet");
          return;
        }
      }
      setError(err?.message || "Unable to switch network");
    }
  };

  const verifyContractsLive = async () => {
    setError("");
    setVerification("Verifying deployed contract bytecode on Flow EVM Testnet...");
    try {
      const checks = await Promise.all(
        Object.entries(DEPLOYED_CONTRACTS).map(async ([name, address]) => {
          const response = await fetch(FLOW_EVM_TESTNET.rpcUrls[0], {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              jsonrpc: "2.0",
              id: 1,
              method: "eth_getCode",
              params: [address, "latest"]
            })
          });
          const data = await response.json();
          return { name, live: Boolean(data.result && data.result !== "0x") };
        })
      );

      const notLive = checks.filter((item) => !item.live).map((item) => item.name);
      if (notLive.length > 0) {
        setVerification(`Some contracts are not live: ${notLive.join(", ")}`);
        return;
      }
      setVerification("All deployed contracts are live and readable on Flow EVM Testnet.");
    } catch (err) {
      setError(err?.message || "Contract verification failed");
      setVerification("");
    }
  };

  return (
    <Card title="Blockchain Connection">
      <div className="stack">
        <p className="muted">{status}</p>
        {wallet && <p className="wallet-pill">Connected: {shorten(wallet)}</p>}
        <div className="row">
          <button type="button" onClick={connectWallet}>
            Connect Wallet
          </button>
          {wallet && !isCorrectNetwork && (
            <button type="button" className="ghost" onClick={switchToFlowTestnet}>
              Switch to Flow Testnet
            </button>
          )}
          <button type="button" className="ghost" onClick={verifyContractsLive}>
            Verify On-Chain Contracts
          </button>
        </div>
        {error && <p className="error">{error}</p>}
        {verification && <p className="muted">{verification}</p>}

        <div className="contract-list">
          <p className="muted">Live contracts on Flow EVM Testnet:</p>
          {Object.entries(DEPLOYED_CONTRACTS).map(([name, address]) => (
            <a
              key={name}
              className="contract-link"
              href={`https://evm-testnet.flowscan.io/address/${address}`}
              target="_blank"
              rel="noreferrer"
            >
              {name}: {shorten(address)}
            </a>
          ))}
        </div>
      </div>
    </Card>
  );
};

export default WalletPanel;
