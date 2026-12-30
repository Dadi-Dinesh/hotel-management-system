const { createHash } = require("crypto");
const AppError = require("../utils/AppError");
const include = { items: { include: { menuItem: true } }, session: { include: { table: true } } };
function describeRequest(key, items) {
  if (typeof key !== "string" || !/^[a-zA-Z0-9_-]{16,128}$/.test(key)) {
    throw new AppError("A valid Idempotency-Key header is required.", 400);
  }
  const normalized = items.map(({ menuItemId, quantity }) => ({ menuItemId, quantity })).sort((a,b) => a.menuItemId.localeCompare(b.menuItemId));
  const requestHash = createHash("sha256").update(JSON.stringify(normalized)).digest("hex");
  return { idempotencyKey: key, requestHash };
}
async function findReplay(db, session, request) {
  const order = await db.order.findUnique({ where: { restaurantId_sessionId_idempotencyKey: {
    restaurantId: session.restaurantId, sessionId: session.id, idempotencyKey: request.idempotencyKey,
  } }, include });
  if (order && order.requestHash !== request.requestHash) {
    throw new AppError("This request key was already used for a different order.", 409);
  }
  return order;
}
module.exports = { describeRequest, findReplay };
