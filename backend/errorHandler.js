function notFound(req, res) {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
}

function errorHandler(error, req, res, next) {
  console.error(error);
  const status = Number.isInteger(error.status) ? error.status : 500;
  const message = status === 500 ? "Internal server error." : error.message;
  res.status(status).json({ error: message });
}

module.exports = { notFound, errorHandler };
