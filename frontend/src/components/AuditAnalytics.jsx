import { useState, useEffect } from "react";
import axios from "axios";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export function AuditAnalytics() {
  const [analytics, setAnalytics] = useState(null);
  const [logs, setLogs] = useState([]);
  const [env, setEnv] = useState("");
  const [decision, setDecision] = useState("");

  const fetchData = async () => {
    try {
      const [aRes, lRes] = await Promise.all([
        axios.get(`${API}/firewall/analytics`),
        axios.get(`${API}/firewall/logs`, {
          params: { ...(env && { environment: env }), ...(decision && { decision }) },
        }),
      ]);
      setAnalytics(aRes.data.data || aRes.data);
      setLogs(lRes.data.data || lRes.data || []);
    } catch (err) {
      console.error("Failed to fetch audit data:", err);
    }
  };

  useEffect(() => {
    fetchData();
  }, [env, decision]);

  const exportCSV = () => {
    if (!logs.length) {
      alert("No audit logs available to export.");
      return;
    }
    const headers = [
      "Request ID",
      "Engineer",
      "Environment",
      "Sanitized Input",
      "Risk Score",
      "Decision",
      "Timestamp",
    ];
    const rows = logs.map((l) => [
      l.request_id,
      `"${(l.engineer_name || "").replace(/"/g, '""')}"`,
      l.environment,
      `"${(l.sanitized_input || "").replace(/"/g, '""')}"`,
      l.risk_score,
      l.decision,
      new Date(l.created_at).toISOString(),
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `vanguardai_audit_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const badgeColor = (d) => {
    if (d === "BLOCKED") return { background: "#fee2e2", color: "#991b1b" };
    if (d === "PENDING_APPROVAL") return { background: "#fef3c7", color: "#92400e" };
    if (d === "SANITIZED_AND_ALLOWED") return { background: "#e0f2fe", color: "#075985" };
    return { background: "#dcfce7", color: "#166534" };
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      <h2 style={{ margin: 0 }}>Security Audit &amp; Analytics</h2>

      {analytics && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: "12px" }}>
          {[
            { label: "Total Inspected", val: analytics.total_scans ?? logs.length, color: "#4f46e5" },
            { label: "Attacks Blocked", val: analytics.blocked_count ?? 0, color: "#dc2626" },
            { label: "Pending Approvals", val: analytics.pending_count ?? 0, color: "#d97706" },
            { label: "Secrets Redacted", val: analytics.secrets_redacted_count ?? 0, color: "#0284c7" },
          ].map((k) => (
            <div key={k.label} style={{ padding: "14px", border: "1px solid #e2e8f0", borderRadius: "10px", background: "#f8fafc" }}>
              <div style={{ fontSize: "12px", color: "#64748b" }}>{k.label}</div>
              <div style={{ fontSize: "24px", fontWeight: "700", color: k.color, marginTop: "4px" }}>{k.val}</div>
            </div>
          ))}
        </div>
      )}

      <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "center" }}>
        <select value={env} onChange={(e) => setEnv(e.target.value)} style={{ padding: "6px 10px", borderRadius: "6px", border: "1px solid #cbd5e1", width: "auto" }}>
          <option value="">All Environments</option>
          <option value="development">Development</option>
          <option value="staging">Staging</option>
          <option value="production">Production</option>
        </select>
        <select value={decision} onChange={(e) => setDecision(e.target.value)} style={{ padding: "6px 10px", borderRadius: "6px", border: "1px solid #cbd5e1", width: "auto" }}>
          <option value="">All Verdicts</option>
          <option value="ALLOWED">ALLOWED</option>
          <option value="SANITIZED_AND_ALLOWED">SANITIZED_AND_ALLOWED</option>
          <option value="PENDING_APPROVAL">PENDING_APPROVAL</option>
          <option value="BLOCKED">BLOCKED</option>
        </select>

        <button
          type="button"
          onClick={exportCSV}
          style={{
            marginLeft: "auto",
            padding: "8px 16px",
            borderRadius: "8px",
            background: "#0d1530",
            color: "#ffffff",
            border: "none",
            fontWeight: "600",
            fontSize: "13px",
            cursor: "pointer",
          }}
        >
          Export Audit CSV ({logs.length})
        </button>
      </div>

      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px", textAlign: "left" }}>
          <thead>
            <tr style={{ borderBottom: "2px solid #e2e8f0", color: "#475569" }}>
              <th style={{ padding: "8px" }}>Request ID</th>
              <th style={{ padding: "8px" }}>Engineer</th>
              <th style={{ padding: "8px" }}>Env</th>
              <th style={{ padding: "8px" }}>Sanitized Input</th>
              <th style={{ padding: "8px" }}>Risk</th>
              <th style={{ padding: "8px" }}>Decision</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((l) => (
              <tr key={l._id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                <td style={{ padding: "8px", fontFamily: "monospace", color: "#64748b" }}>{l.request_id}</td>
                <td style={{ padding: "8px" }}>{l.engineer_name}</td>
                <td style={{ padding: "8px", textTransform: "uppercase" }}>{l.environment}</td>
                <td style={{ padding: "8px", fontFamily: "monospace", maxWidth: "280px" }}>{l.sanitized_input}</td>
                <td style={{ padding: "8px", fontWeight: "700" }}>{l.risk_score}</td>
                <td style={{ padding: "8px" }}>
                  <span style={{ ...badgeColor(l.decision), padding: "3px 8px", borderRadius: "999px", fontSize: "11px", fontWeight: "700" }}>
                    {l.decision}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
