const { test } = require("node:test");
const assert = require("node:assert/strict");
const errorHandler = require("../middleware/errorHandler");
const AppError = require("../utils/AppError");

function respond(error) {
  const res = {
    status(code) { this.code = code; return this; },
    json(body) { this.body = body; return this; },
  };
  errorHandler(error, { method: "GET", route: { path: "/:id" } }, res);
  return res;
}

test("missing Prisma columns return a redacted 503", () => {
  const error = Object.assign(new Error('Invalid invocation at /srv/app/session.js:12. Column "Order.idempotencyKey" does not exist.'), { code: "P2022" });
  assert.deepEqual(respond(error).body, {
    success: false,
    message: "Service is temporarily unavailable. Please try again shortly.",
  });
  assert.equal(respond(error).code, 503);
});

test("untrusted error metadata and raw messages stay out of the response", () => {
  const badJson = respond(Object.assign(new Error("request body contains private data"), { statusCode: 400 }));
  assert.equal(badJson.code, 400);
  assert.equal(badJson.body.message, "The request is invalid.");
  const duplicate = respond(Object.assign(new Error("database error"), { code: "P2002", meta: { target: "internal_constraint" } }));
  assert.equal(duplicate.code, 409);
  assert.equal(Object.hasOwn(duplicate.body, "field"), false);
});

test("explicitly public business conflicts keep their status and message", () => {
  const res = respond(new AppError("This session has been closed.", 409));
  assert.equal(res.code, 409);
  assert.equal(res.body.message, "This session has been closed.");
});
