import { test } from "node:test";
import assert from "node:assert/strict";
import { customerError } from "../app/lib/customerError.mjs";

test("customer errors do not display upstream Prisma messages or local paths", () => {
  const raw = 'Invalid invocation at /srv/app/session.js:12. Column "Order.idempotencyKey" does not exist.';
  for (const status of [400, 403, 500, 503]) {
    const message = customerError({ message: raw, response: { status, data: { message: raw } } }, "Could not load the menu.");
    assert.doesNotMatch(message, /Prisma|Order\.idempotencyKey|\/srv\//);
  }
});

test("customer errors distinguish invalid QR access from a temporary outage", () => {
  assert.match(customerError({ response: { status: 403 } }), /Scan the QR code/);
  assert.match(customerError({ response: { status: 503 } }), /temporarily unavailable/);
  assert.match(customerError({ code: "ERR_NETWORK" }), /couldn’t connect right now/);
  assert.match(customerError({ response: { status: 401 } }), /session has expired/);
  assert.match(customerError({ response: { status: 404 } }), /check your table number/);
});
