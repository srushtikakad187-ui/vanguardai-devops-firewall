require("dotenv").config();

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const firewallRoutes = require("./routes/firewallRoutes");
const approvalRoutes = require("./routes/approvalRoutes");
const policyRoutes = require("./routes/policyRoutes");

const app = express();
const PORT = process.env.PORT || 5000;

connectDB();

app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "ai-devops-firewall-backend" });
});

app.use("/api/firewall", firewallRoutes);
app.use("/api/approvals", approvalRoutes);
app.use("/api/policies", policyRoutes);
const authRoutes = require("./routes/authRoutes");
app.use("/api/auth", authRoutes);
const integrationRoutes = require("./routes/integrationRoutes");
app.use("/api/integrations", integrationRoutes);



app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = app;
