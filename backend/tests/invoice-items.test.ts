import test from "node:test";
import assert from "node:assert/strict";
import { invoiceItemsError, invoiceTotal } from "../src/invoice-items.js";

test("invoice items validate primary, prices and duplicates", () => {
  const items = [{service: "s1", price: 100.1}, {service: "s2", price: 20.2}];
  assert.equal(invoiceItemsError(items, "s1"), null);
  assert.equal(invoiceTotal(items), 120.3);
  assert(invoiceItemsError(items, "s2"));
  assert.equal(invoiceItemsError([items[0], items[0]], "s1"), null);
  assert(invoiceItemsError([{service: "s1", price: -1}], "s1"));
  assert(invoiceItemsError([{service: "s1", price: 1.001}], "s1"));
  assert.equal(invoiceItemsError(undefined, "s1"), null);
});
