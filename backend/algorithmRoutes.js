const express = require("express");
const { runAlgorithm } = require("../controllers/algorithmController");
const router = express.Router();

router.post("/run", runAlgorithm);

module.exports = router;
