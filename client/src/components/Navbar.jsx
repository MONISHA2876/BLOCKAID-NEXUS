import Button from "./Button";

const shorten = (address = "") => `${address.slice(0, 6)}...${address.slice(-4)}`;

const Navbar = ({ account, onConnectWallet, connecting, networkLabel, onLogout, view, onToggleView }) => {
  return (
    <header className="navbar">
      <div className="brand">
        <span className="brand-mark">BN</span>
        <div>
          <h1>BLOCKAID NEXUS</h1>
          <p>{networkLabel}</p>
        </div>
      </div>
      <div className="row">
        <button className="toggle-btn" onClick={onToggleView}>
          {view === "dashboard" ? "Assigned Page" : "User Dashboard"}
        </button>
        {account && <span className="wallet-pill">{shorten(account)}</span>}
        <Button onClick={onConnectWallet} loading={connecting}>
          {account ? "Wallet Connected" : "Connect Wallet"}
        </Button>
        <Button onClick={onLogout} variant="ghost">
          Logout
        </Button>
      </div>
    </header>
  );
};

export default Navbar;
