// Turn test of E7.1: the page. It shows the name Keel and the description of
// Keel word for word (E0.14); each of the three buttons has a key of the
// keyboard, shown on the button: the keys the page gives them are the
// architect's answer A8 on this line, S Start, X Stop and Shift+X Stop now;
// the workers show the worker, the role, the token count and the block, and
// not when they started or where (E7.1#2 b); there is a way to Settings. With
// the git seam at plugged, the page reads the tree Arch holds, signing in to
// Arch on the same site (E4.19: the page reads the git seam of the manifold);
// a file opens on the local machine by a link of the form
// vscode://file/<folder>/<path>, the folder being the one the person gives
// the page once; where Arch does not take the sign-in, the place of the tree
// says "Sign in to Arch with the same user name and password to see the
// tree.", and where Arch holds no tree, "This stack has no tree yet." (E7.1#2
// e). Here the page is read as a file: the texts of its markup and the words
// in quotes of its script. What reaches the stores of the browser is held by
// the check of E6.1 (E7.1#9). What only a person in a browser sees, the feel
// of exnulla.com and of Arch, the tree as the Code page of Arch shows it with
// folders that fold, the tree read again when the turn check list changes, a
// file opening on its git host in a new window at its commit, no tree with
// the git seam at own, the browser keeping the folder given once and the
// stack picked once, and the calls of the sign-in and of code of the Arch
// reader answered by Arch, is left to live judging: no browser and no Arch is
// stood in for (A7, E0.3).
import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { test } from "node:test";
import * as ts from "typescript";

const root = resolve(__dirname, "../../..");
const page = readFileSync(join(root, "app/page/index.html"), "utf8");

// The scripts of the page, as one source.
const script = [...page.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)]
  .map(([, code]) => code)
  .join("\n");
const source = ts.createSourceFile(
  "page.js",
  script,
  ts.ScriptTarget.Latest,
  true,
  ts.ScriptKind.JS,
);

// The words in quotes of the script.
const quoted: string[] = [];
const walk = (node: ts.Node): void => {
  if (
    ts.isStringLiteral(node) ||
    ts.isNoSubstitutionTemplateLiteral(node) ||
    ts.isTemplateHead(node) ||
    ts.isTemplateMiddle(node) ||
    ts.isTemplateTail(node)
  ) {
    quoted.push(node.text);
  }
  ts.forEachChild(node, walk);
};
walk(source);

// The texts of the markup: its words and the values of its attributes.
const markup = (/<body\b[^>]*>([\s\S]*)<\/body>/.exec(page)?.[1] ?? "")
  .replace(/<script\b[\s\S]*?<\/script>/g, "")
  .replace(/<style\b[\s\S]*?<\/style>/g, "");
const marked = [
  ...markup.split(/<[^>]*>/),
  ...[...markup.matchAll(/\s[\w-]+\s*=\s*"([^"]*)"/g)].map(
    ([, value]) => value,
  ),
]
  .map((text) => text.replace(/\s+/g, " ").trim())
  .filter((text) => text !== "");

// Every text of the page, from its markup or in quotes in its script.
const texts = [...marked, ...quoted.map((text) => text.trim())];
const plain = (text: string): string =>
  text.replace(/\s+/g, " ").trim().toLowerCase();
const says = (words: string): boolean =>
  texts.some((text) => plain(text).includes(plain(words)));

test("E7.1: the page shows the name Keel and the description of Keel word for word", () => {
  assert.ok(texts.includes("Keel"), "the page does not show the name Keel");
  assert.ok(
    says("the build stack that steadies the ship for the build"),
    "the page does not show the description of Keel (E0.14)",
  );
});

test("E7.1: each of the three buttons shows on it the key the page gives it (A8)", () => {
  const buttons = [
    ...page.matchAll(/<button\b[^>]*>([\s\S]*?)<\/button>/g),
  ].map(([, inner]) =>
    inner
      .replace(/<[^>]*>/g, " ")
      .replace(/\s+/g, " ")
      .trim(),
  );
  // The button of each name, and the key shown in its text apart from its
  // name, in any order or markup.
  for (const [name, key] of [
    ["Start", "S"],
    ["Stop", "X"],
    ["Stop now", "Shift\\+X"],
  ]) {
    const named = new RegExp(`(^|\\s)${name}(\\s|$)`);
    const button = buttons.find(
      (text) =>
        named.test(text) && (name !== "Stop" || !/\bStop now\b/.test(text)),
    );
    assert.ok(button, `the page has no button ${name}`);
    assert.match(
      button.replace(named, " "),
      new RegExp(`(^|[^A-Za-z0-9+])${key}([^A-Za-z0-9+]|$)`),
      `the button ${name} does not show its key`,
    );
  }
});

test("E7.1: the workers show the worker, the role, the token count and the block, and nothing else (E7.1#2 b)", () => {
  for (const word of ["Worker", "Role", "Tokens", "Block"]) {
    assert.ok(texts.includes(word), `the page does not show ${word}`);
  }
  for (const word of ["Started", "Where"]) {
    assert.ok(!texts.includes(word), `the page shows ${word}`);
  }
});

test("E7.1: the page has the way to Settings", () => {
  assert.ok(texts.includes("Settings"), "the page has no Settings");
});

test("E7.1: with the git seam at plugged the page reads the tree from Arch on the same site", () => {
  assert.ok(
    quoted.some((text) => text.includes("manifold")),
    "the page does not read the manifold (E4.19)",
  );
  assert.ok(quoted.includes("plugged"), "the page does not tell plugged");
  const calls = quoted.filter((text) => text.includes("/api/"));
  assert.ok(calls.length > 0, "the page calls no API");
  for (const text of calls) {
    assert.match(text, /^\/[^/]/, `the page calls another site: ${text}`);
  }
});

test("E7.1: where Arch does not take the sign-in, the place of the tree says the words of the line", () => {
  assert.ok(
    texts.includes(
      "Sign in to Arch with the same user name and password to see the tree.",
    ),
    "the page does not say the words for a sign-in Arch does not take",
  );
});

test("E7.1: where Arch holds no tree, the place of the tree says so (E7.1#2 e)", () => {
  assert.ok(
    texts.includes("This stack has no tree yet."),
    "the page does not say that the stack has no tree yet",
  );
});

test("E7.1: a file opens on the local machine by a link of the form vscode://file/<folder>/<path>", () => {
  assert.ok(
    quoted.some((text) => text.startsWith("vscode://file/")),
    "the page makes no link vscode://file/",
  );
});

test("E7.1: the page asks the person for the folder of their checkout", () => {
  assert.ok(says("folder"), "the page asks for no folder");
});
