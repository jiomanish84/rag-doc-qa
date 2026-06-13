require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const usersRoutes = require("./routes/users");
const documentsRoutes = require("./routes/documents");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Connect to MongoDB
connectDB();

// Routes
app.use("/api/users", usersRoutes);
app.use("/api/documents", documentsRoutes);

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "Backend is running" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
