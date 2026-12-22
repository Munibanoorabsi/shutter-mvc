const path = require("path");
const mongoose = require("mongoose");

const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/shutter";

// 1) Try a real MongoDB (local install or Docker).
// 2) If there is none, start a built-in MongoDB that saves into ./data,
//    so the app runs with only Node.js installed.
async function connectDB() {
  try {
    await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 2000 });
    console.log("MongoDB connected:", MONGO_URI);
  } catch (err) {
    console.log("No MongoDB found at", MONGO_URI, "- starting the built-in one (first time downloads it, please wait)...");
    try {
      const { MongoMemoryServer } = require("mongodb-memory-server");
      const dbPath = path.join(__dirname, "..", "data");
      require("fs").mkdirSync(dbPath, { recursive: true });
      const server = await MongoMemoryServer.create({
        instance: { dbPath, storageEngine: "wiredTiger", dbName: "shutter" },
      });
      await mongoose.connect(server.getUri("shutter"));
      console.log("Built-in MongoDB connected (data saved in ./data)");
      const stop = async () => { await mongoose.disconnect(); await server.stop({ doCleanup: false }); process.exit(0); };
      process.on("SIGINT", stop);
      process.on("SIGTERM", stop);
    } catch (err2) {
      console.log("MongoDB connection failed:", err2.message);
      process.exit(1);
    }
  }
}

module.exports = connectDB;
