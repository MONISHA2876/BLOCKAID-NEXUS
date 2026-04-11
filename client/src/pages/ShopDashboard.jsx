import { useEffect, useState } from "react";
import { request } from "../api";
import Card from "../components/Card";
import Loader from "../components/Loader";
import { burnTokens, logAidAction } from "../lib/web3";

const ShopDashboard = ({ walletAddress }) => {
  const [beneficiaryId, setBeneficiaryId] = useState("");
  const [beneficiaryWallet, setBeneficiaryWallet] = useState("");
  const [amount, setAmount] = useState(20);
  const [details, setDetails] = useState("");
  const [history, setHistory] = useState([]);
  const [fraudMessage, setFraudMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [txHash, setTxHash] = useState("");

  const load = async () => {
    setLoading(true);
    try {
      const data = await request("/shop/history");
      setHistory(data.transactions || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const redeem = async (e) => {
    e.preventDefault();
    setError("");
    setFraudMessage("");
    setTxHash("");
    try {
      const data = await request("/shop/redeem", "POST", {
        beneficiaryId,
        amount: Number(amount),
        details
      });
      if (data.fraud?.flagged) {
        setFraudMessage(`Fraud Alert: ${data.fraud.reason}`);
      } else {
        setFraudMessage("Redemption recorded successfully.");
      }

      if (walletAddress && beneficiaryWallet) {
        setFraudMessage("Backend redemption complete. Waiting for on-chain burn confirmation...");
        const burned = await burnTokens(beneficiaryWallet, Number(amount));
        await logAidAction({
          from: walletAddress,
          to: beneficiaryWallet,
          amount: Number(amount),
          actionType: "redemption",
          referenceId: `shop-${Date.now()}`
        });
        setTxHash(burned.hash);
        setFraudMessage("Redemption recorded and confirmed on blockchain.");
      } else if (!walletAddress) {
        setFraudMessage("Redemption saved in backend. Connect wallet to record on-chain transaction.");
      } else {
        setFraudMessage("Redemption saved. Enter beneficiary wallet to burn tokens on chain.");
      }

      setDetails("");
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="grid">
      <Card title="Redemption Scan">
        <form className="stack" onSubmit={redeem}>
          <input
            placeholder="Paste beneficiaryId from QR payload"
            value={beneficiaryId}
            onChange={(e) => setBeneficiaryId(e.target.value)}
            required
          />
          <input type="number" min="1" value={amount} onChange={(e) => setAmount(e.target.value)} required />
          <input placeholder="Items redeemed" value={details} onChange={(e) => setDetails(e.target.value)} />
          <button className="btn" type="submit">
            Redeem Tokens
          </button>
        </form>
      </Card>

      <Card title="Fraud Detection">
        <p className={fraudMessage.startsWith("Fraud") ? "error" : "muted"}>
          {fraudMessage || "No redemption checked yet."}
        </p>
      </Card>

      <Card title="Shop Redemption History">
        {loading && <Loader label="Loading redemption history..." />}
        {history.map((tx) => (
          <p key={tx._id}>
            {tx.toUser?.name || "Beneficiary"} redeemed {tx.amount} tokens
          </p>
        ))}
        {txHash && (
          <a
            className="contract-link"
            href={`https://evm-testnet.flowscan.io/tx/${txHash}`}
            target="_blank"
            rel="noreferrer"
          >
            View redemption transaction: {txHash.slice(0, 12)}...
          </a>
        )}
      </Card>
      {error && <p className="error">{error}</p>}
    </div>
  );
};

export default ShopDashboard;
