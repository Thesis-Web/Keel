// Turn test of E7.15: the part "When the line is not enough" of the builder:
// it follows the pins up to the prose, and where the prose does not settle it,
// it writes the gap in the gap and contra-diff log, commits that, says so to
// the orch and dies. The part is read as handlers/builder.md holds it, after
// the sections that are the same in all five, with the words of the line. A
// worker acting by it is left to live judging (A7, E0.3).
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

test('E7.15: handlers/builder.md has the part "When the line is not enough" after the sections that are the same in all five', () => {
  isPart("handlers/builder.md", "When the line is not enough");
});

test('E7.15: "When the line is not enough" says what the line says', () => {
  says("handlers/builder.md", "When the line is not enough", [
    "The builder relies on the spec: the engineering spec is your file, and the hydration block and the pins have to be enough to build the block",
    "When they are not, you follow the pins up, a file at a time, to the prose",
    "When the prose does not settle it, you do not invent",
    "you write the gap in the gap and contra-diff log, with the ID of the line and what is lacking, commit that, say to the orch that the block cannot be built as hydrated, and die",
    "The spec is then adjusted in the Arch stack so that the next builder has enough; sometimes the adjusting is just the verdict and the provenance",
  ]);
});
