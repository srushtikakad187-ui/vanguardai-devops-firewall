const mongoose = require("mongoose");

const ApprovalQueueSchema = new mongoose.Schema(
  {
    inspection_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "InspectionLog",
      required: true,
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
    proposed_command: {
      type: String,
      required: true,
    },
    risk_score: {
      type: Number,
      min: 0,
      max: 100,
      required: true,
    },
    reason: {
      type: String,
      required: true,
      trim: true,
    },
    status: {
      type: String,
      enum: ["PENDING", "APPROVED", "REJECTED"],
      default: "PENDING",
    },
    reviewer_name: {
      type: String,
      default: null,
      trim: true,
    },
    review_notes: {
      type: String,
      default: null,
      trim: true,
    },
    expires_at: {
      type: Date,
      default: () => Date.now() + 30 * 60 * 1000,
    },
    created_at: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: false }
);

ApprovalQueueSchema.index({ expires_at: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model("ApprovalQueue", ApprovalQueueSchema);
