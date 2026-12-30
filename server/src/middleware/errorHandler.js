const logger = require("../utils/logger");

const AppError = require("../utils/AppError");

const errorHandler = (err, req, res, next) => {
  if (res.headersSent) return next(err);
  logger.error("HTTP request failed", {
    method: req.method,
    route: req.route?.path,
    code: err.code,
    name: err.name,
    statusCode: err.statusCode,
  });

  if (["P2021", "P2022", "P1001", "P1002", "P2024"].includes(err.code || err.errorCode)) {
    return res.status(503).json({
      success: false,
      message: "Service is temporarily unavailable. Please try again shortly.",
    });
  }

  // Prisma-specific errors
  if (err.code === "P2002") {
    return res.status(409).json({
      success: false,
      message: "A record with this value already exists.",
    });
  }

  if (err.code === "P2025") {
    return res.status(404).json({
      success: false,
      message: "Record not found.",
    });
  }

  // JWT errors
  if (err.name === "JsonWebTokenError") {
    return res.status(401).json({
      success: false,
      message: "Invalid token.",
    });
  }

  if (err.name === "TokenExpiredError") {
    return res.status(401).json({
      success: false,
      message: "Session expired. Please log in again.",
    });
  }

  // Multer file upload errors
  if (err.code === "LIMIT_FILE_SIZE") {
    return res.status(400).json({
      success: false,
      message: "File too large. Maximum size is 10MB.",
    });
  }

  if (err instanceof AppError) {
    return res.status(err.statusCode).json({ success: false, message: err.message });
  }
  const publicErrors = {
    400: "The request is invalid.",
    403: "Access to this request is denied.",
    413: "The request is too large.",
    415: "The request format is not supported.",
  };
  const status = err.statusCode || err.status;
  if (Object.hasOwn(publicErrors, status)) {
    return res.status(status).json({ success: false, message: publicErrors[status] });
  }
  return res.status(500).json({ success: false, message: "Something went wrong on our end. Please try again." });
};

module.exports = errorHandler;
