import { useEffect, useState } from "react";
import { request } from "../api";
import Card from "../components/Card";
import Loader from "../components/Loader";
import { logAidAction, mintTokens } from "../lib/web3";

const DonorDashboard = ({ walletAddress }) => {
  const [amount, setAmount] = useState(100);
  const [note, setNote] = useState("");
  const [history, setHistory] = useState([]);
  const [allocations, setAllocations] = useState([]);
  const [error, setError] = useState("");
  const [txState, setTxState] = useState({ loading: false, hash: "", message: "" });
  const [loadingHistory, setLoadingHistory] = useState(false);

  const load = async () => {
    setLoadingHistory(true);
    try {
      const data = await request("/donor/history");
      setHistory(data.transactions || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingHistory(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const donate = async (e) => {
    e.preventDefault();
    setError("");
    setTxState({ loading: false, hash: "", message: "" });
    try {
      const data = await request("/donor/donate", "POST", { amount: Number(amount), note });
      setAllocations(data.allocationSummary || []);
      setNote("");

      if (walletAddress) {
        setTxState({ loading: true, hash: "", message: "Submitting donation mint on chain..." });
        const minted = await mintTokens(walletAddress, Number(amount));
        await logAidAction({
          from: walletAddress,
          to: walletAddress,
          amount: Number(amount),
          actionType: "donation",
          referenceId: `donor-${Date.now()}`
        });
        setTxState({
          loading: false,
          hash: minted.hash,
          message: "Donation transaction confirmed on Flow EVM Testnet."
        });
      } else {
        setTxState({
          loading: false,
          hash: "",
          message: "Connect wallet to also record donation on chain."
        });
      }

      await load();
    } catch (err) {
      setError(err.message);
      setTxState({ loading: false, hash: "", message: "" });
    }
  };

  return (
    <div className="grid">
      <Card title="Donor Actions">
        <form className="stack" onSubmit={donate}>
          <input type="number" min="1" value={amount} onChange={(e) => setAmount(e.target.value)} required />
          <input placeholder="Optional message" value={note} onChange={(e) => setNote(e.target.value)} />
          <button className="btn" type="submit">
            Donate Now
          </button>
        </form>
        {txState.loading && <Loader label="Waiting for blockchain confirmation..." />}
        {txState.message && <p className="muted">{txState.message}</p>}
        {txState.hash && (
          <a
            className="contract-link"
            href={`https://evm-testnet.flowscan.io/tx/${txState.hash}`}
            target="_blank"
            rel="noreferrer"
          >
            View transaction: {txState.hash.slice(0, 12)}...
          </a>
        )}
      </Card>

      <Card title="Allocation Intelligence">
        {allocations.length === 0 ? (
          <p className="muted">Make a donation to see AI priority-based allocations.</p>
        ) : (
          allocations.map((a) => (
            <p key={a.beneficiaryId}>
              {a.beneficiaryName} received {a.tokensAllocated} tokens (priority {a.priorityScore})
            </p>
          ))
        )}
      </Card>

      <Card title="Donor Transaction History">
        {loadingHistory && <Loader label="Loading donation history..." />}
        {history.map((tx) => (
          <p key={tx._id}>
            {tx.type} - {tx.amount} tokens {tx.toUser?.name ? `-> ${tx.toUser.name}` : ""}
          </p>
        ))}
      </Card>
      {error && <p className="error">{error}</p>}
    </div>
  );
};

export default DonorDashboard;
