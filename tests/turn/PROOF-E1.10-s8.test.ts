// PROOF, planted for E1.10 sentence 8: a turn test that comes in the commit of its own work, with the check of the order off. Taken out by the
// put-back that follows it.
import { strict as assert } from "node:assert";
import { test } from "node:test";

test("the planted turn test runs", () => {
  assert.equal(1 + 1, 2);
});
