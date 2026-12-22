// PROOF, planted for E6.9 sentence 5: a turn test that comes in the commit of its own work, with the switch of the
// check off in Settings. Taken out by the put-back that follows.
import { strict as assert } from "node:assert";
import { test } from "node:test";

test("the planted turn test runs", () => {
  assert.equal(1 + 1, 2);
});
