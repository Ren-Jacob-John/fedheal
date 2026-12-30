import { useState } from "react";
import Hero from "./Hero.jsx";

export default function LoginGate({ onLogin, authApiBase, busy, error }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    if (!email || !password) return;
    onLogin(email, password);
  }

  return (
    <div className="login-gate">
      <div className="login-gate__top">
        <Hero />
        <div className="login-gate__intro">
          <h1 className="login-gate__title">FedHeal</h1>
          <p className="login-gate__lead">Hospitals improve one shared model without pooling their records.</p>
          <p className="login-gate__sub">Scroll to see how a training round works.</p>
        </div>

        <div className="login-gate__card glass">
          <h2>Sign in</h2>
          <p className="login-gate__sub">Use your hospital account.</p>

        <form onSubmit={handleSubmit} className="login-gate__form">
          <label className="field">
            <span>Email</span>
            <input
              type="email"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@hospital.org"
              required
            />
          </label>
          <label className="field">
            <span>Password</span>
            <input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </label>

          {error && <p className="login-gate__error">{error}</p>}

          <button type="submit" className="btn btn--primary" disabled={busy} aria-busy={busy}>
            {busy ? "Signing in…" : "Enter the federation"}
          </button>
        </form>

        <p className="login-gate__api mono">talking to {authApiBase}</p>
        </div>
      </div>

      <ol className="login-gate__steps">
        <li><h3>Train locally</h3><p>Each hospital trains on its own records.</p></li>
        <li><h3>Share weights</h3><p>Model updates are sent for aggregation, not patient rows.</p></li>
        <li><h3>Check, then promote</h3><p>A new global model has to pass validation before it is used.</p></li>
      </ol>
    </div>
  );
}
