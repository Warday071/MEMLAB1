const pool = require("../config/db");
const { runAllocation } = require("../utils/algorithms");

async function createSimulation(req, res, next) {
  try {
    const { algorithm, blocks, processes } = req.body || {};
    const result = runAllocation(algorithm, blocks, processes);
    const saved = await pool.query(
      `INSERT INTO simulation_runs (user_id, algorithm, input_data, result_data)
       VALUES ($1, $2, $3, $4)
       RETURNING id, algorithm, input_data, result_data, created_at`,
      [req.user.id, algorithm, JSON.stringify({ blocks, processes }), JSON.stringify(result)]
    );
    res.status(201).json({ simulation: saved.rows[0] });
  } catch (error) {
    if (!error.status) error.status = 400;
    next(error);
  }
}

async function listSimulations(req, res, next) {
  try {
    const result = await pool.query(
      `SELECT id, algorithm, input_data, result_data, created_at
       FROM simulation_runs WHERE user_id = $1 ORDER BY created_at DESC`,
      [req.user.id]
    );
    res.json({ simulations: result.rows });
  } catch (error) {
    next(error);
  }
}

async function getSimulation(req, res, next) {
  try {
    const result = await pool.query(
      `SELECT id, algorithm, input_data, result_data, created_at
       FROM simulation_runs WHERE id = $1 AND user_id = $2`,
      [req.params.id, req.user.id]
    );
    if (!result.rows[0]) return res.status(404).json({ error: "Simulation not found." });
    res.json({ simulation: result.rows[0] });
  } catch (error) {
    next(error);
  }
}

module.exports = { createSimulation, listSimulations, getSimulation };
