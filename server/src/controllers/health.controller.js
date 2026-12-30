/**
 * health.controller — production health endpoints (Phase 12). Every check
 * here is real (a live DB query, the actual Socket.IO instance, the actual
 * printer-agent connection state) — never a hardcoded "ok".
 */
const prisma = require("../config/db");
const logger = require("../utils/logger");
const { getIO } = require("../socket");
const printerService = require("../services/printer/printerService");

const startedAt = Date.now();

async function checkDatabase() {
  const start = Date.now();
  try {
    // Resolve the exact Order relation on this connection's search path.
    await prisma.$queryRaw`SELECT "idempotencyKey", "requestHash" FROM "Order" LIMIT 0`;
    const [schema] = await prisma.$queryRaw`
      SELECT EXISTS (
        SELECT 1 FROM pg_index idx
        JOIN pg_class name ON name.oid = idx.indexrelid
        WHERE idx.indrelid = to_regclass('"Order"')
          AND name.relname = 'Order_restaurantId_sessionId_idempotencyKey_key'
          AND idx.indisunique AND idx.indisvalid AND idx.indisready
          AND idx.indpred IS NULL AND idx.indexprs IS NULL
          AND idx.indnkeyatts = 3
          AND ARRAY(
            SELECT attr.attname::text
            FROM unnest(idx.indkey) WITH ORDINALITY AS index_key(attnum, pos)
            JOIN pg_attribute attr ON attr.attrelid = idx.indrelid AND attr.attnum = index_key.attnum
            WHERE index_key.pos <= idx.indnkeyatts
            ORDER BY index_key.pos
          ) = ARRAY['restaurantId', 'sessionId', 'idempotencyKey']
      ) AS ready
    `;
    if (!schema?.ready) {
      logger.error("Order idempotency index is missing or incompatible");
      return { status: "down" };
    }
    return { status: "up", latencyMs: Date.now() - start };
  } catch (error) {
    logger.warn("Database readiness check failed", { code: error.code || error.errorCode, databaseCode: error.meta?.code });
    return { status: "down" };
  }
}

function checkSocket() {
  try {
    const io = getIO();
    return { status: "up", connectedClients: io.engine?.clientsCount ?? null };
  } catch {
    return { status: "down" };
  }
}

function checkPrinter() {
  try {
    const status = printerService.getStatus();
    return {
      // The printer agent is an optional piece of hardware — "not connected"
      // is a normal, healthy state for a restaurant using browser/PDF
      // printing instead, so it's reported but never fails the health check.
      status: status.connected ? "connected" : "disconnected",
      kitchenMode: status.kitchenMode,
    };
  } catch {
    return { status: "unknown" };
  }
}

/**
 * Overall health — GET /api/health
 * Returns 200 when the API itself and the database (the two things every
 * request actually depends on) are healthy; 503 otherwise. Socket and
 * printer are reported but never bring the overall status down — a
 * restaurant using browser printing with no agent connected is healthy.
 */
const getHealth = async (req, res) => {
  const [database] = await Promise.all([checkDatabase()]);
  const socket = checkSocket();
  const printer = checkPrinter();

  const healthy = database.status === "up";

  res.status(healthy ? 200 : 503).json({
    success: healthy,
    status: healthy ? "healthy" : "unhealthy",
    uptimeSeconds: Math.round((Date.now() - startedAt) / 1000),
    timestamp: new Date().toISOString(),
    checks: { database, socket, printer },
  });
};

const getDatabaseHealth = async (req, res) => {
  const result = await checkDatabase();
  res.status(result.status === "up" ? 200 : 503).json({ success: result.status === "up", ...result });
};

const getSocketHealth = (req, res) => {
  const result = checkSocket();
  res.status(result.status === "up" ? 200 : 503).json({ success: result.status === "up", ...result });
};

const getPrinterHealth = (req, res) => {
  const result = checkPrinter();
  res.status(200).json({ success: true, ...result });
};

module.exports = { getHealth, getDatabaseHealth, getSocketHealth, getPrinterHealth };
