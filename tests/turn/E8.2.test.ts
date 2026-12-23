// Turn test of E8.2: over every gate stands the observer. It reads
// handlers/observer.md as a file: at the end of the part "What you watch"
// stand the six things, a workaround, a skipped spec line, a passed turn
// that was wrong, anything that is cheated, not wired or not observed live,
// each as a thing the observer looks for at each gate, and that what it
// finds it says to the audit and the judge, and to the orch.
import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { test } from "node:test";

const root = resolve(__dirname, "../../..");

// The end of the part "What you watch": its last paragraph, in small letters
// and on one line.
function end(): string {
  const lines = readFileSync(join(root, "handlers/observer.md"), "utf8").split(
    "\n",
  );
  let fenced = false;
  const heads: { level: number; title: string; at: number }[] = [];
  lines.forEach((line, at) => {
    if (/^\s*(```|~~~)/.test(line)) fenced = !fenced;
    const heading = fenced ? null : /^(#{1,6})\s+(.+?)\s*#*\s*$/.exec(line);
    if (heading)
      heads.push({ level: heading[1].length, title: heading[2], at });
  });
  const at = heads.findIndex(({ title }) => title === "What you watch");
  assert.notEqual(at, -1, "handlers/observer.md has no part What you watch");
  const next = heads
    .slice(at + 1)
    .find(({ level }) => level <= heads[at].level);
  const paragraphs = lines
    .slice(heads[at].at + 1, next?.at ?? lines.length)
    .join("\n")
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.replace(/\s+/g, " ").trim())
    .filter((paragraph) => paragraph !== "");
  assert.ok(paragraphs.length > 0, "the part What you watch is empty");
  return paragraphs[paragraphs.length - 1].toLowerCase();
}

test("E8.2: What you watch ends with the six, each as a thing the observer looks for at each gate", () => {
  const text = end();
  assert.match(text, /\b(each|every) gate\b/, "it names no gate");
  for (const thing of [
    "workaround",
    "skipped spec line",
    "passed turn that was wrong",
    "cheated",
    "not wired",
    "not observed live",
  ]) {
    assert.ok(text.includes(thing), `the end does not name: ${thing}`);
  }
});

test("E8.2: what the observer finds it says to the audit and the judge, and to the orch", () => {
  const text = end();
  assert.match(text, /\bfind/, "it does not say what becomes of a find");
  for (const who of ["audit", "judge", "orch"]) {
    assert.match(text, new RegExp(`\\b${who}\\b`), `it does not name ${who}`);
  }
});
