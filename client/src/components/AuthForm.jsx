import { useState } from "react";
import { request } from "../api";

const initial = {
  name: "",
  email: "",
  password: "",
  role: "donor",
  walletAddress: "",
  needLevel: 3
};

const AuthForm = ({ onAuthenticated }) => {
  const [form, setForm] = useState(initial);
  const [isSignup, setIsSignup] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const path = isSignup ? "/auth/signup" : "/auth/login";
      const payload = isSignup ? form : { email: form.email, password: form.password };
      const data = await request(path, "POST", payload);
      localStorage.setItem("reliefproof_token", data.token);
      localStorage.setItem("reliefproof_user", JSON.stringify(data.user));
      onAuthenticated(data.user);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <form className="stack" onSubmit={submit}>
      <h2>{isSignup ? "Create BlockAid Nexus Account" : "Login to BlockAid Nexus"}</h2>
      {isSignup && (
        <input
          placeholder="Full name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          required
        />
      )}
      <input
        type="email"
        placeholder="Email"
        value={form.email}
        onChange={(e) => setForm({ ...form, email: e.target.value })}
        required
      />
      <input
        type="password"
        placeholder="Password"
        value={form.password}
        onChange={(e) => setForm({ ...form, password: e.target.value })}
        required
      />
      {isSignup && (
        <>
          <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
            <option value="donor">Donor</option>
            <option value="beneficiary">Beneficiary</option>
            <option value="shop">Shop</option>
          </select>
          {form.role === "beneficiary" && (
            <input
              type="number"
              min="1"
              max="5"
              placeholder="Need level (1-5)"
              value={form.needLevel}
              onChange={(e) => setForm({ ...form, needLevel: Number(e.target.value) })}
              required
            />
          )}
          <input
            placeholder="Wallet address (optional)"
            value={form.walletAddress}
            onChange={(e) => setForm({ ...form, walletAddress: e.target.value })}
          />
        </>
      )}
      {error && <p className="error">{error}</p>}
      <button className="btn" type="submit">
        {isSignup ? "Sign Up" : "Login"}
      </button>
      <button type="button" className="btn ghost" onClick={() => setIsSignup(!isSignup)}>
        {isSignup ? "Have an account? Login" : "No account? Sign up"}
      </button>
    </form>
  );
};

export default AuthForm;
