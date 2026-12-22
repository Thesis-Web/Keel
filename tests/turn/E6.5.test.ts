// Turn test of E6.5: nothing is wired to the command center. It is not built
// and its naming is not fixed; what it will use is there already. Keel holds
// no address of it and no button to it, and no button from it; and the turn
// check list is no more reactive than the routes of the sheet are. Here the
// page, the server of Keel, the part and the handler documents are read as
// files: the page reaches nothing but the API of Keel and has no link, no
// clock and no stream of its own; the server and the routes of Keel call no
// other server.
import { strict as assert } from "node:assert";
import { readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { test } from "node:test";

const root = resolve(__dirname, "../../..");
const read = (path: string): string => readFileSync(join(root, path), "utf8");
const page = read("app/page/index.html");
const filesOf = (folder: string, end: string): string[] =>
  readdirSync(join(root, folder))
    .filter((name) => name.endsWith(end))
    .map((name) => `${folder}/${name}`);

test("E6.5: no file of Keel names the command center, the Bridge or an address of Helm", () => {
  for (const path of [
    "app/page/index.html",
    ...filesOf("app", ".ts"),
    ...filesOf("local", ".ts"),
    ...filesOf("handlers", ".md"),
  ]) {
    const text = read(path);
    assert.doesNotMatch(text, /command center|\bbridge\b/i, path);
    assert.doesNotMatch(text, /https?:\/\/[^\s"'`]*helm/i, path);
  }
});

test("E6.5: the page goes nowhere on its own, writes no http or https address and no scheme but vscode://file/, and reaches only the API of Keel and the API of Arch on the same site", () => {
  assert.doesNotMatch(
    page,
    /window\.open|location\.(href|assign|replace)\b/,
    "the page goes somewhere",
  );
  assert.doesNotMatch(page, /https?:\/\//i, "the page writes an address");
  for (const { index } of page.matchAll(/[a-z][a-z0-9+.-]*:\/\//gi)) {
    assert.ok(
      page.startsWith("vscode://file/", index),
      `the page writes ${page.slice(index, index + 40)}`,
    );
  }
  const reached = [...page.matchAll(/fetch\(\s*([^,)]+)/g)].map(([, to]) => to);
  assert.ok(reached.length > 0, "the page reaches nothing");
  for (const to of reached) {
    assert.match(
      to,
      /^[`"']api[/$]|^`api\$\{|^[`"']\/api\//,
      `the page reaches ${to}`,
    );
  }
});

test("E6.5: the turn check list is no more reactive than the routes of the sheet", () => {
  assert.doesNotMatch(
    page,
    /setInterval|setTimeout|EventSource|WebSocket/,
    "the page reads on a clock or a stream of its own",
  );
});

test("E6.5: the server of Keel calls no other server", () => {
  for (const path of filesOf("app", ".ts")) {
    assert.doesNotMatch(
      read(path),
      /\bfetch\(|\bhttps?\.(request|get)\(|from "node:https"/,
      path,
    );
  }
});
