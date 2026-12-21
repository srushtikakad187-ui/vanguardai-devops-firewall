const mongoose = require("mongoose");

const SecurityPolicySchema = new mongoose.Schema(
  {
    rule_name: {
      type: String,
      required: true,
      trim: true,
      unique: true,
    },
    category: {
      type: String,
      enum: [
        "DESTRUCTIVE_COMMAND",
        "PROMPT_INJECTION",
        "SECRET_LEAK",
        "MUTATING_PROD_ACTION",
      ],
      required: true,
    },
    pattern: {
      type: String,
      required: true,
    },
    risk_weight: {
      type: Number,
      min: 0,
      max: 100,
      required: true,
    },
    action: {
      type: String,
      enum: ["BLOCK", "REDACT", "REQUIRE_APPROVAL"],
      required: true,
    },
    is_active: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: false }
);

module.exports = mongoose.model("SecurityPolicy", SecurityPolicySchema);
