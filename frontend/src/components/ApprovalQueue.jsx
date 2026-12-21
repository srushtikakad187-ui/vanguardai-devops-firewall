import { useState, useEffect } from "react";
import axios from "axios";
import { CheckCircle2, XCircle, Clock, ShieldAlert, RefreshCw } from "lucide-react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export function ApprovalQueue({ role = "ADMIN", onCountChange }) {
  const [approvals, setApprovals] = useState([]);
  const [notes, setNotes] = useState({});
  const [loading, setLoading] = useState(true);

  const isAdmin = role === "ADMIN" || role === "SENIOR_ADMIN";

  const fetchApprovals = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API}/approvals`);
      const list = res.data.data || res.data || [];
      setApprovals(list);
      if (onCountChange) onCountChange(list.length);
    } catch (err) {
      console.error("Failed to fetch approvals:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApprovals();
  }, []);

  const handleDecision = async (id, status) => {
    try {
      await axios.post(
        `${API}/approvals/${id}/decide`,
        {
          status,
          reviewer_name: "Aarav Mehta",
          review_notes:
            notes[id] ||
            (status === "APPROVED" ? "Approved by Security Admin" : "Blocked by Security Admin"),
        },
        { headers: { "x-user-role": role } }
      );
      fetchApprovals();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to submit decision. Check backend connection.");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Human-in-the-Loop Approval Queue</h2>
          <div className="text-xs text-slate-500">
            Mutating production actions paused by the firewall await Senior Admin sign-off before execution.
          </div>
        </div>
        <button
          onClick={fetchApprovals}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Refresh
        </button>
      </div>

      {!isAdmin && (
        <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 shrink-0" />
          <span>
            You are viewing as <strong>Junior Engineer</strong>. Log in as <strong>Senior Admin</strong> to approve or reject commands.
          </span>
        </div>
      )}

      {loading ? (
        <div className="py-8 text-center text-sm text-slate-400">Loading pending queue...</div>
      ) : approvals.length === 0 ? (
        <div className="py-10 text-center border border-dashed border-slate-200 rounded-xl bg-slate-50/60">
          <Clock className="w-8 h-8 text-slate-400 mx-auto mb-2" />
          <div className="text-sm font-semibold text-slate-700">No pending commands awaiting review</div>
          <div className="text-xs text-slate-500 mt-1">
            Try running <code className="bg-slate-200/70 px-1.5 py-0.5 rounded">kubectl delete pod payment-service-9a2b</code> in <strong>production</strong> on the Playground tab to generate a ticket.
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {approvals.map((item) => (
            <div key={item._id} className="p-4 rounded-xl border border-slate-200 bg-white shadow-xs space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 text-[11px] font-bold uppercase rounded bg-amber-100 text-amber-800">
                    {item.environment}
                  </span>
                  <span className="text-sm font-semibold text-slate-800">Requested by {item.engineer_name}</span>
                </div>
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-700">
                  Risk Score: {item.risk_score}/100
                </span>
              </div>

              <div className="p-3 rounded-lg bg-slate-900 text-slate-100 font-mono text-xs overflow-x-auto">
                {item.proposed_command}
              </div>

              <div className="flex flex-wrap justify-between text-xs text-slate-500 gap-2">
                <span>Reason: {item.reason}</span>
                {item.expires_at && <span>Expires: {new Date(item.expires_at).toLocaleTimeString()}</span>}
              </div>

              {isAdmin && (
                <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    placeholder="Optional audit note..."
                    value={notes[item._id] || ""}
                    onChange={(e) => setNotes({ ...notes, [item._id]: e.target.value })}
                    className="flex-1 min-w-[200px] px-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500"
                  />
                  <button
                    onClick={() => handleDecision(item._id, "APPROVED")}
                    className="flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Approve &amp; Execute
                  </button>
                  <button
                    onClick={() => handleDecision(item._id, "REJECTED")}
                    className="flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold"
                  >
                    <XCircle className="w-3.5 h-3.5" /> Reject &amp; Block
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
