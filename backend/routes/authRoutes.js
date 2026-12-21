const express = require("express");
const router = express.Router();
const User = require("../models/User");

const CREDENTIALS = {
  "rohan@company.com": "Rohan@123",
  "aarav@company.com": "Aarav@123",
};

router.post("/login", async (req, res) => {
  try {
    const { email, password, role } = req.body;
    const normalizedEmail = email?.toLowerCase().trim();

    if (!normalizedEmail || !password || !role) {
      return res.status(400).json({
        success: false,
        message: "Please select a role and enter both email and password.",
      });
    }

    const user = await User.findOne({ email: normalizedEmail });
    const expectedPassword = CREDENTIALS[normalizedEmail];

    if (!user || !expectedPassword || password !== expectedPassword) {
      return res.status(401).json({
        success: false,
        message: "Invalid email ID or password.",
      });
    }

    const normalizedUserRole = user.role === "SENIOR_ADMIN" ? "ADMIN" : user.role;
    if (normalizedUserRole !== role) {
      return res.status(403).json({
        success: false,
        message: `Role mismatch: This account is registered as ${normalizedUserRole}, not ${role}.`,
      });
    }

    res.json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: normalizedUserRole,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
