import { useEffect, useState } from "react";
import { request } from "../api";
import Card from "../components/Card";
import Loader from "../components/Loader";
import { getOnChainTokenBalance } from "../lib/web3";

const BeneficiaryDashboard = ({ walletAddress, onChainBalance }) => {
  const [profile, setProfile] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [liveBalance, setLiveBalance] = useState(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const data = await request("/beneficiary/profile");
        setProfile(data.user);
        setTransactions(data.transactions || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  useEffect(() => {
    const run = async () => {
      if (!walletAddress) return;
      try {
        const balance = await getOnChainTokenBalance(walletAddress);
        setLiveBalance(balance);
      } catch (_err) {
        setLiveBalance(null);
      }
    };
    run();
  }, [walletAddress]);

  return (
    <div className="grid">
      <Card title="Beneficiary QR">
        {loading && <Loader label="Loading profile..." />}
        {profile?.qrCode ? <img className="qr" src={profile.qrCode} alt="Beneficiary QR" /> : <p>No QR found.</p>}
      </Card>
      <Card title="Token Balance">
        <p className="value">{profile?.tokenBalance || 0} aid tokens</p>
        <p className="muted">Need level: {profile?.needLevel || 3}</p>
        <p className="muted">
          On-chain balance: {onChainBalance ?? liveBalance ?? 0} RAT {walletAddress ? "(connected wallet)" : ""}
        </p>
      </Card>
      <Card title="Beneficiary Transaction History">
        {loading && <Loader label="Loading beneficiary transactions..." />}
        {transactions.map((tx) => (
          <p key={tx._id}>
            {tx.type} - {tx.amount} tokens
          </p>
        ))}
      </Card>
      {error && <p className="error">{error}</p>}
    </div>
  );
};

export default BeneficiaryDashboard;
