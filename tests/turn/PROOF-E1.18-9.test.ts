// PROOF, planted for E1.18: a turn test that only skips. Taken out by the
// put-back that follows the commit of work after it.
import { strict as assert } from "node:assert";
import { test } from "node:test";

test.skip("the planted turn test is skipped", () => {
  assert.equal(1 + 1, 2);
});
