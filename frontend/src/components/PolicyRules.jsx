import { useState, useEffect } from "react";
import axios from "axios";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export function PolicyRules({ role }) {
  const [policies, setPolicies] = useState([]);
  const [form, setForm] = useState({
    rule_name: "",
    category: "DESTRUCTIVE_COMMAND",
    pattern: "",
    risk_weight: 85,
    action: "BLOCK",
  });

  const isAdmin = role === "ADMIN" || role === "SENIOR_ADMIN";

  const fetchPolicies = async () => {
    try {
      const res = await axios.get(`${API}/policies`);
      setPolicies(res.data.data || res.data || []);
    } catch (err) {
      console.error("Failed to fetch policies:", err);
    }
  };

  useEffect(() => {
    fetchPolicies();
  }, []);

  const toggleRule = async (pol) => {
    try {
      await axios.patch(
        `${API}/policies/${pol._id}`,
        { is_active: !pol.is_active },
        { headers: { "x-user-role": role } }
      );
      fetchPolicies();
    } catch (err) {
      alert(err.response?.data?.message || "Access Denied: Admin role required.");
    }
  };

  const addRule = async (e) => {
    e.preventDefault();
    if (!form.rule_name || !form.pattern) return;
    try {
      await axios.post(`${API}/policies`, form, {
        headers: { "x-user-role": role },
      });
      setForm({ rule_name: "", category: "DESTRUCTIVE_COMMAND", pattern: "", risk_weight: 85, action: "BLOCK" });
      fetchPolicies();
    } catch (err) {
      alert(err.response?.data?.message || "Access Denied: Admin role required.");
    }
  };

    return (
    <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "8px" }}>
        <h2 style={{ margin: 0 }}>Dynamic Firewall Policy Rules</h2>
        {!isAdmin && (
          <span className="badge warn" style={{ flex: "0 1 auto", whiteSpace: "normal", lineHeight: 1.4 }}>
            Read-Only Mode ({role}) — Admin required to edit rules
          </span>
        )}
      </div>


      {isAdmin && (
        <form
          onSubmit={addRule}
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "8px",
            padding: "12px",
            background: "#f8fafc",
            borderRadius: "10px",
            border: "1px solid #e2e8f0",
          }}
        >
          <input
            placeholder="Rule Name (e.g. Block S3 Delete)"
            value={form.rule_name}
            onChange={(e) => setForm({ ...form, rule_name: e.target.value })}
            style={{ flex: "1 1 180px", padding: "7px 10px", borderRadius: "6px", border: "1px solid #cbd5e1", fontSize: "13px" }}
          />
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            style={{ padding: "7px 10px", borderRadius: "6px", border: "1px solid #cbd5e1", fontSize: "13px" }}
          >
            <option value="DESTRUCTIVE_COMMAND">DESTRUCTIVE_COMMAND</option>
            <option value="PROMPT_INJECTION">PROMPT_INJECTION</option>
            <option value="SECRET_LEAK">SECRET_LEAK</option>
            <option value="MUTATING_PROD_ACTION">MUTATING_PROD_ACTION</option>
          </select>
          <input
            placeholder="Regex (e.g. aws\\s+s3\\s+rb)"
            value={form.pattern}
            onChange={(e) => setForm({ ...form, pattern: e.target.value })}
            style={{ flex: "1 1 160px", padding: "7px 10px", borderRadius: "6px", border: "1px solid #cbd5e1", fontFamily: "monospace", fontSize: "13px" }}
          />
          <input
            type="number"
            min={10}
            max={100}
            value={form.risk_weight}
            onChange={(e) => setForm({ ...form, risk_weight: Number(e.target.value) })}
            style={{ width: "70px", padding: "7px 10px", borderRadius: "6px", border: "1px solid #cbd5e1", fontSize: "13px" }}
          />
          <select
            value={form.action}
            onChange={(e) => setForm({ ...form, action: e.target.value })}
            style={{ padding: "7px 10px", borderRadius: "6px", border: "1px solid #cbd5e1", fontSize: "13px" }}
          >
            <option value="BLOCK">BLOCK</option>
            <option value="REQUIRE_APPROVAL">REQUIRE_APPROVAL</option>
            <option value="REDACT">REDACT</option>
          </select>
          <button
            type="submit"
            style={{ padding: "7px 14px", borderRadius: "6px", background: "#4f46e5", color: "#fff", border: "none", fontWeight: "600", cursor: "pointer" }}
          >
            + Add Rule
          </button>
        </form>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        {policies.map((pol) => (
          <div
            key={pol._id}
            style={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "10px",
              padding: "12px 14px",
              border: "1px solid #e2e8f0",
              borderRadius: "10px",
            }}
          >
            <div style={{ flex: "1 1 220px", minWidth: 0 }}>
              <div style={{ fontWeight: "600", fontSize: "14px", display: "flex", flexWrap: "wrap", alignItems: "center", gap: "6px" }}>
                <span>{pol.rule_name}</span>
                <span style={{ fontSize: "11px", padding: "2px 7px", borderRadius: "6px", background: "#eef2ff", color: "#4338ca" }}>
                  {pol.action} • Weight {pol.risk_weight}
                </span>
              </div>
              <div style={{ fontSize: "12px", fontFamily: "monospace", color: "#64748b", marginTop: "4px", wordBreak: "break-all" }}>
                /{pol.pattern}/gi ({pol.category})
              </div>
            </div>
            <button
              onClick={() => isAdmin && toggleRule(pol)}
              disabled={!isAdmin}
              style={{
                padding: "6px 12px",
                borderRadius: "6px",
                border: "1px solid #cbd5e1",
                background: pol.is_active ? "#dcfce7" : "#f1f5f9",
                color: pol.is_active ? "#166534" : "#64748b",
                fontWeight: "600",
                fontSize: "12px",
                cursor: isAdmin ? "pointer" : "not-allowed",
                opacity: isAdmin ? 1 : 0.75,
              }}
            >
              {pol.is_active ? "Active" : "Disabled"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
