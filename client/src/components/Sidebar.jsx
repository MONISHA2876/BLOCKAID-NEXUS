const Sidebar = ({ activeSection, onSectionChange }) => {
  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: "📊" },
    { id: "donate", label: "Donate", icon: "💝" },
    { id: "beneficiary", label: "Beneficiary", icon: "🤝" },
    { id: "shop", label: "Shop", icon: "🛒" },
  ];

  return (
    <aside className="sidebar">
      <div style={{ padding: "1rem", borderBottom: "1px solid var(--border)", marginBottom: "1rem" }}>
        <h2 style={{ margin: 0, fontSize: "1.25rem", color: "var(--text)" }}>BlockAid Nexus</h2>
      </div>
      {menuItems.map((item) => (
        <button
          key={item.id}
          className={`sidebar-item ${activeSection === item.id ? "active" : ""}`}
          onClick={() => onSectionChange(item.id)}
        >
          <span>{item.icon}</span>
          <span>{item.label}</span>
        </button>
      ))}
    </aside>
  );
};

export default Sidebar;