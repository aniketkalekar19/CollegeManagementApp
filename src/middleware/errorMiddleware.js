function notFound(req, _res, next) {
  next(Object.assign(new Error(`Route not found: ${req.method} ${req.originalUrl}`), { statusCode: 404 }));
}

function errorHandler(error, _req, res, _next) {
  let status = error.statusCode || 500;
  let message = error.message || "Internal server error";
  let details = error.details;
  if (error.code === 11000) { status = 409; message = "A record with that value already exists"; }
  if (error.code === "23505") { status = 409; message = "A record with that value already exists"; }
  if (error.code === "23503") { status = 409; message = "This account is linked to existing records and cannot be deleted yet"; }
  if (error.code === "23514" || error.code === "22P02") { status = 400; message = error.message; }
  if (error.name === "ValidationError") { status = 400; message = "Validation failed"; details = Object.values(error.errors).map((item) => item.message); }
  if (error.name === "CastError") { status = 400; message = "Invalid resource ID"; }
  if (status === 500) console.error(error);
  res.status(status).json({ error: message, ...(details ? { details } : {}) });
}

module.exports = { notFound, errorHandler };
