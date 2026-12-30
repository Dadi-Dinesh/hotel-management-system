# ServeSync pre-deployment audit

November 16, 2026. Reviewed `main` at `a0e7edc` with existing frontend redesign changes and an unrelated untracked directory. The screenshot files described in the brief were absent from the attachment folder. The error text in the brief and the corresponding source code were used to trace the fault.

## A. Overall readiness

The deployed database is outside this verification boundary. Its compatibility with the current Prisma client is unknown. The reported missing column is a release blocker for the customer path.

## B. Critical issues

- The reported `Order.idempotencyKey` error is consistent with a client/schema mismatch. The Prisma Order model and generated Prisma 6.19.3 client contain `idempotencyKey` and `requestHash`; session reads include complete Order records, so this affects both reading session history and creating orders. The repository contains an additive SQL patch and lacks a migration baseline. The affected database may be behind, partially migrated, or reached through the wrong database/schema. The connection and actual columns were not inspected.
- Order placement still requires the idempotency key and the scoped unique index. A successful deployment requires confirmation of both columns and the index first.

## C. High-priority issues

- Development error responses exposed raw exception text. Session and menu pages also displayed arbitrary upstream error messages. Redacted unexpected API errors in all runtime modes and used status-based guest-facing copy. Missing tables/columns and common connection failures produce a 503 response with a retry message.
- Readiness previously checked only connectivity. `/api/health` and `/api/health/db` now also probe the Order columns and require a valid, ready, full-table unique index on the intended keys. The success branch and real catalog query against PostgreSQL remain unverified.
- The current npm registry report contains three high findings in the server Prisma CLI dependency chain. The major upgrade remains a separately tested deployment task.

## D. Medium and low-priority issues

- The guest menu used a generic select and did not preview dish descriptions. Added horizontally navigable categories, restaurant/table context, short descriptions, clear prices and order review, and a more explicit tracking header. The Dhaba still has its name and logo. Guest screens use the emerald theme.
- Printer API exceptions could return raw hardware error text. The API now sends a safe operation failure message and logs the action, error name and code. Physical printing remains pending.
- Client advisories total seven moderate. Server advisories also include two moderate. The printer lockfile reported zero. The two largest public images are each about 1.2 MB. No production traffic/profile measurements or complete dependency-usage inventory were made.
- ESLint reports 85 warnings. Prisma reports a package configuration deprecation.

## E. Exact fixes

- Classified schema and connectivity failures as temporary API unavailability and passed unexpected authorization lookup errors to centralized handling. Kept explicit validation and business conflict responses. Preserved the same-key retry state on ambiguous submissions.
- Added readiness checks and a deployment runbook for the schema and index rollout. No SQL patch was applied.
- Updated guest menu navigation, item presentation, checkout wording and order tracking. Retained the existing cart and order submission handlers, Socket.IO integration and billing flow.

## F. Files modified in this pass

- Server behavior — `server/src/controllers/health.controller.js`, `server/src/controllers/printer.controller.js`, `server/src/middleware/customerAccess.js`, `server/src/middleware/errorHandler.js`, `server/src/services/customerAccess.js`, `server/src/services/orderIdempotency.js`, `server/src/utils/AppError.js`.
- Guest UI — `client/app/components/CartDrawer.jsx`, `client/app/components/CategoryTabs.jsx`, `client/app/components/MenuCard.tsx`, `client/app/components/customer/CustomerMenu.jsx`, `client/app/components/customer/CustomerOrders.jsx`, `client/app/components/customer/customer.module.css`, `client/app/globals.css`, `client/public/product/guest-menu.webp`.
- Guest failures — `client/app/lib/customerError.mjs`, `client/app/restaurant/[slug]/table/[code]/page.js`, `client/app/table/[code]/page.js`.
- Tests and deployment notes — `server/src/__tests__/errorHandler.test.js`, `client/tests/customerError.test.mjs`, `server/.env.example`, `docs/DEPLOYMENT.md`, and this report.

## G. Database schema and migration

Generated Prisma metadata confirms both nullable string fields and the expected compound key. Docker's daemon was unavailable and no isolated PostgreSQL service was confirmed. The PostgreSQL suite skipped. No configured database, production instance, or shared Neon database was contacted. No seed, DDL, or migration ran. See the [operator procedure](DEPLOYMENT.md#operator-procedure-for-an-existing-order-table) for safe schema preflight, backup, concurrent index strategy, verification and rollback.

