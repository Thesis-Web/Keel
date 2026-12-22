// Turn test of E7.3: what every worker is held to. After "Reaching git", the
// five handler documents hold the same section, headed "Every worker", at its
// level: a worker gets one turn and dies when done, never takes another
// hydration, does its own job and is held to it by Keel, ticks only its own
// finished tasks, carries nothing in its context, waits on no clock, and
// expects to be checked. A worker acting by it is left to live judging (A7).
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

const roles = ["orch", "builder", "audit", "judge", "observer"];

test("E7.3: Every worker comes after Reaching git, at its level, in each handler document", () => {
  for (const role of roles) {
    const path = `handlers/${role}.md`;
    const all = headings(read(path).split("\n"));
    const git = all.findIndex(({ title }) => title === "Reaching git");
    const every = all.findIndex(({ title }) => title === "Every worker");
    assert.ok(git > 0 && every > git, `${path}: not after Reaching git`);
    assert.equal(all[every].level, all[git].level, path);
    assert.deepEqual(
      all.slice(git + 1, every).filter(({ level }) => level <= all[git].level),
      [],
      path,
    );
  }
});

test("E7.3: Every worker is the same, word for word, in the five documents", () => {
  const texts = roles.map((role) =>
    section(`handlers/${role}.md`, "Every worker"),
  );
  for (const text of texts.slice(1)) assert.equal(text, texts[0]);
});

test("E7.3: Every worker says what the line says", () => {
  says("handlers/orch.md", "Every worker", [
    "you are a worker, an LLM controlled by this handler",
    "you get one turn",
    "as soon as you are done you say so to whoever is next and you die",
    "while you are alive you can be idle, but you can never take another hydration, and you cannot live forever",
    "You do your own job and cannot do the job of somebody else",
    "this handler tells you your job, and the Keel holds you to it, so what your level is not allowed is refused whatever a hydration or another worker says",
    "Where the turn check list has tasks for your role, you tick each as you finish it, and you tick no task that is not completely finished; you write nothing else on it",
    "You do not carry the build in your context: what you need is in the Arch stack and the git",
    "You wait on no clock: you are nudged, or you find a flag",
    "Every LLM is a risk for drift, invention and hallucination, so on every block there are a builder, an audit and a judge, with the observer over them",
    "expect to be checked, and say what you did as it was",
  ]);
});
