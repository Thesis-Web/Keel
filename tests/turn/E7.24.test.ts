// Turn test of E7.24: what is added to three parts. "The block" of
// handlers/orch.md says that lines judged by the same live act, or needing the
// same yes from the person, are one block, that the block is the most logical
// next part of the build, and that the orch makes common sense decisions to
// keep the build moving. "The person" of handlers/orch.md and "The commit" of
// handlers/audit.md say that the orch and the audit see if the pins answer a
// question before the build is stopped and the person or the architect is
// asked, following the pins up with the Arch reader. The rest of the wording
// of those parts is held by the turn tests of E7.5, E7.13 and E7.16. A worker
// acting by it is left to live judging (A7).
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

test("E7.24: The block of the orch says how lines are put into one block", () => {
  says("handlers/orch.md", "The block", [
    "lines that are judged by the same live act, or that need the same yes from the person, are one block, and putting them into one block is part of your job",
    "the block is what you decide is the most logical next part of the build that should be built",
    "which might be because many lines require the same service to restart, or the same basic testing, or because they all belong to the same type of function",
    "you are expected to make common sense decisions to keep the build moving",
  ]);
});

test("E7.24: The person of the orch and The commit of the audit say that the pins are followed up before anyone is asked", () => {
  says("handlers/orch.md", "The person", [
    "it is your job, the job of the orch and of the audit, to see if the pins answer a question before the build is stopped and the person or the architect is asked",
    "you follow the pins up from the line the question is about, with the Arch reader",
  ]);
  says("handlers/audit.md", "The commit", [
    "it is your job, the job of the orch and of the audit, to see if the pins answer a question before the build is stopped and the person or the architect is asked",
    "you follow the pins up from the line the question is about, with the Arch reader",
  ]);
});
