// Applies 20261020_order_idempotency.sql to the database in DATABASE_URL.
//   node prisma/patches/apply-order-idempotency.js            -> dry run: shows target + current state only
//   node prisma/patches/apply-order-idempotency.js --apply    -> applies the patch (back up the database first)
// Additive and re-runnable: adds two nullable columns and one unique index; no rows are changed.
require("dotenv").config();
const fs = require("fs");
const path = require("path");
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();
const apply = process.argv.includes("--apply");

async function columns() {
  const rows = await prisma.$queryRaw`
    SELECT column_name FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'Order'
      AND column_name IN ('idempotencyKey', 'requestHash')`;
  return rows.map(r => r.column_name).sort();
}

(async () => {
  const url = new URL(process.env.DATABASE_URL);
  console.log(`Target: ${url.hostname}${url.pathname}`);
  const before = await columns();
  console.log(`Existing idempotency columns: ${before.join(", ") || "none"}`);
  if (!apply) {
    console.log("Dry run. Re-run with --apply to apply the patch (take a backup first).");
    return;
  }
  const sql = fs.readFileSync(path.join(__dirname, "20261020_order_idempotency.sql"), "utf8");
  const statements = sql.replace(/--.*$/gm, "").split(";").map(s => s.trim())
    .filter(s => s && !/^(BEGIN|COMMIT)$/i.test(s));
  await prisma.$transaction(statements.map(s => prisma.$executeRawUnsafe(s)));
  console.log(`Now present: ${(await columns()).join(", ")}`);
})().catch(e => { console.error("Patch failed:", e.code || e.name); process.exitCode = 1; })
  .finally(() => prisma.$disconnect());
