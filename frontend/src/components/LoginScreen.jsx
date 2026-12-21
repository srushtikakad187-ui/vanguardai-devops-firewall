import { useState } from "react";
import axios from "axios";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export function LoginScreen({ onLogin }) {
  const [role, setRole] = useState("JUNIOR_ENGINEER");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await axios.post(`${API}/auth/login`, {
        role,
        email,
        password,
      });
      if (res.data?.user) {
        onLogin(res.data.user);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to connect to authentication server. Ensure backend is running."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(360px, 1fr))",
        background: "#f5f6fb",
      }}
    >
      {/* Left Enterprise Security Panel */}
      <div
        style={{
          background: "linear-gradient(145deg, #0d1530 0%, #1a2347 60%, #25159a 100%)",
          color: "#ffffff",
          padding: "48px 44px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div
            style={{
              width: "40px",
              height: "40px",
              borderRadius: "10px",
              background: "#4338ca",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M12 3l8 3v6c0 4.5-3.2 8-8 9-4.8-1-8-4.5-8-9V6l8-3z" />
            </svg>
          </div>
          <span style={{ fontSize: "20px", fontWeight: 700, letterSpacing: "-0.01em" }}>
            VanGuardAI
          </span>
        </div>

        <div style={{ maxWidth: "440px", margin: "40px 0" }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              padding: "6px 12px",
              borderRadius: "99px",
              background: "rgba(67, 56, 202, 0.35)",
              border: "1px solid rgba(165, 180, 252, 0.3)",
              fontSize: "12px",
              fontWeight: 600,
              color: "#c7d2fe",
              marginBottom: "20px",
            }}
          >
            <span style={{ width: "7px", height: "7px", borderRadius: "50%", background: "#34d399" }} />
            Zero-Trust AI Command Gateway
          </div>

          <h1 style={{ fontSize: "32px", fontWeight: 700, lineHeight: 1.2, margin: "0 0 16px" }}>
            Inspect, Sanitize &amp; Govern Every DevOps AI Command.
          </h1>
          <p style={{ color: "#cbd5e1", fontSize: "14.5px", lineHeight: 1.65, margin: 0 }}>
            Real-time regex threat inspection, automatic credential redaction, environment-aware risk scoring, and Human-in-the-Loop approval controls for cloud infrastructure teams.
          </p>

          <div style={{ display: "grid", gap: "12px", marginTop: "32px" }}>
            {[
              "Blocks prompt injections & destructive shell/SQL commands",
              "Masks leaked AWS keys & Bearer tokens before LLM ingestion",
              "Enforces Role-Based Access Control (RBAC) for production changes",
            ].map((item) => (
              <div key={item} style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "13px", color: "#e2e8f0" }}>
                <span style={{ color: "#34d399", fontWeight: 700 }}>✓</span>
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        <div style={{ fontSize: "12px", color: "#94a3b8" }}>
          Protected by VanGuardAI Policy Engine • Audit Telemetry Enabled
        </div>
      </div>

      {/* Right Sign-In Form */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: "32px 24px" }}>
        <div
          className="card"
          style={{
            width: "100%",
            maxWidth: "430px",
            padding: "32px",
            boxShadow: "0 12px 32px -4px rgba(18, 24, 51, 0.08)",
          }}
        >
          <div>
            <h2 style={{ fontSize: "22px", fontWeight: 700, margin: 0 }}>Sign in to Console</h2>
            <p className="muted" style={{ margin: "6px 0 0", fontSize: "13px" }}>
              Select your access role and authenticate with your assigned credentials.
            </p>
          </div>

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            <div className="field">
              <label htmlFor="login-role">Access Role</label>
              <select
                id="login-role"
                value={role}
                onChange={(e) => setRole(e.target.value)}
              >
                <option value="JUNIOR_ENGINEER">Junior DevOps Engineer (JUNIOR_ENGINEER)</option>
                <option value="ADMIN">Senior Security Administrator (ADMIN)</option>
              </select>
            </div>

            <div className="field">
              <label htmlFor="login-email">Corporate Email ID</label>
              <input
                id="login-email"
                type="email"
                placeholder="name@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="field">
              <div className="row-between">
                <label htmlFor="login-pass">Password</label>
                <button
                  type="button"
                  className="link-btn"
                  style={{ minHeight: "20px", fontSize: "12px" }}
                  onClick={() => setShowPass((v) => !v)}
                >
                  {showPass ? "Hide" : "Show"}
                </button>
              </div>
              <input
                id="login-pass"
                type={showPass ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {error && (
              <div className="alert" role="alert">
                {error}
              </div>
            )}

            <button type="submit" className="btn primary" disabled={loading}>
              {loading ? "Verifying Credentials..." : "Authenticate & Enter Console"}
            </button>
          </form>

          <div
            style={{
              padding: "12px 14px",
              borderRadius: "10px",
              background: "#f1f2f8",
              fontSize: "12px",
              color: "#5a6280",
              lineHeight: 1.5,
            }}
          >
            <strong>Note:</strong> Access credentials for each role are documented in the project{" "}
            <code className="mono">README.md</code> file.
          </div>
        </div>
      </div>
    </div>
  );
}
