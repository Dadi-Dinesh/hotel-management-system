const { test } = require("node:test");
const assert = require("node:assert/strict");
const { randomUUID } = require("node:crypto");
const jwt = require("jsonwebtoken");

const port = process.env.SERVESYNC_AUTH_TEST_PORT;
test("staff login and authorization against a seeded local API", { skip: !port }, async () => {
  assert.match(port, /^\d{4,5}$/);
  const base = `http://127.0.0.1:${port}/api`;
  const origin = "http://127.0.0.1:3000";
  const password = process.env.DEMO_SEED_PASSWORD;
  assert.ok(password && process.env.JWT_SECRET);
  const request = async (path, { token, body, method, headers = {} } = {}) => {
    const res = await fetch(base + path, {
      method: method || (body ? "POST" : "GET"),
      headers: { origin, ...(body && { "content-type": "application/json" }),
        ...(token && { authorization: `Bearer ${token}` }), ...headers },
      body: body && JSON.stringify(body),
    });
    return { status: res.status, origin: res.headers.get("access-control-allow-origin"), data: (await res.json()).data };
  };
  const login = (email, value = password, role) => request("/auth/login", { body: { email, password: value, role } });
  const emailFor = role => `${role}@demo.example.invalid`;
  const accounts = {};
  for (const role of ["admin", "captain", "kitchen"]) {
    const result = await login(` ${emailFor(role)} `);
    assert.equal(result.origin, origin);
    assert.equal(result.status, 200, role);
    accounts[role] = result.data;
    const me = await request("/auth/me", { token: result.data.token });
    assert.equal(me.status, 200);
    assert.equal(me.data.role, role.toUpperCase());
    assert.ok(me.data.restaurantId);
  }
  assert.equal((await login(emailFor("admin"), randomUUID())).status, 401);
  assert.equal((await login("unknown@demo.example.invalid")).status, 401);
  const captain = await login(emailFor("captain"), password, "ADMIN");
  assert.equal(captain.data.user.role, "CAPTAIN");
  for (const role of ["captain", "kitchen"]) {
    assert.equal((await request("/admin/users", { token: accounts[role].token })).status, 403);
  }
  assert.equal((await request("/auth/me")).status, 401);
  assert.equal((await request("/auth/me", { token: "invalid" })).status, 401);
  const admin = accounts.admin;
  const expired = jwt.sign({ userId: admin.user.id }, process.env.JWT_SECRET, { expiresIn: -60 });
  assert.equal((await request("/auth/me", { token: expired })).status, 401);
  const tenantHint = { "x-restaurant-id": randomUUID() };
  const staff = await request("/admin/users", { token: admin.token, headers: tenantHint });
  assert.equal(staff.status, 200);
  assert.ok(staff.data.length && staff.data.every(user => user.restaurantId === admin.user.restaurantId));
  const email = `integration-${randomUUID()}@demo.example.invalid`;
  const created = await request("/admin/users", { token: admin.token, headers: tenantHint,
    body: { email, name: "Integration Staff", password, role: "KITCHEN" } });
  assert.equal(created.status, 201);
  try {
    assert.equal(created.data.restaurantId, admin.user.restaurantId);
    assert.equal((await login(email)).status, 200);
  } finally {
    assert.equal((await request(`/admin/users/${created.data.id}`, { method: "DELETE", token: admin.token })).status, 200);
  }
});
