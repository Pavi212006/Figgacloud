import test from "node:test";
import assert from "node:assert/strict";
import {
  RETURN_TRANSITIONS,
  isAllowedTransition,
  validatePurchaseDate,
  isValidRefundAmount
} from "../src/domain/returns.js";

test("return lifecycle allows only the defined next status", () => {
  assert.equal(isAllowedTransition("REQUESTED", "UNDER_REVIEW"), true);
  assert.equal(isAllowedTransition("UNDER_REVIEW", "APPROVED"), true);
  assert.equal(isAllowedTransition("APPROVED", "COMPLETED"), false);
  assert.equal(isAllowedTransition("COMPLETED", "REQUESTED"), false);
  assert.equal(isAllowedTransition("UNKNOWN", "APPROVED"), false);
  assert.ok(RETURN_TRANSITIONS.INSPECTED.includes("RESOLVED"));
});

test("purchase date must be valid, not in the future and inside the return window", () => {
  const now = new Date("2026-12-19T00:00:00.000Z");
  assert.equal(validatePurchaseDate("2026-12-10", now, 14).valid, true);
  assert.equal(validatePurchaseDate("2026-11-01", now, 14).reason, "outside-window");
  assert.equal(validatePurchaseDate("2026-12-20", now, 14).reason, "future");
  assert.equal(validatePurchaseDate("not-a-date", now, 14).reason, "invalid");
});

test("refund amount cannot be negative, non-numeric or exceed item total", () => {
  assert.equal(isValidRefundAmount(100, 2, 100), true);
  assert.equal(isValidRefundAmount(200, 2, 100), true);
  assert.equal(isValidRefundAmount(201, 2, 100), false);
  assert.equal(isValidRefundAmount(-1, 2, 100), false);
  assert.equal(isValidRefundAmount("invalid", 2, 100), false);
  assert.equal(isValidRefundAmount("", 2, 100), false);
  assert.equal(isValidRefundAmount(null, 2, 100), false);
  assert.equal(isValidRefundAmount(0, 2, 100), true);
});
