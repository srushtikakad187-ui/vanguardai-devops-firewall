const router = require("express").Router();
const SecurityPolicy = require("../models/SecurityPolicy");
const { requireAdmin } = require("../middleware/rbac");

router.get("/", async (req, res) => {
  try {
    const policies = await SecurityPolicy.find().sort({ created_at: -1 });
    return res.json({ success: true, data: policies });
  } catch (err) {
    console.error("Policies list error:", err);
    return res.status(500).json({ success: false, error: err.message });
  }
});

router.post("/", requireAdmin, async (req, res) => {
  try {
    const policy = new SecurityPolicy(req.body);
    await policy.save();
    return res.status(201).json({ success: true, data: policy });
  } catch (err) {
    console.error("Policy create error:", err);
    return res.status(400).json({ success: false, error: err.message });
  }
});

router.patch("/:id", requireAdmin, async (req, res) => {
  try {
    const policy = await SecurityPolicy.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!policy) {
      return res.status(404).json({ success: false, error: "Policy not found" });
    }
    return res.json({ success: true, data: policy });
  } catch (err) {
    console.error("Policy update error:", err);
    return res.status(400).json({ success: false, error: err.message });
  }
});

module.exports = router;
