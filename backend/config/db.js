const mongoose = require("mongoose");

const connectDB = async () => {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    throw new Error("MONGO_URI environment variable is not defined");
  }

  await mongoose.connect(uri, {
    dbName: "ai_devops_firewall",
  });
};

module.exports = connectDB;
