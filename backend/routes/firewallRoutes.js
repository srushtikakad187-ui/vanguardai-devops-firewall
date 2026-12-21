const router = require("express").Router();
const { inspectPayload } = require("../services/firewallEngine");
const InspectionLog = require("../models/InspectionLog");

router.post("/inspect", async (req, res) => {
  try {
    const { engineer_name, environment, raw_input } = req.body;

    if (!engineer_name || !environment || !raw_input) {
      return res
        .status(400)
        .json({ success: false, error: "engineer_name, environment, and raw_input are required" });
    }

    const data = await inspectPayload({ engineer_name, environment, raw_input });
    return res.json({ success: true, data });
  } catch (err) {
    console.error("Inspect error:", err);
    return res.status(500).json({ success: false, error: err.message });
  }
});

router.get("/logs", async (req, res) => {
  try {
    const filter = {};
    if (req.query.environment) filter.environment = req.query.environment;
    if (req.query.decision) filter.decision = req.query.decision;

    const logs = await InspectionLog.find(filter)
      .sort({ created_at: -1 })
      .limit(50)
      .lean();

    return res.json({ success: true, data: logs });
  } catch (err) {
    console.error("Logs error:", err);
    return res.status(500).json({ success: false, error: err.message });
  }
});

router.get("/analytics", async (req, res) => {
  try {
    const stats = await InspectionLog.aggregate([
      {
        $group: {
          _id: null,
          total_scans: { $sum: 1 },
          blocked_count: {
            $sum: { $cond: [{ $eq: ["$decision", "BLOCKED"] }, 1, 0] },
          },
          pending_count: {
            $sum: { $cond: [{ $eq: ["$decision", "PENDING_APPROVAL"] }, 1, 0] },
          },
          allowed_count: {
            $sum: {
              $cond: [
                {
                  $or: [
                    { $eq: ["$decision", "ALLOWED"] },
                    { $eq: ["$decision", "SANITIZED_AND_ALLOWED"] },
                  ],
                },
                1,
                0,
              ],
            },
          },
          secrets_redacted_count: {
            $sum: {
              $cond: [{ $eq: ["$decision", "SANITIZED_AND_ALLOWED"] }, 1, 0],
            },
          },
        },
      },
    ]);

    const threatsByCategory = await InspectionLog.aggregate([
      { $unwind: "$detected_threats" },
      {
        $group: {
          _id: "$detected_threats.category",
          count: { $sum: 1 },
        },
      },
      {
        $project: {
          category: "$_id",
          count: 1,
          _id: 0,
        },
      },
    ]);

    const result = stats[0] || {
      total_scans: 0,
      blocked_count: 0,
      pending_count: 0,
      allowed_count: 0,
      secrets_redacted_count: 0,
    };

    return res.json({
      success: true,
      data: {
        ...result,
        threats_by_category: threatsByCategory,
      },
    });
  } catch (err) {
    console.error("Analytics error:", err);
    return res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
