const { runAllocation } = require("../utils/algorithms");

function runAlgorithm(req, res, next) {
  try {
    const { algorithm, blocks, processes } = req.body || {};
    const result = runAllocation(algorithm, blocks, processes);
    res.json(result);
  } catch (error) {
    error.status = 400;
    next(error);
  }
}

module.exports = { runAlgorithm };