## H. Security audit

Current fixtures cover customer capability validation, role and tenant boundaries, revoked/demoted staff, expired tokens, foreign socket joins and order/session access, guarded bill replay and idempotency. Source review confirmed bcrypt and JWT validation, tenant-scoped socket rooms, origin restrictions, per-process rate limits, image upload bounds and independent printer authentication. HTTP smoke checks confirmed selected anonymous boundaries and origin restrictions. Server and guest regression tests check error redaction. This is scoped source and fixture verification. Full authenticated cross-tenant REST, real database concurrency, proxy handling, upload content validation and real WebSocket reconnection remain open. Review repository history and rotate the previously tracked printer key and historical seed credentials if still in use.

## I. Backend tests

`npm test` with `DATABASE_URL_TEST` unset — **88 passed, 0 failed, 1 skipped**. The skip represents the PostgreSQL integration suite.

## J. Frontend tests

`node --test tests/*test*` — **20 passed, 0 failed, 0 skipped**.

## K. Build, lint and type checks

Next.js production build passed. Standalone frontend TypeScript and ESLint passed with 0 lint errors and 85 warnings. Server, Prisma scripts and printer agent JavaScript syntax checks passed. Prisma validation and client generation passed with a placeholder database URL. Backend production-mode startup and 13 loopback HTTP checks passed using a deliberately unavailable database target.

## L. Responsive results

Chrome loaded 10 selected routes at 360, 390, 430, 768, 1366 and 1920 px with no page-level horizontal overflow or reported browser exceptions. Pages included landing, demo, registration, platform dashboard, admin dashboard/menu, captain, kitchen, guest menu, and guest orders. This used local read-only fixtures for authenticated and database-backed views. Tested showcase keyboard navigation, mobile menu toggle/Escape and platform drawer. Screen-by-screen authentication, printer and admin CRUD controls were outside this browser sample.

## M. Customer ordering

Verified guest menu rendering, adding an item and opening the cart with local fixtures. An upstream failure fixture containing Prisma and filesystem text rendered a safe temporary service message. Full QR scan, durable order commit, concurrent retries, bill handling, thank-you flow and preservation of history require isolated PostgreSQL and remain unverified.

## N. Kitchen and captain

Verified fixture-backed layouts and kitchen view switching. Test suites cover staff event scope and authorization. Real order updates and staff transitions from a live guest session remain unverified.

## O. Printer and Socket.IO

Reviewed key configuration and queue architecture. The demo agent rejects absent or invalid configured credentials. Verified Socket.IO polling origin allow/deny on the actual local backend and broadcast authorization in fixtures. Hosted WebSockets, hardware callbacks, reconnection, print output and offline printer recovery remain unverified.

## P. Environment and deployment

Reviewed Vercel and Render command configuration, public client URL setup, backend CORS/health, server-only credentials, and the placeholder examples. No hosted deployment configuration or credentials were opened. Set all three public frontend URLs explicitly at build time to avoid repository fallback URLs. [Deployment guide](DEPLOYMENT.md)

## Q. Remaining unverified

Database compatibility and lock behavior, full live customer and staff lifecycle, authenticated mutations across all portals, hosted Vercel/Render integration, reverse proxy configuration, Cloudinary and messaging delivery, printer hardware, complete control-by-control and accessibility coverage, and production load.

## R. Manual steps before deployment

1. Have the database owner verify the target and back up or establish a recoverable maintenance point. Rehearse the additive patch and index rollout in isolated PostgreSQL.
2. Apply the approved database change before releasing the API. Confirm the nullable columns and valid unique index, then check readiness on the intended schema.
3. Run the isolated PostgreSQL suite and verify the full QR-to-closed-table workflow, including concurrent orders, bill handling, next guest, and historical records.
4. Resolve the outstanding Prisma advisories and rotate historical printer and demo credentials where applicable. Verify actual hosting, HTTPS origins, WebSockets, uploads, and required hardware integrations in staging.

## S. Final Git status

Work remains unstaged on `main`. The prior frontend redesign and unrelated untracked directory remain in place. Nothing was committed or deployed.

## T. Recommendation

**NOT READY FOR DEPLOYMENT.**
