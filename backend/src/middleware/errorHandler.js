const logger = require("./logger");

/** Catches any route/path that doesn't exist. */
function notFound(req, res, next) {
  res.status(404);
  const msg = `Route not found - ${req.method} ${req.originalUrl}`;
  logger.warn(msg);
  next(new Error(msg));
}

/** Central error handler. Any thrown error (or next(err)) ends up here. */
function errorHandler(err, req, res, next) {
  // Order of precedence: explicit err.statusCode -> status already set on res -> 500
  let statusCode = err.statusCode || (res.statusCode && res.statusCode !== 200 ? res.statusCode : 500);
  let message = err.message || "Server error";

  if (err.name === "CastError") {
    statusCode = 404;
    message = "Resource not found";
  }

  if (err.name === "ValidationError") {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((val) => val.message)
      .join(", ");
  }

  if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyValue || {})[0];
    message = field ? `${field} '${err.keyValue[field]}' is already in use` : "Duplicate field value";
  }

  // Multer (file upload) errors
  if (err.name === "MulterError") {
    statusCode = 400;
    message = err.code === "LIMIT_FILE_SIZE" ? "File is too large" : err.message;
  }

  // Body too large / malformed JSON from express.json()
  if (err.type === "entity.too.large") {
    statusCode = 413;
    message = "Request body is too large";
  }
  if (err.type === "entity.parse.failed") {
    statusCode = 400;
    message = "Malformed JSON body";
  }

  // Log every error message to logger file and terminal
  const errLogMessage = `[${statusCode}] ${req.method} ${req.originalUrl || req.url} - ${message}${err.stack && statusCode >= 500 ? `\n${err.stack}` : ""}`;
  logger.error(errLogMessage);

  if (statusCode >= 500) console.error(err);

  res.status(statusCode).json({
    success: false,
    message,
    stack: process.env.NODE_ENV === "production" ? undefined : err.stack,
  });
}

module.exports = { notFound, errorHandler };
