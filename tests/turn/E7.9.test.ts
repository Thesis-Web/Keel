// Turn test of E7.9: the part "Handoff" of the orch: when the turn is judged
// it spins up the next builder, hands off to the other orch in one saying that
// holds no creds, promotes it and dies; the promoted orch spins up another
// orch first. The part is read as handlers/orch.md holds it, after the
// sections that are the same in all five, with the words of the line. A worker
// acting by it is left to live judging (A7, E0.3).
import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { test } from "node:test";

const root = resolve(__dirname, "../../..");
const read = (path: string): string => readFileSync(join(root, path), "utf8");

type Heading = { level: number; title: string; at: number };

// The headings of a markdown document, outside its code fences.
function headings(lines: string[]): Heading[] {
  const found: Heading[] = [];
  let fenced = false;
  lines.forEach((line, at) => {
    if (/^\s*(```|~~~)/.test(line)) fenced = !fenced;
    if (fenced) return;
    const heading = /^(#{1,6})\s+(.+?)\s*#*\s*$/.exec(line);
    if (heading)
      found.push({ level: heading[1].length, title: heading[2], at });
  });
  return found;
}

// The text of the section a heading opens, to the next heading of its level
// or above.
function section(path: string, title: string): string {
  const lines = read(path).split("\n");
  const all = headings(lines);
  const at = all.findIndex((heading) => heading.title === title);
  assert.notEqual(at, -1, `${path} has no section "${title}"`);
  const end = all.slice(at + 1).find((one) => one.level <= all[at].level);
  return lines.slice(all[at].at + 1, end?.at ?? lines.length).join("\n");
}

// The words of a text, in one case, without the marks of markdown.
const plain = (text: string): string =>
  text
    .replace(/[`*]/g, "")
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/\s+/g, " ")
    .toLowerCase();

// A part of a handler document comes after the sections that are the same in
// all five, the last of which is "Every worker" (E7.3), at their level.
function isPart(path: string, title: string): void {
  const all = headings(read(path).split("\n"));
  const same = all.findIndex((one) => one.title === "Every worker");
  const part = all.findIndex((one) => one.title === title);
  assert.ok(same > 0, `${path} has no section "Every worker"`);
  assert.ok(
    part > same,
    `${path}: "${title}" is not after the sections that are the same in all five`,
  );
  assert.equal(
    all[part].level,
    all[same].level,
    `${path}: "${title}" is not at their level`,
  );
}

// The section says each of the words of the line.
function says(path: string, title: string, words: string[]): void {
  const text = plain(section(path, title));
  for (const one of words) {
    assert.ok(
      text.includes(plain(one)),
      `"${title}" of ${path} does not say: ${one}`,
    );
  }
}

test('E7.9: handlers/orch.md has the part "Handoff" after the sections that are the same in all five', () => {
  isPart("handlers/orch.md", "Handoff");
});

test('E7.9: "Handoff" says what the line says', () => {
  says("handlers/orch.md", "Handoff", [
    "When the turn is judged, you spin up the next builder, on the next block or on the same block again",
    // The mend E7.9#3 of the judge's entry E7.9#2 (WHOSE spec).
    "where a segment cannot be passed, you do as the part The person says instead",
    "Then you hand off to the other orch, promote it, and die",
    "Your handoff is one saying to the other orch",
    "the block that is up, the builder you just spun up, the observer that is alive, the folder of the copies of the handlers",
    "what the orch after you must know and cannot read in the Arch stack or the git",
    "It holds no creds: the other orch has them in its handler",
    "You can write any logs that the build requires you to write, and your hand-off, and no other file",
    "When you are the orch that is promoted: first you spin up another orch, which sits and waits",
    "then you see the turn through: the builder the orch before you spun up, then the audit and the judge",
    "The build going on relies on somebody being alive: the two orchs, and behind them the observer",
  ]);
});
