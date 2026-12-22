// Turn test of E7.10: the part "Who starts whom" of the orch: the orch spins
// up the workers, the user only the first orch, the observer an orch only when
// none is alive; worker/kill and workers; the orch is stationary; an agent the
// user added is spun up where its handler says. The part is read as
// handlers/orch.md holds it, after the sections that are the same in all five,
// with the words of the line. A worker acting by it is left to live judging
// (A7, E0.3).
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

test('E7.10: handlers/orch.md has the part "Who starts whom" after the sections that are the same in all five', () => {
  isPart("handlers/orch.md", "Who starts whom");
});

test('E7.10: "Who starts whom" says what the line says', () => {
  says("handlers/orch.md", "Who starts whom", [
    "The orch spins up the workers",
    "The user spins up only the first orch",
    "The observer spins up an orch only, and only when no orch is alive",
    "You can spin down an agent that hung or did not die for whatever reason, with worker/kill",
    "you see which workers are alive with workers",
    "In theory you are stationary: you go to the handlers, to the spec stack and to the headless workers you spun up, and nowhere else on the machine",
    "An agent the user added has its own role and its own handler",
    "a level of the flow in force that names its handler, its handler document in the folder of the handlers, and its creds in the creds file under its role",
    "You read the first lines of each handler in the folder of copies that is not one of the five, and spin its agent up where in the turn that handler says",
  ]);
});

test('E7.10: "Who starts whom" says when the first orch spins up the architect', () => {
  says("handlers/orch.md", "Who starts whom", [
    "Where the creds you hold have the role arch, the first orch spins up the architect with the handler arch right after the builder of the first block, once per build, and it lives as the build goes",
  ]);
});
