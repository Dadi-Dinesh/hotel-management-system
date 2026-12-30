const { verifyCustomerAccess } = require("../services/customerAccess");
const AppError = require("../utils/AppError");

function customerAccess({ allowClosed = false } = {}) {
  return async (req, res, next) => {
    try {
      const sessionId = req.params.id || req.body?.sessionId;
      if (!sessionId) return res.status(400).json({ success: false, message: "Session is required." });
      req.customerContext = await verifyCustomerAccess(req.headers["x-customer-access"] || req.body?.customerAccess, sessionId, { allowClosed });
      next();
    } catch (error) {
      if (!(error instanceof AppError)) return next(error);
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
  };
}
module.exports = { customerAccess };
