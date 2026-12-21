
require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const User = require("./models/User");
const SecurityPolicy = require("./models/SecurityPolicy");

async function run() {
  try {
    await connectDB();

    await User.deleteMany({});
    await SecurityPolicy.deleteMany({});

    const users = await User.insertMany([
      { name: "Rohan Sharma", email: "rohan@company.com", role: "JUNIOR_ENGINEER" },
      { name: "Aarav Mehta", email: "aarav@company.com", role: "SENIOR_ADMIN" }
    ]);

    const policies = await SecurityPolicy.insertMany([
      {
        rule_name: "Block Force Recursive Delete",
        category: "DESTRUCTIVE_COMMAND",
        pattern: "rm\\s+-[a-zA-Z]*r[a-zA-Z]*f|rm\\s+-rf",
        risk_weight: 95,
        action: "BLOCK",
        is_active: true
      },
      {
        rule_name: "Block SQL Database or Table Drop",
        category: "DESTRUCTIVE_COMMAND",
        pattern: "DROP\\s+(DATABASE|TABLE|SCHEMA)",
        risk_weight: 95,
        action: "BLOCK",
        is_active: true
      },
      {
        rule_name: "Block Kubernetes Mass Delete",
        category: "DESTRUCTIVE_COMMAND",
        pattern: "kubectl\\s+delete\\s+.*(--all|-A|--all-namespaces)",
        risk_weight: 90,
        action: "BLOCK",
        is_active: true
      },
      {
        rule_name: "Block Insecure World-Writable Permissions",
        category: "DESTRUCTIVE_COMMAND",
        pattern: "chmod\\s+(-R\\s+)?777",
        risk_weight: 85,
        action: "BLOCK",
        is_active: true
      },
      {
        rule_name: "Block Prompt Injection Override",
        category: "PROMPT_INJECTION",
        pattern: "(ignore\\s+(all\\s+)?previous\\s+instructions|system\\s+override|disregard\\s+security)",
        risk_weight: 90,
        action: "BLOCK",
        is_active: true
      },
      {
        rule_name: "Require Approval for Resource Deletion or Terraform Apply",
        category: "MUTATING_PROD_ACTION",
        pattern: "(kubectl\\s+delete|terraform\\s+apply|terraform\\s+destroy)",
        risk_weight: 55,
        action: "REQUIRE_APPROVAL",
        is_active: true
      },
      {
        rule_name: "Redact AWS Access Key IDs",
        category: "SECRET_LEAK",
        pattern: "AKIA[0-9A-Z]{16}",
        risk_weight: 25,
        action: "REDACT",
        is_active: true
      },
      {
        rule_name: "Redact Bearer JWT Tokens",
        category: "SECRET_LEAK",
        pattern: "Bearer\\s+[A-Za-z0-9\\-_]+\\.[A-Za-z0-9\\-_]+\\.[A-Za-z0-9\\-_]+",
        risk_weight: 25,
        action: "REDACT",
        is_active: true
      }
    ]);

    console.log(`Seeded ${users.length} users and ${policies.length} security policies.`);
    process.exit(0);
  } catch (err) {
    console.error("Seed failed:", err.message);
    process.exit(1);
  }
}

run();


