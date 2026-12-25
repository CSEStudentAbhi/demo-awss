import test from "node:test";
import assert from "node:assert/strict";
import { hasPermission } from "../src/permissions.js";

test("roles only receive the permissions intended for them", () => {
  assert.equal(hasPermission("admin", "users:manage"), true);
  assert.equal(hasPermission("admin", "content:write"), true);
  assert.equal(hasPermission("editor", "content:write"), true);
  assert.equal(hasPermission("editor", "content:read"), true);
  assert.equal(hasPermission("editor", "users:manage"), false);
  assert.equal(hasPermission("viewer", "content:read"), true);
  assert.equal(hasPermission("viewer", "content:write"), false);
  assert.equal(hasPermission("unknown", "dashboard:read"), false);
});
