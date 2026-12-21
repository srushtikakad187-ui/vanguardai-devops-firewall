const mongoose = require("mongoose");

const InspectionLogSchema = new mongoose.Schema(
  {
    request_id: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    engineer_name: {
      type: String,
      required: true,
      trim: true,
    },
    environment: {
      type: String,
      enum: ["development", "staging", "production"],
      required: true,
    },
    raw_input: {
      type: String,
      required: true,
    },
    sanitized_input: {
      type: String,
      default: null,
    },
    detected_threats: [
      {
        category: { type: String, required: true },
        matched_token: { type: String, required: true },
        severity: { type: String, required: true },
        rule_name: { type: String, required: true },
      },
    ],
    risk_score: {
      type: Number,
      min: 0,
      max: 100,
      required: true,
    },
    decision: {
      type: String,
      enum: [
        "ALLOWED",
        "SANITIZED_AND_ALLOWED",
        "PENDING_APPROVAL",
        "BLOCKED",
      ],
      required: true,
    },
    ai_response: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    created_at: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: false }
);

InspectionLogSchema.index({ environment: 1, decision: 1, created_at: -1 });

module.exports = mongoose.model("InspectionLog", InspectionLogSchema);
