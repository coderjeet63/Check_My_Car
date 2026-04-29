const mongoose = require("mongoose");
require("dotenv").config();


// Database connection URL with the database name
const dbURI = process.env.MONGO_URI;
// Connect to MongoDB
if (!dbURI) {
  console.error("MONGO_URI is not set. Database connection skipped.");
} else {
  mongoose.connect(dbURI, { serverSelectionTimeoutMS: 5000 }).catch((err) => {
    console.error("Initial mongoose connect error:", err.message);
  });
}

// Get the default connection
const db = mongoose.connection;

// Event listeners for database connection
db.on("connected", () => {
  console.log(`Mongoose connected to ${dbURI}`);
});

db.on("error", (err) => {
  console.error("Mongoose connection error:", err);
});

db.on("disconnected", () => {
  console.log("Mongoose disconnected");
});

// Handle disconnection
db.on("close", () => {
  console.log("Mongoose connection closed");
});

// Close the Mongoose connection when Node process ends
process.on("SIGINT", () => {
  db.close(() => {
    console.log("Mongoose connection disconnected through app termination");
    process.exit(0);
  });
});

// Export the Mongoose connection
module.exports = db;
