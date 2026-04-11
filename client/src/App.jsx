import { useEffect, useMemo, useState } from "react";
import AuthForm from "./components/AuthForm";
import Card from "./components/Card";
import Navbar from "./components/Navbar";
import Loader from "./components/Loader";
import DonorDashboard from "./pages/DonorDashboard";
import BeneficiaryDashboard from "./pages/BeneficiaryDashboard";
import ShopDashboard from "./pages/ShopDashboard";
import { request } from "./api";
import { DEPLOYED_CONTRACTS, FLOW_EVM_TESTNET } from "./config/blockchain";
import { connectWallet, getOnChainTokenBalance } from "./lib/web3";

const readStoredUser = () => {
  const value = localStorage.getItem("reliefproof_user");
  return value ? JSON.parse(value) : null;
};

const App = () => {
  const [user, setUser] = useState(readStoredUser());
  const [logs, setLogs] = useState([]);
  const [logError, setLogError] = useState("");
  const [account, setAccount] = useState(localStorage.getItem("reliefproof_wallet") || "");
  const [connectingWallet, setConnectingWallet] = useState(false);
  const [walletError, setWalletError] = useState("");
  const [globalLoading, setGlobalLoading] = useState(false);
  const [onChainBalance, setOnChainBalance] = useState(null);
  const [view, setView] = useState("dashboard");

  const logout = () => {
    localStorage.removeItem("reliefproof_token");
    localStorage.removeItem("reliefproof_user");
    localStorage.removeItem("reliefproof_wallet");
    setUser(null);
    setLogs([]);
    setAccount("");
    setOnChainBalance(null);
  };

  const loadLogs = async () => {
    setGlobalLoading(true);
    setLogError("");
    try {
      const data = await request("/shared/logs");
      setLogs(data.logs || []);
    } catch (err) {
      setLogError(err.message);
    } finally {
      setGlobalLoading(false);
    }
  };

  const handleConnectWallet = async () => {
    setConnectingWallet(true);
    setWalletError("");
    try {
      const wallet = await connectWallet();
      setAccount(wallet);
      localStorage.setItem("reliefproof_wallet", wallet);
    } catch (err) {
      if (err?.code === 4001) {
        setWalletError("Wallet connection request was rejected.");
      } else {
        setWalletError(err.message || "Wallet connection failed.");
      }
    } finally {
      setConnectingWallet(false);
    }
  };

  useEffect(() => {
    const run = async () => {
      if (!account || !user || user.role !== "beneficiary") return;
      try {
        const balance = await getOnChainTokenBalance(account);
        setOnChainBalance(balance);
      } catch (_err) {
        setOnChainBalance(null);
      }
    };
    run();
  }, [account, user]);

  useEffect(() => {
    if (!window.ethereum) return undefined;
    const onAccountsChanged = (accounts) => {
      const active = accounts?.[0] || "";
      setAccount(active);
      if (active) localStorage.setItem("reliefproof_wallet", active);
      else localStorage.removeItem("reliefproof_wallet");
    };
    window.ethereum.on("accountsChanged", onAccountsChanged);
    return () => {
      window.ethereum.removeListener("accountsChanged", onAccountsChanged);
    };
  }, []);

  const networkLabel = useMemo(
    () => `${FLOW_EVM_TESTNET.chainName} (${FLOW_EVM_TESTNET.chainIdDecimal})`,
    []
  );

  if (!user) {
    return (
      <main className="page auth-page">
        <Card title="BLOCKAID NEXUS">
          <p className="hero-text">A transparent relief workflow with AI prioritization and verifiable blockchain records.</p>
          <AuthForm onAuthenticated={setUser} />
        </Card>
      </main>
    );
  }

  return (
    <>
      <video className="background-video" autoPlay muted loop playsInline>
        <source src="/background-4.mp4" type="video/mp4" />
        {/* <source src="/background-1.mov" type="video/quicktime" /> */}
      </video>
      <div className="background-overlay"></div>
      <div className="stars">
        {Array.from({ length: 50 }, (_, i) => (
          <div
            key={i}
            className="star"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 4}s`,
            }}
          />
        ))}
      </div>
      <div className="app-layout">
        <Navbar
          account={account}
          connecting={connectingWallet}
          onConnectWallet={handleConnectWallet}
          networkLabel={networkLabel}
          onLogout={logout}
          view={view}
          onToggleView={() => setView(view === "dashboard" ? "assigned" : "dashboard")}
        />
        <div className="main-content">
          <div className="view-transition">
            {view === "dashboard" ? (
              <>
                <div className="hero-section">
                  <h1 className="hero-title">BLOCKAID NEXUS</h1>
                  <p className="hero-subtitle">Transparent disaster aid platform powered by blockchain</p>
                </div>

                <div className="grid">
                  <Card title="Total Donations">
                    <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: 'var(--text)' }}>1,247</div>
                    <p className="muted">Tokens donated this month</p>
                  </Card>
                  <Card title="Tokens Distributed">
                    <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: 'var(--text)' }}>892</div>
                    <p className="muted">Tokens allocated to beneficiaries</p>
                  </Card>
                  <Card title="Beneficiaries Served">
                    <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: 'var(--text)' }}>156</div>
                    <p className="muted">Active beneficiaries</p>
                  </Card>
                </div>


                <div className="row" style={{ marginBottom: "2rem" }}>
                  <span className="badge">{user.role}</span>
                  <button className="btn ghost" onClick={loadLogs}>
                    View Global Logs
                  </button>
                </div>
                {walletError && <p className="error">{walletError}</p>}

                <Card title="Global Activity Feed">
                  {globalLoading && <Loader label="Fetching latest activity..." />}
                  {logs.map((log) => (
                    <p key={log._id} className="tx-row">
                      {log.type}: {log.amount} tokens | from {log.fromUser?.name || "system"} to {log.toUser?.name || "-"}
                      {log.flaggedFraud ? ` | flagged: ${log.fraudReason}` : ""}
                    </p>
                  ))}
                  {logs.length === 0 && <p className="muted">No logs loaded yet. Click "View Global Logs".</p>}
                  {logError && <p className="error">{logError}</p>}
                </Card>
                <Card title="The Problem">
                  <p className="hero-text">
                    Natural disasters affect millions annually, with aid distribution often plagued by corruption,
                    inefficiency, and lack of transparency. Traditional systems fail to ensure aid reaches those in need.
                  </p>
                  <div className="problem-grid">
                    <div className="problem-card">
                      <img src="/disaster 1.jpg" alt="Disaster 1" />
                      <div className="overlay">
                        <h4>Corruption in Aid</h4>
                      </div>
                    </div>
                    <div className="problem-card">
                      <img src="/disaster 2.jpg" alt="Disaster 2" />
                      <div className="overlay">
                        <h4>Inefficient Distribution</h4>
                      </div>
                    </div>
                    <div className="problem-card">
                      <img src="/disaster 3.jpg" alt="Disaster 3" />
                      <div className="overlay">
                        <h4>Lack of Transparency</h4>
                      </div>
                    </div>
                  </div>
                </Card>
              </>
            ) : (
              <div className="assigned-page">
                {user.role === "donor" && <DonorDashboard walletAddress={account} />}
                {user.role === "beneficiary" && (
                  <BeneficiaryDashboard walletAddress={account} onChainBalance={onChainBalance} />
                )}
                {user.role === "shop" && <ShopDashboard walletAddress={account} />}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default App;
