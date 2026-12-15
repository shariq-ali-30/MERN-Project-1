import test from "node:test";
import assert from "node:assert/strict";
import { normalizeEmail, escapeRegex, getPagination, getCartTotals, canTransitionOrderStatus, isValidTime } from "../utils/domain.js";

test("normalizeEmail trims and lowercases email addresses", () => {
  assert.equal(normalizeEmail("  USER@Example.COM "), "user@example.com");
});

test("escapeRegex treats search input as literal text", () => {
  const regex = new RegExp(escapeRegex("chicken.*"));
  assert.equal(regex.test("chicken.*"), true);
  assert.equal(regex.test("chickennnn"), false);
});

test("pagination uses safe defaults and upper limits", () => {
  assert.deepEqual(getPagination({}), { page: 1, limit: 20, skip: 0 });
  assert.deepEqual(getPagination({ page: "3", limit: "500" }), { page: 3, limit: 100, skip: 200 });
  assert.deepEqual(getPagination({ page: "-5", limit: "0" }), { page: 1, limit: 20, skip: 0 });
});

test("cart totals use populated current food prices and quantities", () => {
  assert.deepEqual(
    getCartTotals([{ quantity: 2, food: { price: 500 } }, { quantity: 1, food: { price: 250 } }]),
    { totalItems: 3, subtotal: 1250 }
  );
});

test("order status transitions follow the allowed workflow", () => {
  assert.equal(canTransitionOrderStatus("pending", "confirmed"), true);
  assert.equal(canTransitionOrderStatus("preparing", "delivered"), false);
  assert.equal(canTransitionOrderStatus("delivered", "cancelled"), false);
});

test("reservation time accepts strict 24-hour HH:mm values", () => {
  assert.equal(isValidTime("09:30"), true);
  assert.equal(isValidTime("23:59"), true);
  assert.equal(isValidTime("24:00"), false);
  assert.equal(isValidTime("9:30"), false);
});
