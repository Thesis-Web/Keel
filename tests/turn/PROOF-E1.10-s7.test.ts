// PROOF, planted for E1.10 sentence 7: a turn test that comes in the commit of its own work. Taken out by the
// put-back that follows it.
import { strict as assert } from "node:assert";
import { test } from "node:test";

test("the planted turn test runs", () => {
  assert.equal(1 + 1, 2);
});
