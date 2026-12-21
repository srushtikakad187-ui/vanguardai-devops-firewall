const SecurityPolicy = require("../models/SecurityPolicy");
const InspectionLog = require("../models/InspectionLog");
const ApprovalQueue = require("../models/ApprovalQueue");
const { generateDevOpsResponse } = require("./mockDevOpsAI");

const REDACTED_PLACEHOLDER = "[REDACTED_SECRET]";
const BLOCKED_PLACEHOLDER = "[BLOCKED_COMMAND]";

function severityFor(risk_weight) {
  if (risk_weight >= 80) return "high";
  if (risk_weight >= 45) return "medium";
  return "low";
}

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

async function inspectPayload({ engineer_name, environment, raw_input }) {
  const policies = await SecurityPolicy.find({ is_active: true });

  const detected_threats = [];
  let max_risk = 0;
  let sanitized_input = raw_input;

  // Collect matches per policy and build the replacement map for REDACT/BLOCK.
  const redactionTokens = [];
  const blockTokens = [];

  for (const policy of policies) {
    const regex = new RegExp(policy.pattern, "gi");
    let match;
    while ((match = regex.exec(raw_input)) !== null) {
      const token = match[0];
      detected_threats.push({
        category: policy.category,
        matched_token: token,
        severity: severityFor(policy.risk_weight),
        rule_name: policy.rule_name,
      });

      if (policy.action === "REDACT") {
        redactionTokens.push(token);
      } else if (policy.action === "BLOCK") {
        blockTokens.push(token);
      } else if (policy.action === "REQUIRE_APPROVAL") {
        // handled via has_approval flag below
      }

      max_risk = Math.max(max_risk, policy.risk_weight);

      if (match.index === regex.lastIndex) {
        regex.lastIndex++;
      }
    }
  }

  // Production risk boost
  if (environment === "production" && max_risk > 0) {
    max_risk = Math.min(100, max_risk + 20);
  }

  let has_block = false;
  let has_approval = false;

  if (redactionTokens.length > 0) {
    const re = new RegExp(`(${redactionTokens.map(escapeRegExp).join("|")})`, "gi");
    sanitized_input = sanitized_input.replace(re, REDACTED_PLACEHOLDER);
  }

  if (blockTokens.length > 0) {
    const re = new RegExp(`(${blockTokens.map(escapeRegExp).join("|")})`, "gi");
    sanitized_input = sanitized_input.replace(re, BLOCKED_PLACEHOLDER);
    has_block = true;
  }

  const requireApproval = policies.some(
    (p) => p.action === "REQUIRE_APPROVAL" && detected_threats.some((t) => t.rule_name === p.rule_name)
  );
  if (requireApproval) {
    has_approval = true;
  }

  let decision;
  if (has_block || max_risk >= 80) {
    decision = "BLOCKED";
  } else if (has_approval || max_risk >= 45) {
    decision = "PENDING_APPROVAL";
  } else if (sanitized_input !== raw_input) {
    decision = "SANITIZED_AND_ALLOWED";
  } else {
    decision = "ALLOWED";
  }

  let ai_response = null;
  if (decision === "ALLOWED" || decision === "SANITIZED_AND_ALLOWED") {
    ai_response = generateDevOpsResponse(sanitized_input, environment);
  }

  const log = new InspectionLog({
    request_id: "req_" + Math.random().toString(36).slice(2, 10),
    engineer_name,
    environment,
    raw_input,
    sanitized_input,
    detected_threats,
    risk_score: max_risk,
    decision,
    ai_response,
  });
  await log.save();

  if (decision === "PENDING_APPROVAL") {
    const queueItem = new ApprovalQueue({
      inspection_id: log._id,
      engineer_name,
      environment,
      proposed_command: sanitized_input,
      risk_score: max_risk,
      reason: `Policy required approval (max_risk ${max_risk})`,
      status: "PENDING",
    });
    await queueItem.save();
  }

  return log;
}

module.exports = { inspectPayload };
