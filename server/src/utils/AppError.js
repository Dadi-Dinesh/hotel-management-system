// Use only for deliberate, customer-safe application messages.
class AppError extends Error {
  constructor(message, statusCode = 400, meta) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.isOperational = true;
    if (meta) this.meta = meta;
    Error.captureStackTrace?.(this, AppError);
  }
}

module.exports = AppError;
