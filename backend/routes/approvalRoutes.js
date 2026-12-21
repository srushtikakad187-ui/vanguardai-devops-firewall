const router = require("express").Router();
const ApprovalQueue = require("../models/ApprovalQueue");
const InspectionLog = require("../models/InspectionLog");
const { generateDevOpsResponse } = require("../services/mockDevOpsAI");
const { requireAdmin } = require("../middleware/rbac");

router.get("/", async (req, res) => {
  try {
    const items = await ApprovalQueue.find({ status: "PENDING" })
      .sort({ created_at: -1 })
      .lean();

    return res.json({ success: true, data: items });
  } catch (err) {
    console.error("Approvals list error:", err);
    return res.status(500).json({ success: false, error: err.message });
  }
});

router.post("/:id/decide", requireAdmin, async (req, res) => {
  try {
    const { status, reviewer_name, review_notes } = req.body;

    if (!status || !["APPROVED", "REJECTED"].includes(status)) {
      return res
        .status(400)
        .json({ success: false, error: 'status must be "APPROVED" or "REJECTED"' });
    }

    const item = await ApprovalQueue.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, error: "Approval not found" });
    }

    item.status = status;
    item.reviewer_name = reviewer_name || null;
    item.review_notes = review_notes || null;
    await item.save();

    const log = await InspectionLog.findById(item.inspection_id);
    if (log) {
      if (status === "APPROVED") {
        log.decision = "ALLOWED";
        log.ai_response = generateDevOpsResponse(log.sanitized_input, log.environment);
      } else {
        log.decision = "BLOCKED";
      }
      await log.save();
    }

    return res.json({ success: true, data: item });
  } catch (err) {
    console.error("Decide error:", err);
    return res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
