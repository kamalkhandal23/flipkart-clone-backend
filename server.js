const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");
const bodyParser = require("body-parser");


dotenv.config();

if (!process.env.DB_HOST) {
  console.error("❌ .env file not loaded properly!");
} else {
  console.log("✅ ENV Loaded:", process.env.DB_HOST, process.env.DB_USER, process.env.DB_NAME);
}

// Import routes
const cartRoutes = require("./routes/cart");
const authRoutes = require("./routes/authRoutes");

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
app.use(bodyParser.json());

// Routes
app.use("/api", authRoutes);
app.use("/cart", cartRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server is running on port ${PORT}`);
});
