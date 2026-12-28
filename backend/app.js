const express = require("express");
const cors = require("cors");
const healthRoutes = require("./routes/healthRoutes");
const algorithmRoutes = require("./routes/algorithmRoutes");
const authRoutes = require("./routes/authRoutes");
const simulationRoutes = require("./routes/simulationRoutes");
const { notFound, errorHandler } = require("./middleware/errorHandler");

const app = express();

app.use(cors({
  origin: process.env.CLIENT_ORIGIN || "http://localhost:5173"
}));
app.use(express.json({ limit: "1mb" }));

app.get("/", (req, res) => {
  res.json({ message: "Welcome to the MemLab API." });
});
app.use("/api/health", healthRoutes);
app.use("/api/algorithms", algorithmRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/simulations", simulationRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
