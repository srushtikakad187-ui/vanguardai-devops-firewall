const router = require("express").Router();
const { inspectPayload } = require("../services/firewallEngine");

// POST /api/integrations/slack — Compatible with Slack Slash Commands (/vanguard <cmd>)
router.post("/slack", async (req, res) => {
  try {
    const rawText = req.body.text || req.body.command_text || "";
    const userName = req.body.user_name || "slack-devops-user";
    const environment = req.body.environment || "production";

    if (!rawText.trim()) {
      return res.json({
        response_type: "ephemeral",
        text: "Usage: `/vanguard <command or log>` — Example: `/vanguard kubectl delete pod auth-pod`",
      });
    }

    const result = await inspectPayload({
      engineer_name: `Slack (${userName})`,
      environment,
      raw_input: rawText,
    });

    const emoji =
      result.decision === "BLOCKED"
        ? "🚨 *BLOCKED*"
        : result.decision === "PENDING_APPROVAL"
        ? "⏳ *PENDING ADMIN APPROVAL*"
        : result.decision === "SANITIZED_AND_ALLOWED"
        ? "🛡️ *SANITIZED & ALLOWED*"
        : "✅ *ALLOWED*";

    return res.json({
      response_type: "in_channel",
      text: `${emoji} | Risk Score: *${result.risk_score}/100*\n• *Sanitized:* \`${result.sanitized_input}\`\n• *Request ID:* \`${result.request_id}\``,
      data: result,
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
