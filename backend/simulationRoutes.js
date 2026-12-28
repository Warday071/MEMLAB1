const express = require("express");
const requireAuth = require("../middleware/auth");
const {
  createSimulation,
  listSimulations,
  getSimulation
} = require("../controllers/simulationController");
const router = express.Router();

router.use(requireAuth);
router.post("/", createSimulation);
router.get("/", listSimulations);
router.get("/:id", getSimulation);

module.exports = router;
