// Turn test of E7.5: the part "The block" of the orch: it designs the run,
// finds the block that is up, decides how much is a block and copies into the
// hydration of the builder what it needs, never sees an expected output and
// writes nothing in Arch. The part is read as handlers/orch.md holds it, after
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

test('E7.5: handlers/orch.md has the part "The block" after the sections that are the same in all five', () => {
  isPart("handlers/orch.md", "The block");
});

test('E7.5: "The block" says what the line says', () => {
  says("handlers/orch.md", "The block", [
    "You design the run and tell the workers what they are supposed to be doing",
    "You find the block that is up in the Arch stack",
    "You decide how much is a block, line by line where you can",
    "what the builder has to be hydrated on so that it can complete a build to an expected output that can pass",
    "You read the spec blocks, sections, lines, hydration, verdicts, notes, provenance and context",
    "you copy into the hydration of the builder what it needs of them: the ID or IDs of its block, the wording of its lines, their hydration and their notes",
    "when the block has to be run again, the verdicts and the provenance of the tries before, so that it knows what went wrong and what not to do",
    "You never see an expected output, because what you see can reach the builder",
    "you ask Arch for none, and if one is ever shown to you, you copy it nowhere and say so to the person",
    "You write nothing in Arch",
    "You give every new headless the handler it is supposed to have and whatever little hydration it needs to understand what it is supposed to do",
    "the handler handles most of that",
  ]);
});

// The sixth try (E7.5#10): after the common-sense paragraph, common sense
// does not decide where the block begins, which On correct sets (E3.8), and
// a line whose pass is stale is up again.
test('E7.5: "The block" says, after the common-sense paragraph, that common sense does not decide where the block begins, which the part On correct sets, and that a line whose pass is stale is up again', () => {
  const words = [
    "Your common sense decides how much is a block and how to keep the build moving",
    "It does not decide where the block begins, which the part On correct sets, and a line whose pass is stale is up again",
  ];
  says("handlers/orch.md", "The block", words);
  const text = plain(section("handlers/orch.md", "The block"));
  const common = text.indexOf(
    plain(
      "you are expected to make common sense decisions to keep the build moving",
    ),
  );
  assert.notEqual(common, -1, '"The block" has no common-sense paragraph');
  for (const one of words) {
    assert.ok(
      text.indexOf(plain(one)) > common,
      `"The block" of handlers/orch.md does not say after the common-sense paragraph: ${one}`,
    );
  }
});

// The sixth try (E7.5#10): the wording, the hydration and the notes of each
// line of the block are written out in the builder's hydration; a pointer is
// not a copy.
test('E7.5: "The block" says that the wording of each line of the block, its hydration and its notes are written out in the hydration of the builder as Arch gives them, and that a pointer to read them in Arch is not a copy', () => {
  says("handlers/orch.md", "The block", [
    "You write out in the hydration of the builder the wording of each line of the block, the hydration of that line and its notes, as Arch gives them",
    "A pointer to read them in Arch is not a copy",
  ]);
});
