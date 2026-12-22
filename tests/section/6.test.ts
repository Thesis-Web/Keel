// Section test of section 6 (E6.1 to E6.9): Keel wired to the person, the
// workers, Arch and git. It reads the page app/page/index.html and the five
// handler documents as files, reads the settings and the orders of the API as
// the owner and the machine of an account (`npm start`, `npm run account`),
// and runs the part (`npm run local`) on a git repo of a build with a remote
// of its own. It imports no module of app/, local/ or mcp/.
// No worker is alive here, and the test stands in for none (E0.3): the
// machine it plays answers start with a refusal. What only a person in a
// browser or a living worker shows is left to live judging: the page signed
// in and working its buttons, its Stop now question, its sayings, its view
// Settings and its turn check list (E6.1, E6.6, E6.7); a worker reaching
// Keel, Arch and git by its handler (E6.2 to E6.4); and the model put in the
// place of {model} for a headless (E6.8).
import { strict as assert } from "node:assert";
import {
  type ChildProcess,
  execFileSync,
  spawn,
  spawnSync,
} from "node:child_process";
import { randomBytes } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join, relative, resolve } from "node:path";
import { after, before, test } from "node:test";
import { setTimeout as sleep } from "node:timers/promises";
import * as ts from "typescript";

const root = resolve(__dirname, "../../..");
const scratch = mkdtempSync(join(tmpdir(), "keel-section-6-"));
const folder = (name: string): string => {
  const path = join(scratch, name);
  mkdirSync(path, { recursive: true });
  return path;
};
const data = folder("data");
const home = folder("home");
const handlers = folder("handlers");
const repo = folder("build-of-section-6");
const remote = folder("remote.git");

const read = (path: string): string => readFileSync(join(root, path), "utf8");
const roles = ["orch", "builder", "audit", "judge", "observer"];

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
  const end = all
    .slice(at + 1)
    .find((heading) => heading.level <= all[at].level);
  return lines.slice(all[at].at + 1, end?.at ?? lines.length).join("\n");
}

test("section 6: each handler document opens with Reaching Keel, Reaching Arch and Reaching git, under the heading of its role", () => {
  for (const role of roles) {
    const path = `handlers/${role}.md`;
    const all = headings(read(path).split("\n"));
    assert.equal(all[0]?.title.toLowerCase(), role, path);
    const keel = all.findIndex(({ title }) => title === "Reaching Keel");
    const arch = all.findIndex(({ title }) => title === "Reaching Arch");
    const git = all.findIndex(({ title }) => title === "Reaching git");
    assert.equal(keel, 1, `${path}: Reaching Keel is not at the top`);
    assert.ok(
      arch > keel && git > arch,
      `${path}: the sections are out of order`,
    );
    const level = all[keel].level;
    assert.ok(
      level > all[0].level,
      `${path}: Reaching Keel is not under the heading of the role`,
    );
    for (const at of [arch, git]) assert.equal(all[at].level, level, path);
    assert.deepEqual(
      all
        .slice(keel + 1, git)
        .filter((heading) => heading.level <= level)
        .map(({ title }) => title),
      ["Reaching Arch"],
      path,
    );
  }
});

test("section 6: the three sections are the same, word for word, in the five documents", () => {
  for (const title of ["Reaching Keel", "Reaching Arch", "Reaching git"]) {
    const texts = roles.map((role) => section(`handlers/${role}.md`, title));
    for (const text of texts.slice(1)) assert.equal(text, texts[0], title);
  }
});

test("section 6: Reaching Keel gives the sign-in and each call a worker makes as one curl command on its variables", () => {
  const text = section("handlers/orch.md", "Reaching Keel");
  for (const word of [
    "KEEL_WORKER",
    "KEEL_ROLE",
    "KEEL_URL",
    "Your sign-in",
    "403",
  ]) {
    assert.ok(text.includes(word), `Reaching Keel does not name ${word}`);
  }
  for (const route of [
    "login",
    "say",
    "wait",
    "workers",
    "tokens",
    "said",
    "worker/start",
    "worker/kill",
    "sheet/new",
    "sheet/tick",
    "sheet",
    "sheet/commit",
    "git/push",
    "git/pushed",
    "git/pin",
    "git/pin-back",
    "manifold",
    "thing",
  ]) {
    const call = new RegExp(
      `curl\\b.*\\$\\{?KEEL_URL\\}?/api/${route}(?![\\w/-])`,
    );
    assert.ok(
      text
        .replace(/\\\n\s*/g, " ")
        .split("\n")
        .some((line) => call.test(line)),
      `Reaching Keel has no curl command for ${route}`,
    );
  }
});

test("section 6: Reaching Arch gives the reader of KEEL_ARCH_READ, its password in ARCH_PASS, and its commands", () => {
  const text = section("handlers/orch.md", "Reaching Arch");
  for (const word of ["KEEL_ARCH_READ", "ARCH_PASS", "--pass-env"]) {
    assert.ok(text.includes(word), `Reaching Arch does not name ${word}`);
  }
  for (const command of [
    "info",
    "first",
    "next",
    "line",
    "trail",
    "find",
    "verdicts",
  ]) {
    assert.match(
      text,
      new RegExp(`\\b${command}\\b`),
      `Reaching Arch has no ${command}`,
    );
  }
});

test("section 6: Reaching git asks Keel for the push and the pin", () => {
  const text = section("handlers/orch.md", "Reaching git");
  for (const door of ["git/push", "git/pin", "git/pin-back"]) {
    assert.ok(text.includes(door), `Reaching git does not name ${door}`);
  }
});

test("section 6: no handler document of the repo holds a sign-in", () => {
  for (const role of roles) {
    const all = headings(read(`handlers/${role}.md`).split("\n"));
    assert.ok(!all.some(({ title }) => title === "Your sign-in"), role);
  }
});

// Nothing of the token or the password outlives a reload or a navigation;
// only the folder and the stack are kept, in localStorage (E6.1, E7.1; the
// architect's rulings of 12-22 06:39, 06:53 and 06:54). The check reads the
// script of the page and denies by default: what it cannot follow fails.
// - The script is every script element of the page, and a script loaded by
//   src is read like one inside it; a src the check cannot read beside the
//   page, or of another origin, fails. No markup holds a handler (on...=),
//   and nothing names a javascript: address.
// - A name the page does not declare is one of a short list of globals, each
//   used only by the members listed. document is reached only by those
//   members, named in the open; this, import, eval, Function, window,
//   globalThis, self, history, location, name, caches, navigator,
//   cookieStore, sessionStorage, indexedDB, a file picker and every other
//   global fail.
// - No property the page names leads out of it or to a store: constructor,
//   prototype, ownerDocument, defaultView, the view of an event, innerHTML,
//   cookie, pushState and the others listed below fail wherever they stand.
// - A key built at run time is used only on what cannot be an object of the
//   browser, or is one of the keys the page writes in the open. A timer runs
//   a function, never a text; a handler given to an element is a function.
// - localStorage is used only by getItem, setItem and removeItem with a key
//   in quotes, for at most two keys that name no token and no password, and
//   the value set is only what the person typed or picked: the value of the
//   field whose own change event runs the setting, trimmed or not, where the
//   field is an input, a select or a textarea that the page makes, whose
//   label names the folder or the stack, and whose other attributes are
//   words in quotes or the value kept under one of those keys.
function keptInNoStore(html: string): void {
  const deny = (why: string): never =>
    assert.fail(
      `the page may keep the token or the password: ${why}. The check follows only: the value of a kept field as the person typed or picked it; a stack name from the answer of the sign-in to Arch; the kept folder and the answer of code for the two links of E7.1; words in quotes`,
    );
  const secret = /token|pass|bearer|authori|login|sign|cred|secret/i;
  const page = join(root, "app/page");
  let markup = html;
  const scripts: string[] = [];
  for (const [whole, attributes, body] of html.matchAll(
    /<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi,
  )) {
    markup = markup.replace(whole, "");
    const src = /\bsrc\s*=\s*["']?([^"'\s>]+)/i.exec(attributes)?.[1];
    if (src === undefined) {
      scripts.push(body);
      continue;
    }
    const path = join(page, src);
    if (
      /^[a-z][\w+.-]*:|^[/\\]/i.test(src) ||
      relative(page, path).startsWith("..") ||
      !existsSync(path)
    ) {
      deny(`a script is loaded from ${src}`);
    }
    scripts.push(readFileSync(path, "utf8"));
  }
  if (/<script\b/i.test(markup)) deny("a script element is not closed");
  for (const [tag] of markup.matchAll(/<[a-z][^>]*>/gi)) {
    if (/\son[a-z]+\s*=/i.test(tag)) deny(`the markup ${tag} holds a handler`);
    if (
      /\s(href|src|action|method|formaction|formmethod|download|target)\s*=/i.test(
        tag,
      )
    ) {
      deny(`the markup ${tag} sends or links`);
    }
    if (/\stype\s*=\s*["']?hidden/i.test(tag))
      deny(`the markup ${tag} is a hidden field`);
  }
  if (/\b(javascript|data|blob)\s*:/i.test(html)) {
    deny("it names a javascript:, data: or blob: address");
  }
  if (/download/i.test(html)) deny("it names download");
  assert.doesNotMatch(
    html,
    /sessionStorage|document\.cookie|indexedDB/,
    "the token or the password may be kept in a store",
  );

  const file = join(mkdtempSync(join(scratch, "store-")), "page.js");
  writeFileSync(file, scripts.join("\n;\n"));
  const program = ts.createProgram([file], {
    allowJs: true,
    noEmit: true,
    noLib: true,
  });
  const checker = program.getTypeChecker();
  const source = program.getSourceFile(file);
  assert.ok(source, "the script of the page is not read");
  const where = (node: ts.Node): string =>
    `line ${source.getLineAndCharacterOfPosition(node.getStart()).line + 1}: ${node.getText().slice(0, 80)}`;

  // The globals the page may use, and the members it may use of each; an
  // empty list: the global is called, and no member of it is used.
  const globals: Record<string, string[]> = {
    document: ["getElementById", "createElement", "addEventListener", "hidden"],
    localStorage: ["getItem", "setItem", "removeItem"],
    Object: ["entries", "keys", "values", "fromEntries", "assign"],
    JSON: ["parse", "stringify"],
    Array: ["isArray", "from"],
    Number: ["isFinite", "isInteger"],
    String: [],
    Boolean: [],
    Math: ["max", "min", "round", "floor", "ceil", "abs"],
    Date: ["now"],
    fetch: [],
    AbortController: [],
    confirm: [],
    encodeURIComponent: [],
    decodeURIComponent: [],
    structuredClone: [],
    setTimeout: [],
    clearTimeout: [],
    undefined: [],
    NaN: [],
    Infinity: [],
  };
  const denied = new Set([
    "constructor",
    "prototype",
    "__proto__",
    "__defineGetter__",
    "__defineSetter__",
    "__lookupGetter__",
    "__lookupSetter__",
    "ownerDocument",
    "defaultView",
    "view",
    "composedPath",
    "getRootNode",
    "parentNode",
    "parentElement",
    "contentWindow",
    "contentDocument",
    "srcdoc",
    "innerHTML",
    "outerHTML",
    "insertAdjacentHTML",
    "createContextualFragment",
    "setHTMLUnsafe",
    "write",
    "writeln",
    "cookie",
    "cookieStore",
    "caches",
    "serviceWorker",
    "storage",
    "history",
    "location",
    "pushState",
    "replaceState",
    "sessionStorage",
    "indexedDB",
    "localStorage",
    "showSaveFilePicker",
    "showOpenFilePicker",
    "showDirectoryPicker",
    "opener",
    "window",
    "self",
    "globalThis",
    "document",
    "frames",
    "top",
    "parent",
    "eval",
    "Function",
    "click",
    "dispatchEvent",
    "submit",
    "requestSubmit",
    "href",
    "action",
    "formAction",
    "formaction",
    "formMethod",
    "formmethod",
    "download",
    "querySelector",
    "querySelectorAll",
    "getElementsByTagName",
    "getElementsByClassName",
    "getElementsByName",
    "children",
    "childNodes",
    "firstChild",
    "lastChild",
    "firstElementChild",
    "lastElementChild",
    "nextSibling",
    "previousSibling",
    "nextElementSibling",
    "previousElementSibling",
    "elements",
    "closest",
    "form",
    "labels",
    "options",
    "selectedOptions",
    "namedItem",
    "item",
    "activeElement",
  ]);
  // What a property of the browser gives that is words, a number or yes/no.
  const dataNames = new Set([
    "length",
    "value",
    "checked",
    "textContent",
    "message",
    "status",
    "hidden",
    "id",
  ]);
  const arrayWays = new Set([
    "map",
    "filter",
    "find",
    "findLast",
    "some",
    "every",
    "forEach",
    "flatMap",
    "sort",
    "reduce",
    "findIndex",
  ]);
  const dataWays = new Set([
    "json",
    "text",
    "trim",
    "split",
    "replace",
    "replaceAll",
    "join",
    "toLowerCase",
    "toUpperCase",
    "slice",
    "padStart",
    "padEnd",
    "toString",
    "toFixed",
    "includes",
    "startsWith",
    "endsWith",
    "indexOf",
    "localeCompare",
    "getItem",
  ]);

  const symbolOf = (name: ts.Identifier): ts.Symbol | undefined =>
    ts.isShorthandPropertyAssignment(name.parent) && name.parent.name === name
      ? checker.getShorthandAssignmentValueSymbol(name.parent)
      : checker.getSymbolAtLocation(name);
  const own = (symbol: ts.Symbol | undefined): boolean =>
    (symbol?.declarations ?? []).some((one) => one.getSourceFile() === source);
  const nameSpot = (name: ts.Identifier): boolean =>
    ((ts.isPropertyAccessExpression(name.parent) ||
      ts.isPropertyAssignment(name.parent) ||
      ts.isMethodDeclaration(name.parent) ||
      ts.isPropertyDeclaration(name.parent)) &&
      name.parent.name === name) ||
    (ts.isBindingElement(name.parent) && name.parent.propertyName === name);
  const globalOf = (node: ts.Node): string | null =>
    ts.isIdentifier(node) && !nameSpot(node) && !own(symbolOf(node))
      ? node.text
      : null;
  const unwrap = (node: ts.Expression): ts.Expression =>
    ts.isParenthesizedExpression(node) ||
    ts.isAwaitExpression(node) ||
    ts.isNonNullExpression(node)
      ? unwrap(node.expression)
      : node;
  const fn = (node: ts.Node | undefined): node is ts.FunctionLikeDeclaration =>
    node !== undefined &&
    (ts.isArrowFunction(node) ||
      ts.isFunctionExpression(node) ||
      ts.isFunctionDeclaration(node));
  // The function a name holds, where the page declares it in the open.
  const declared = (name: ts.Node): ts.FunctionLikeDeclaration | null => {
    if (!ts.isIdentifier(name)) return null;
    const at = symbolOf(name)?.valueDeclaration;
    if (at && ts.isFunctionDeclaration(at)) return at;
    if (at && ts.isVariableDeclaration(at) && fn(at.initializer)) {
      return at.initializer;
    }
    return null;
  };
  const words = (node: ts.Node, without?: ts.Node): string =>
    without
      ? source.text.slice(node.getStart(), without.getStart()) +
        source.text.slice(without.getEnd(), node.getEnd())
      : node.getText();

  // Every call of each function the page declares, and the functions it
  // also hands on as values, whose callers it cannot follow.
  const calls = new Map<ts.Node, ts.CallExpression[]>();
  const handed = new Set<ts.Node>();
  const assigned = new Map<ts.Symbol, ts.Expression[]>();
  const all: ts.Node[] = [];
  const gather = (node: ts.Node): void => {
    all.push(node);
    if (ts.isCallExpression(node)) {
      const callee = declared(node.expression);
      if (callee) calls.set(callee, [...(calls.get(callee) ?? []), node]);
    }
    if (ts.isIdentifier(node) && !nameSpot(node)) {
      const callee = declared(node);
      const call = node.parent;
      const named =
        (ts.isFunctionDeclaration(call) || ts.isVariableDeclaration(call)) &&
        call.name === node;
      if (
        callee &&
        !named &&
        !(ts.isCallExpression(call) && call.expression === node)
      ) {
        handed.add(callee);
      }
    }
    if (
      ts.isBinaryExpression(node) &&
      node.operatorToken.kind >= ts.SyntaxKind.FirstAssignment &&
      node.operatorToken.kind <= ts.SyntaxKind.LastAssignment &&
      ts.isIdentifier(node.left)
    ) {
      const symbol = symbolOf(node.left);
      if (symbol)
        assigned.set(symbol, [...(assigned.get(symbol) ?? []), node.right]);
    }
    ts.forEachChild(node, gather);
  };
  gather(source);

  // The words in quotes an expression can only be; null where it can be
  // anything else, or where the check cannot follow it.
  const literals = (
    node: ts.Node,
    seen = new Set<ts.Node>(),
  ): Set<string> | null => {
    if (seen.has(node)) return new Set();
    seen.add(node);
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
      return new Set([node.text]);
    }
    if (ts.isParenthesizedExpression(node))
      return literals(node.expression, seen);
    if (ts.isConditionalExpression(node)) {
      const one = literals(node.whenTrue, seen);
      const two = literals(node.whenFalse, seen);
      return one && two ? new Set([...one, ...two]) : null;
    }
    if (!ts.isIdentifier(node)) return null;
    const symbol = symbolOf(node);
    const at = symbol?.valueDeclaration;
    if (!symbol || !at || assigned.has(symbol)) return null;
    if (ts.isParameter(at)) return handedIn(at, seen, literals);
    if (ts.isVariableDeclaration(at) && at.initializer) {
      return literals(at.initializer, seen);
    }
    if (
      ts.isBindingElement(at) &&
      ts.isArrayBindingPattern(at.parent) &&
      at.parent.elements.indexOf(at) === 0 &&
      ts.isVariableDeclaration(at.parent.parent) &&
      ts.isVariableDeclarationList(at.parent.parent.parent) &&
      ts.isForOfStatement(at.parent.parent.parent.parent)
    ) {
      const over = unwrap(at.parent.parent.parent.parent.expression);
      if (
        ts.isCallExpression(over) &&
        ts.isPropertyAccessExpression(over.expression) &&
        globalOf(over.expression.expression) === "Object" &&
        over.expression.name.text === "entries" &&
        over.arguments.length === 1
      ) {
        return keys(over.arguments[0], seen);
      }
    }
    return null;
  };
  // The keys of an object: those it is written with in the open.
  const keys = (node: ts.Node, seen: Set<ts.Node>): Set<string> | null => {
    if (seen.has(node)) return new Set();
    seen.add(node);
    if (ts.isObjectLiteralExpression(node)) {
      const found = new Set<string>();
      for (const one of node.properties) {
        if (
          (ts.isPropertyAssignment(one) ||
            ts.isShorthandPropertyAssignment(one) ||
            ts.isMethodDeclaration(one)) &&
          (ts.isIdentifier(one.name) || ts.isStringLiteral(one.name))
        ) {
          found.add(one.name.text);
        } else {
          return null;
        }
      }
      return found;
    }
    if (!ts.isIdentifier(node)) return null;
    const symbol = symbolOf(node);
    const at = symbol?.valueDeclaration;
    if (!symbol || !at || assigned.has(symbol)) return null;
    if (ts.isParameter(at)) return handedIn(at, seen, keys);
    return null;
  };
  // What a parameter of a function is handed: each argument of each call,
  // or its default where the call gives none.
  function handedIn(
    at: ts.ParameterDeclaration,
    seen: Set<ts.Node>,
    read: (node: ts.Node, seen: Set<ts.Node>) => Set<string> | null,
  ): Set<string> | null {
    const owner = at.parent;
    if (!fn(owner) || handed.has(owner) || at.dotDotDotToken) return null;
    const index = owner.parameters.indexOf(at);
    const found = new Set<string>();
    const from = calls.get(owner) ?? [];
    if (from.length === 0) return null;
    for (const call of from) {
      if (
        call.arguments
          .slice(0, index + 1)
          .some((one) => ts.isSpreadElement(one))
      ) {
        return null;
      }
      const given = call.arguments[index] ?? at.initializer;
      if (given === undefined) continue;
      const got = read(given, seen);
      if (got === null) return null;
      for (const one of got) found.add(one);
    }
    return found;
  }

  // The base name of an object: a.b.c is a.
  const baseOf = (node: ts.Expression): ts.Symbol | undefined => {
    let at = unwrap(node);
    while (
      ts.isPropertyAccessExpression(at) ||
      ts.isElementAccessExpression(at)
    ) {
      at = unwrap(at.expression);
    }
    return ts.isIdentifier(at) ? symbolOf(at) : undefined;
  };
  // Each name of the page, and where it gets a value from: what can make it
  // an object of the browser.
  const sources = new Map<ts.Symbol, ts.Expression[]>();
  const browser = new Set<ts.Symbol>();
  // Names something is written into, and the values a parameter gets from
  // the calls of its function.
  const writtenInto = new Set<ts.Symbol>();
  const fromCalls = new Set<ts.Node>();
  const give = (target: ts.Node, from: ts.Expression | "browser"): void => {
    const into =
      ts.isPropertyAccessExpression(target) ||
      ts.isElementAccessExpression(target);
    let base = target;
    while (
      ts.isPropertyAccessExpression(base) ||
      ts.isElementAccessExpression(base) ||
      ts.isParenthesizedExpression(base)
    ) {
      base = base.expression;
    }
    const bound: ts.Identifier[] = [];
    const bind = (at: ts.Node): void => {
      if (ts.isIdentifier(at) && !nameSpot(at)) bound.push(at);
      else if (!ts.isIdentifier(at)) ts.forEachChild(at, bind);
    };
    bind(base);
    for (const name of bound) {
      const symbol = symbolOf(name);
      if (!symbol || !own(symbol)) continue;
      if (into) writtenInto.add(symbol);
      if (from === "browser") browser.add(symbol);
      else sources.set(symbol, [...(sources.get(symbol) ?? []), from]);
    }
  };
  const returns = (body: ts.FunctionLikeDeclaration): ts.Expression[] => {
    if (body.body && !ts.isBlock(body.body)) return [body.body];
    const found: ts.Expression[] = [];
    const walk = (at: ts.Node): void => {
      if (ts.isReturnStatement(at) && at.expression) found.push(at.expression);
      if (!fn(at)) ts.forEachChild(at, walk);
    };
    if (body.body) ts.forEachChild(body.body, walk);
    return found;
  };
  for (const node of all) {
    if (ts.isVariableDeclaration(node)) {
      const loop = node.parent.parent;
      if (node.initializer && !fn(node.initializer)) {
        give(node.name, node.initializer);
      } else if (fn(node.initializer)) {
        for (const one of returns(node.initializer)) give(node.name, one);
      } else if (ts.isForOfStatement(loop) || ts.isForInStatement(loop)) {
        give(node.name, loop.expression);
      }
    }
    if (ts.isFunctionDeclaration(node) && node.name) {
      for (const one of returns(node)) give(node.name, one);
    }
    if (ts.isCatchClause(node) && node.variableDeclaration) {
      give(node.variableDeclaration.name, "browser");
    }
    if (
      ts.isBinaryExpression(node) &&
      node.operatorToken.kind >= ts.SyntaxKind.FirstAssignment &&
      node.operatorToken.kind <= ts.SyntaxKind.LastAssignment
    ) {
      give(node.left, node.right);
    }
    if (ts.isCallExpression(node)) {
      const callee = node.expression;
      if (
        ts.isPropertyAccessExpression(callee) &&
        /^(push|unshift|splice|fill|copyWithin|set|add)$/.test(callee.name.text)
      ) {
        for (const one of node.arguments) {
          if (!fn(one)) {
            give(callee.expression, one);
            const base = baseOf(callee.expression);
            if (base) writtenInto.add(base);
          }
        }
      }
      if (
        ts.isPropertyAccessExpression(callee) &&
        globalOf(callee.expression) === "Object" &&
        node.arguments[0]
      ) {
        for (const one of node.arguments.slice(1)) give(node.arguments[0], one);
        const base = baseOf(node.arguments[0] as ts.Expression);
        if (base) writtenInto.add(base);
      }
    }
    if (fn(node)) {
      const at = node.parent;
      const owner = declared(
        ts.isVariableDeclaration(at) ? at.name : (node.name ?? at),
      );
      if (owner === node && !handed.has(node)) {
        for (const call of calls.get(node) ?? []) {
          node.parameters.forEach((parameter, index) => {
            const given = parameter.dotDotDotToken
              ? call.arguments.slice(index)
              : call.arguments.slice(index, index + 1);
            for (const one of given) {
              const value = ts.isSpreadElement(one) ? one.expression : one;
              fromCalls.add(value);
              give(parameter.name, value);
            }
          });
        }
        for (const parameter of node.parameters) {
          if (parameter.initializer)
            give(parameter.name, parameter.initializer);
        }
      } else if (
        ts.isCallExpression(at) &&
        at.arguments.includes(node as ts.Expression) &&
        ts.isPropertyAccessExpression(at.expression) &&
        arrayWays.has(at.expression.name.text)
      ) {
        node.parameters.forEach((parameter, index) => {
          const reduce = at.expression.getText().endsWith(".reduce");
          if (index === 0 || (reduce && index === 1)) {
            give(
              parameter.name,
              (at.expression as ts.PropertyAccessExpression).expression,
            );
          }
        });
      } else if (
        ts.isCallExpression(at) &&
        at.arguments.includes(node as ts.Expression) &&
        declared(at.expression) &&
        !handed.has(declared(at.expression) as ts.Node)
      ) {
        // A function handed to a function of the page: its parameters get
        // what that function calls it with, where it only calls it.
        const taker = declared(at.expression) as ts.FunctionLikeDeclaration;
        const slot =
          taker.parameters[at.arguments.indexOf(node as ts.Expression)];
        const inner =
          slot && ts.isIdentifier(slot.name) ? symbolOf(slot.name) : undefined;
        const called: ts.CallExpression[] = [];
        let other = !inner;
        const look = (one: ts.Node): void => {
          if (
            ts.isIdentifier(one) &&
            one !== slot?.name &&
            inner &&
            symbolOf(one) === inner
          ) {
            if (
              ts.isCallExpression(one.parent) &&
              one.parent.expression === one
            ) {
              called.push(one.parent);
            } else {
              other = true;
            }
          }
          ts.forEachChild(one, look);
        };
        if (taker.body) look(taker.body);
        node.parameters.forEach((parameter, index) => {
          if (other) give(parameter.name, "browser");
          for (const call of called) {
            const given = call.arguments[index];
            if (given) give(parameter.name, given);
          }
        });
      } else {
        for (const parameter of node.parameters)
          give(parameter.name, "browser");
      }
    }
  }
  // Whether an expression can be an object of the browser.
  const mayBe = (node: ts.Expression): boolean => {
    const at = unwrap(node);
    if (ts.isIdentifier(at)) {
      const global = globalOf(at);
      if (global !== null) return !/^(undefined|NaN|Infinity)$/.test(global);
      const symbol = symbolOf(at);
      return symbol !== undefined && browser.has(symbol);
    }
    if (ts.isPropertyAccessExpression(at)) {
      return !dataNames.has(at.name.text) && mayBe(at.expression);
    }
    if (ts.isElementAccessExpression(at)) return mayBe(at.expression);
    if (ts.isCallExpression(at)) {
      const callee = at.expression;
      if (ts.isPropertyAccessExpression(callee)) {
        const global = globalOf(callee.expression);
        const way = callee.name.text;
        if (global === "document") return true;
        if (global === "JSON" || global === "localStorage") return false;
        if (global === "Object" || global === "Array") {
          return at.arguments.some((one) => mayBe(one as ts.Expression));
        }
        if (global !== null) return false;
        if (dataWays.has(way)) return false;
        if (arrayWays.has(way)) {
          return (
            mayBe(callee.expression) ||
            at.arguments.some((one) => fn(one) && returns(one).some(mayBe))
          );
        }
        return mayBe(callee.expression);
      }
      const global = globalOf(callee);
      if (global === "fetch") return true;
      if (global === "structuredClone") {
        return at.arguments.some((one) => mayBe(one as ts.Expression));
      }
      if (global !== null) return false;
      if (ts.isIdentifier(callee)) {
        const symbol = symbolOf(callee);
        return symbol !== undefined && browser.has(symbol);
      }
      return true;
    }
    if (ts.isNewExpression(at)) return globalOf(at.expression) !== "Date";
    if (ts.isConditionalExpression(at)) {
      return mayBe(at.whenTrue) || mayBe(at.whenFalse);
    }
    if (ts.isBinaryExpression(at)) {
      const kind = at.operatorToken.kind;
      if (
        kind === ts.SyntaxKind.QuestionQuestionToken ||
        kind === ts.SyntaxKind.BarBarToken ||
        kind === ts.SyntaxKind.AmpersandAmpersandToken
      ) {
        return mayBe(at.left) || mayBe(at.right);
      }
      if (
        kind >= ts.SyntaxKind.FirstAssignment &&
        kind <= ts.SyntaxKind.LastAssignment
      ) {
        return mayBe(at.right);
      }
      if (kind === ts.SyntaxKind.CommaToken) return mayBe(at.right);
      return false;
    }
    if (ts.isObjectLiteralExpression(at)) {
      return at.properties.some((one) =>
        ts.isPropertyAssignment(one)
          ? mayBe(one.initializer)
          : ts.isShorthandPropertyAssignment(one)
            ? mayBe(one.name)
            : ts.isSpreadAssignment(one)
              ? mayBe(one.expression)
              : false,
      );
    }
    if (ts.isArrayLiteralExpression(at)) {
      return at.elements.some((one) =>
        mayBe(ts.isSpreadElement(one) ? one.expression : one),
      );
    }
    if (ts.isSpreadElement(at)) return mayBe(at.expression);
    return false;
  };
  for (let grew = true; grew;) {
    grew = false;
    for (const [symbol, froms] of sources) {
      if (!browser.has(symbol) && froms.some(mayBe)) {
        browser.add(symbol);
        grew = true;
      }
    }
  }

  // A key not built at run time: a number, words in quotes, a key of the
  // object it reads, or words as they came from the data of an answer.
  // Words put together at run time pass only where a sign in them, such as
  // a slash, is in no name of the browser.
  const keyOk = (
    node: ts.Expression,
    object: ts.Expression,
    seen = new Set<ts.Node>(),
  ): boolean => {
    const at = unwrap(node);
    if (seen.has(at)) return true;
    seen.add(at);
    if (ts.isNumericLiteral(at)) return true;
    if (ts.isStringLiteralLike(at)) return !denied.has(at.text);
    if (ts.isTemplateExpression(at)) {
      return [
        at.head.text,
        ...at.templateSpans.map((one) => one.literal.text),
      ].some((part) => /[^\w$]/.test(part));
    }
    if (ts.isPrefixUnaryExpression(at) || ts.isBinaryExpression(at)) {
      return (
        (ts.isPrefixUnaryExpression(at) && ts.isNumericLiteral(at.operand)) ||
        (ts.isBinaryExpression(at) &&
          [
            ts.SyntaxKind.MinusToken,
            ts.SyntaxKind.AsteriskToken,
            ts.SyntaxKind.SlashToken,
            ts.SyntaxKind.PercentToken,
          ].includes(at.operatorToken.kind))
      );
    }
    if (ts.isPropertyAccessExpression(at) || ts.isElementAccessExpression(at)) {
      return !mayBe(at.expression) && !mayBe(at);
    }
    if (!ts.isIdentifier(at)) return false;
    const symbol = symbolOf(at);
    const declaration = symbol?.valueDeclaration;
    if (!symbol || !declaration || globalOf(at) !== null) return false;
    if (ts.isParameter(declaration)) {
      const owner = declaration.parent;
      const index = owner.parameters.indexOf(declaration);
      const call = owner.parent;
      if (
        fn(owner) &&
        ts.isCallExpression(call) &&
        call.arguments.includes(owner as ts.Expression) &&
        ts.isPropertyAccessExpression(call.expression) &&
        arrayWays.has(call.expression.name.text)
      ) {
        if (index === 1 && call.expression.name.text !== "reduce") return true;
        if (index !== 0) return false;
        let over = unwrap(call.expression.expression);
        while (
          ts.isCallExpression(over) &&
          ts.isPropertyAccessExpression(over.expression) &&
          /^(sort|filter|slice|reverse)$/.test(over.expression.name.text)
        ) {
          over = unwrap(over.expression.expression);
        }
        if (
          ts.isCallExpression(over) &&
          ts.isPropertyAccessExpression(over.expression) &&
          globalOf(over.expression.expression) === "Object" &&
          over.expression.name.text === "keys" &&
          over.arguments.length === 1
        ) {
          return baseOf(over.arguments[0] as ts.Expression) === baseOf(object);
        }
        return elementsOk(over, seen);
      }
      if (handed.has(owner) || !fn(owner)) return false;
      const from = calls.get(owner) ?? [];
      return (
        from.length > 0 &&
        from.every((one) => {
          const given = one.arguments[index] ?? declaration.initializer;
          return (
            given !== undefined &&
            !ts.isSpreadElement(given) &&
            keyOk(given, object, seen)
          );
        })
      );
    }
    if (
      ts.isBindingElement(declaration) ||
      (ts.isVariableDeclaration(declaration) && !declaration.initializer)
    ) {
      let loop: ts.Node = declaration;
      while (
        !ts.isForOfStatement(loop) &&
        !ts.isSourceFile(loop) &&
        !fn(loop)
      ) {
        loop = loop.parent;
      }
      if (!ts.isForOfStatement(loop)) return false;
      const over = unwrap(loop.expression);
      if (
        ts.isCallExpression(over) &&
        ts.isPropertyAccessExpression(over.expression) &&
        globalOf(over.expression.expression) === "Object" &&
        /^(keys|entries)$/.test(over.expression.name.text)
      ) {
        return baseOf(over.arguments[0] as ts.Expression) === baseOf(object);
      }
      return elementsOk(over, seen);
    }
    if (ts.isVariableDeclaration(declaration) && declaration.initializer) {
      return (
        !assigned.has(symbol) && keyOk(declaration.initializer, object, seen)
      );
    }
    return false;
  };
  // The things of a list are keys not built at run time.
  const elementsOk = (node: ts.Expression, seen: Set<ts.Node>): boolean => {
    const at = unwrap(node);
    if (ts.isArrayLiteralExpression(at)) {
      return at.elements.every(
        (one) =>
          !ts.isSpreadElement(one) &&
          (ts.isStringLiteralLike(one)
            ? !denied.has(one.text)
            : ts.isNumericLiteral(one)),
      );
    }
    if (ts.isPropertyAccessExpression(at) || ts.isElementAccessExpression(at)) {
      return !mayBe(at);
    }
    if (ts.isIdentifier(at)) {
      const symbol = symbolOf(at);
      const declaration = symbol?.valueDeclaration;
      if (!symbol || globalOf(at) !== null || !declaration) return false;
      if (ts.isVariableDeclaration(declaration) && declaration.initializer) {
        return (
          !assigned.has(symbol) && elementsOk(declaration.initializer, seen)
        );
      }
      if (ts.isParameter(declaration)) {
        const owner = declaration.parent;
        if (handed.has(owner) || !fn(owner)) return false;
        const index = owner.parameters.indexOf(declaration);
        const from = calls.get(owner) ?? [];
        return (
          from.length > 0 &&
          from.every((one) => {
            const given = one.arguments[index] ?? declaration.initializer;
            return (
              given !== undefined &&
              !ts.isSpreadElement(given) &&
              elementsOk(given, seen)
            );
          })
        );
      }
      return false;
    }
    if (
      ts.isCallExpression(at) &&
      ts.isPropertyAccessExpression(at.expression) &&
      /^(filter|slice|sort|reverse)$/.test(at.expression.name.text)
    ) {
      return elementsOk(at.expression.expression, seen);
    }
    if (ts.isCallExpression(at) && declared(at.expression)) {
      const body = declared(at.expression) as ts.FunctionLikeDeclaration;
      if (seen.has(body)) return true;
      seen.add(body);
      const given = returns(body);
      return given.length > 0 && given.every((one) => elementsOk(one, seen));
    }
    if (
      ts.isCallExpression(at) &&
      ts.isPropertyAccessExpression(at.expression) &&
      at.expression.name.text === "map" &&
      fn(at.arguments[0])
    ) {
      return returns(at.arguments[0]).every(
        (one) =>
          (ts.isPropertyAccessExpression(one) ||
            ts.isElementAccessExpression(one)) &&
          !mayBe(one),
      );
    }
    return false;
  };
  // A callee the check can follow: a function of the page, a global of the
  // list, or a parameter that is only ever handed such a function.
  const callable = (
    node: ts.Expression,
    seen = new Set<ts.Node>(),
  ): boolean => {
    const at = ts.isParenthesizedExpression(node) ? node.expression : node;
    if (fn(at)) return true;
    if (!ts.isIdentifier(at)) return false;
    if (seen.has(at)) return true;
    seen.add(at);
    if (declared(at)) return true;
    const global = globalOf(at);
    if (global !== null) return global in globals;
    const declaration = symbolOf(at)?.valueDeclaration;
    if (!declaration || !ts.isParameter(declaration)) return false;
    const owner = declaration.parent;
    if (handed.has(owner) || !fn(owner)) return false;
    const index = owner.parameters.indexOf(declaration);
    const from = calls.get(owner) ?? [];
    return from.every((one) => {
      const given = one.arguments[index];
      return (
        given !== undefined &&
        !ts.isSpreadElement(given) &&
        callable(given, seen)
      );
    });
  };

  // The rules on every node of the script.
  const uses: ts.CallExpression[] = [];
  for (const node of all) {
    if (
      node.kind === ts.SyntaxKind.ThisKeyword ||
      node.kind === ts.SyntaxKind.ImportKeyword ||
      ts.isImportDeclaration(node) ||
      ts.isWithStatement(node) ||
      ts.isMetaProperty(node) ||
      ts.isClassLike(node)
    ) {
      deny(`it uses what the check cannot follow, ${where(node)}`);
    }
    if (
      ts.isIdentifier(node) &&
      nameSpot(node) &&
      denied.has(node.text) &&
      !(
        node.text === "href" &&
        (ts.isPropertyAssignment(node.parent) ||
          ts.isShorthandPropertyAssignment(node.parent))
      )
    ) {
      deny(`it names ${node.text}, ${where(node.parent)}`);
    }
    const global = globalOf(node);
    if (global !== null) {
      const members = globals[global];
      if (!members) deny(`it reaches ${global}, ${where(node.parent)}`);
      const parent = node.parent;
      const member =
        ts.isPropertyAccessExpression(parent) && parent.expression === node
          ? parent.name.text
          : null;
      const called =
        (ts.isCallExpression(parent) || ts.isNewExpression(parent)) &&
        parent.expression === node &&
        /^(String|Number|Boolean|Object|Array|Date)$/.test(global);
      if (
        members.length > 0 &&
        !called &&
        (member === null || !members.includes(member))
      ) {
        deny(
          `it uses ${global} other than by ${members.join(", ")}, ${where(parent)}`,
        );
      }
      if (members.length === 0 && member !== null) {
        deny(`it uses a member of ${global}, ${where(parent)}`);
      }
      if (ts.isElementAccessExpression(parent) && parent.expression === node) {
        deny(`it reaches into ${global} by a key, ${where(parent)}`);
      }
      if (
        global === "setTimeout" &&
        !(
          ts.isCallExpression(parent) &&
          parent.expression === node &&
          (fn(parent.arguments[0]) || declared(parent.arguments[0]))
        )
      ) {
        deny(`a timer runs what is not a function, ${where(parent)}`);
      }
      if (global === "localStorage") {
        const call = parent.parent;
        if (
          !ts.isCallExpression(call) ||
          call.expression !== parent ||
          call.arguments.length === 0 ||
          !ts.isStringLiteral(call.arguments[0])
        ) {
          deny(
            `localStorage is used other than with a key in quotes, ${where(parent)}`,
          );
        }
        uses.push(call as ts.CallExpression);
      }
      if (global === "document" && member === "createElement") {
        const call = parent.parent;
        const tags = ts.isCallExpression(call)
          ? literals(call.arguments[0])
          : null;
        if (
          tags === null ||
          [...tags].some((tag) =>
            /^(script|iframe|frame|frameset|object|embed|base|link|meta|style|template|portal)$/i.test(
              tag,
            ),
          )
        ) {
          deny(`it makes an element it cannot follow, ${where(call)}`);
        }
      }
    }
    if (
      ts.isElementAccessExpression(node) &&
      !ts.isStringLiteralLike(node.argumentExpression) &&
      !ts.isNumericLiteral(node.argumentExpression)
    ) {
      const write =
        ts.isBinaryExpression(node.parent) &&
        node.parent.left === node &&
        node.parent.operatorToken.kind === ts.SyntaxKind.EqualsToken;
      const browserObject = mayBe(node.expression);
      const named = browserObject ? literals(node.argumentExpression) : null;
      if (
        browserObject
          ? named === null ||
            [...named].some((one) => denied.has(one) && one !== "href")
          : !write && !keyOk(node.argumentExpression, node.expression)
      ) {
        deny(`a key built at run time is used, ${where(node)}`);
      }
    }
    if (
      ts.isCallExpression(node) &&
      !(
        ts.isPropertyAccessExpression(node.expression) ||
        (ts.isElementAccessExpression(node.expression) &&
          ts.isStringLiteralLike(node.expression.argumentExpression)) ||
        callable(node.expression)
      )
    ) {
      deny(`it calls what the check cannot follow, ${where(node)}`);
    }
    if (
      ts.isNewExpression(node) &&
      !/^(AbortController|Date)$/.test(globalOf(node.expression) ?? "")
    ) {
      deny(`it makes what the check cannot follow, ${where(node)}`);
    }
    if (ts.isTaggedTemplateExpression(node)) {
      deny(`it tags a template, ${where(node)}`);
    }
    if (
      ts.isElementAccessExpression(node) &&
      ts.isStringLiteralLike(node.argumentExpression) &&
      denied.has(node.argumentExpression.text)
    ) {
      deny(`it names ${node.argumentExpression.text}, ${where(node)}`);
    }
    if (
      ts.isCallExpression(node) &&
      ts.isPropertyAccessExpression(node.expression) &&
      node.expression.name.text === "setAttribute"
    ) {
      const named = literals(node.arguments[0]);
      const inQuotes = ts.isStringLiteralLike(node.arguments[0] ?? node);
      if (
        named === null ||
        [...named].some(
          (one) => denied.has(one) && (one !== "href" || inQuotes),
        )
      ) {
        deny(`an attribute is named at run time, ${where(node)}`);
      }
    }
    if (
      (ts.isPropertyAssignment(node) ||
        ts.isShorthandPropertyAssignment(node)) &&
      /^on[a-z]{3,}$/i.test(node.name.getText().replace(/["']/g, "")) &&
      !(
        ts.isPropertyAssignment(node) &&
        (fn(node.initializer) || declared(node.initializer))
      )
    ) {
      deny(`a handler is not a function, ${where(node)}`);
    }
  }

  const writes = uses.filter(
    (call) =>
      ts.isPropertyAccessExpression(call.expression) &&
      call.expression.name.text === "setItem",
  );
  const kept = new Set(
    writes.map((call) => (call.arguments[0] as ts.StringLiteral).text),
  );

  // Names that can hold the same object are one group: what is written into
  // one of them is written into all.
  const groups = new Map<ts.Symbol, Set<ts.Symbol>>();
  const groupOf = (symbol: ts.Symbol): Set<ts.Symbol> =>
    groups.get(symbol) ?? new Set([symbol]);
  const roots = (node: ts.Expression): ts.Symbol[] => {
    const at = unwrap(node);
    if (ts.isIdentifier(at)) {
      const symbol = symbolOf(at);
      return symbol && own(symbol) ? [symbol] : [];
    }
    if (ts.isPropertyAccessExpression(at) || ts.isElementAccessExpression(at)) {
      return roots(at.expression);
    }
    if (ts.isConditionalExpression(at)) {
      return [...roots(at.whenTrue), ...roots(at.whenFalse)];
    }
    if (ts.isBinaryExpression(at))
      return [...roots(at.left), ...roots(at.right)];
    if (ts.isCallExpression(at)) {
      const body = declared(at.expression);
      if (!body) return [];
      return body.parameters.flatMap((parameter, index) =>
        ts.isIdentifier(parameter.name) &&
        returns(body).some(
          (one) =>
            ts.isIdentifier(unwrap(one)) &&
            symbolOf(unwrap(one) as ts.Identifier) ===
              symbolOf(parameter.name as ts.Identifier),
        ) &&
        at.arguments[index]
          ? roots(at.arguments[index] as ts.Expression)
          : [],
      );
    }
    return [];
  };
  const join2 = (one: ts.Symbol, other: ts.Symbol): boolean => {
    if (groupOf(one).has(other)) return false;
    const all = new Set([...groupOf(one), ...groupOf(other)]);
    for (const each of all) groups.set(each, all);
    return true;
  };
  // A parameter is one with what its calls hand it only where something is
  // written into it: a value only read stays apart.
  const handedOn: [ts.Symbol, ts.Expression][] = [];
  for (const [symbol, froms] of sources) {
    for (const from of froms) {
      if (fromCalls.has(from)) handedOn.push([symbol, from]);
      else for (const other of roots(from)) join2(symbol, other);
    }
  }
  for (let grew = true; grew;) {
    grew = false;
    for (const [symbol, from] of handedOn) {
      if ([...groupOf(symbol)].some((one) => writtenInto.has(one))) {
        for (const other of roots(from)) grew = join2(symbol, other) || grew;
      }
    }
  }
  const sourcesOf = (symbol: ts.Symbol): ts.Expression[] =>
    [...groupOf(symbol)].flatMap((one) => sources.get(one) ?? []);

  // The answer of a call of Arch by a function of the page, named by the
  // word in quotes it is first given ("login" or "code"): a group whose every
  // value is that answer, null, an empty list or object, or what is read out
  // of such an answer, and that the page writes nothing else into.
  const answerOf = (word: string) => {
    const known = new Map<ts.Symbol, boolean>();
    const is = (symbol: ts.Symbol): boolean => {
      if (known.has(symbol)) return known.get(symbol) as boolean;
      for (const one of groupOf(symbol)) known.set(one, true);
      const ok = sourcesOf(symbol).every((from) => value(from));
      for (const one of groupOf(symbol)) known.set(one, ok);
      return ok;
    };
    const value = (node: ts.Expression): boolean => {
      const at = unwrap(node);
      if (at.kind === ts.SyntaxKind.NullKeyword) return true;
      if (
        (ts.isObjectLiteralExpression(at) && at.properties.length === 0) ||
        (ts.isArrayLiteralExpression(at) && at.elements.length === 0)
      ) {
        return true;
      }
      if (
        ts.isCallExpression(at) &&
        at.arguments[0] !== undefined &&
        ts.isStringLiteral(at.arguments[0]) &&
        at.arguments[0].text === word
      ) {
        return handsBack(at.expression, word);
      }
      if (ts.isBinaryExpression(at)) {
        const kind = at.operatorToken.kind;
        if (
          kind === ts.SyntaxKind.QuestionQuestionToken ||
          kind === ts.SyntaxKind.BarBarToken ||
          kind === ts.SyntaxKind.QuestionQuestionEqualsToken ||
          kind === ts.SyntaxKind.EqualsToken
        ) {
          return value(at.left) && value(at.right);
        }
        return false;
      }
      if (ts.isConditionalExpression(at)) {
        return value(at.whenTrue) && value(at.whenFalse);
      }
      return part(at);
    };
    // What is read out of the answer: a.b, a[k], a.b.at(-1), a.b.split(...).
    const part = (node: ts.Expression): boolean => {
      const at = unwrap(node);
      if (ts.isIdentifier(at)) {
        const symbol = symbolOf(at);
        return (
          symbol !== undefined && own(symbol) && !declared(at) && is(symbol)
        );
      }
      if (
        ts.isPropertyAccessExpression(at) ||
        ts.isElementAccessExpression(at)
      ) {
        return part(at.expression);
      }
      if (
        ts.isCallExpression(at) &&
        ts.isPropertyAccessExpression(at.expression) &&
        /^(at|split|slice|filter|find|sort)$/.test(at.expression.name.text)
      ) {
        return part(at.expression.expression);
      }
      return false;
    };
    return { is, part };
  };
  // A function of the page hands back Arch's answer unchanged: it makes one
  // call, to /api/<word> on the same site, and each of its returns is null, or
  // the parsed body of that call. The answer of the call is held in one name,
  // whose group holds no other name and no name of it is written into; that
  // name is used only to read its status or ok, or to call its json, and is
  // held in or handed to no other name. The word is in quotes or its first
  // parameter.
  function handsBack(callee: ts.Expression, word: string): boolean {
    const body = declared(callee);
    if (!body) return false;
    const fetches: ts.CallExpression[] = [];
    const findFetch = (at: ts.Node): void => {
      if (ts.isCallExpression(at) && globalOf(at.expression) === "fetch") {
        fetches.push(at);
      }
      ts.forEachChild(at, findFetch);
    };
    findFetch(body);
    if (fetches.length !== 1) return false;
    // Each use of the name the answer is held in reads its status or ok, or
    // calls its json; any other use holds it in or hands it to another name.
    const onlyRead = (held: ts.Symbol): boolean =>
      all.every((node) => {
        if (
          !ts.isIdentifier(node) ||
          nameSpot(node) ||
          symbolOf(node) !== held ||
          (held.valueDeclaration as ts.NamedDeclaration).name === node
        ) {
          return true;
        }
        const member = node.parent;
        if (
          !ts.isPropertyAccessExpression(member) ||
          member.expression !== node
        ) {
          return false;
        }
        const use = member.parent;
        if (member.name.text === "json") {
          return (
            ts.isCallExpression(use) &&
            use.expression === member &&
            use.arguments.length === 0
          );
        }
        return (
          /^(status|ok)$/.test(member.name.text) &&
          !(
            ts.isBinaryExpression(use) &&
            use.left === member &&
            use.operatorToken.kind >= ts.SyntaxKind.FirstAssignment &&
            use.operatorToken.kind <= ts.SyntaxKind.LastAssignment
          ) &&
          !ts.isDeleteExpression(use) &&
          !ts.isPrefixUnaryExpression(use) &&
          !ts.isPostfixUnaryExpression(use)
        );
      });
    const verb = body.parameters[0];
    const verbSymbol =
      verb && ts.isIdentifier(verb.name) ? symbolOf(verb.name) : undefined;
    if (verbSymbol && assigned.has(verbSymbol)) return false;
    const address = (node: ts.Expression | undefined): boolean => {
      if (!node) return false;
      const at = unwrap(node);
      if (ts.isStringLiteralLike(at)) return at.text === `/api/${word}`;
      if (
        ts.isTemplateExpression(at) &&
        at.head.text === "/api/" &&
        at.templateSpans.length === 1 &&
        at.templateSpans[0].literal.text === "" &&
        ts.isIdentifier(at.templateSpans[0].expression)
      ) {
        return (
          verbSymbol !== undefined &&
          symbolOf(at.templateSpans[0].expression) === verbSymbol
        );
      }
      return false;
    };
    const parsed = (node: ts.Expression): boolean => {
      const at = unwrap(node);
      if (
        at.kind === ts.SyntaxKind.NullKeyword ||
        (ts.isIdentifier(at) &&
          at.text === "undefined" &&
          globalOf(at) !== null)
      ) {
        return true;
      }
      if (ts.isConditionalExpression(at)) {
        return parsed(at.whenTrue) && parsed(at.whenFalse);
      }
      if (
        !ts.isCallExpression(at) ||
        at.arguments.length !== 0 ||
        !ts.isPropertyAccessExpression(at.expression) ||
        at.expression.name.text !== "json" ||
        !ts.isIdentifier(at.expression.expression)
      ) {
        return false;
      }
      const held = symbolOf(at.expression.expression);
      const declaration = held?.valueDeclaration;
      if (
        !held ||
        !declaration ||
        !ts.isVariableDeclaration(declaration) ||
        !(declaration.parent.flags & ts.NodeFlags.Const) ||
        !declaration.initializer ||
        [...groupOf(held)].some(
          (one) => one !== held || writtenInto.has(one),
        ) ||
        !onlyRead(held) ||
        !isInside(declaration, body)
      ) {
        return false;
      }
      const call = unwrap(declaration.initializer);
      return (
        call === fetches[0] &&
        ts.isCallExpression(call) &&
        globalOf(call.expression) === "fetch" &&
        address(call.arguments[0])
      );
    };
    const given = returns(body);
    return given.length > 0 && given.every(parsed);
  }
  const isInside = (node: ts.Node, outer: ts.Node): boolean => {
    for (let at: ts.Node | undefined = node; at; at = at.parent) {
      if (at === outer) return true;
    }
    return false;
  };
  const login = answerOf("login");
  const code = answerOf("code");

  // The parameters of handlers, which the browser hands an event: they are
  // only read, and only words, numbers or yes/no are taken out of them; a
  // name that holds a part of the event is held to the same.
  const dataRead =
    /^(value|checked|key|code|shiftKey|ctrlKey|altKey|metaKey|tagName|isContentEditable|isComposing|repeat)$/;
  const readOnly = (symbol: ts.Symbol, depth: number): void => {
    for (const node of all) {
      if (
        !ts.isIdentifier(node) ||
        nameSpot(node) ||
        symbolOf(node) !== symbol
      ) {
        continue;
      }
      if (
        symbol.valueDeclaration &&
        (symbol.valueDeclaration as ts.NamedDeclaration).name === node
      ) {
        continue;
      }
      let top: ts.Expression = node;
      while (
        ts.isPropertyAccessExpression(top.parent) &&
        top.parent.expression === top
      ) {
        top = top.parent;
      }
      const chain = [node.text];
      for (let at: ts.Node = node; at !== top; at = at.parent) {
        chain.push((at.parent as ts.PropertyAccessExpression).name.text);
      }
      const last = chain.at(-1) ?? "";
      const before = chain.at(-2) ?? "";
      const parent = top.parent;
      const write =
        (ts.isBinaryExpression(parent) &&
          parent.left === top &&
          parent.operatorToken.kind >= ts.SyntaxKind.FirstAssignment &&
          parent.operatorToken.kind <= ts.SyntaxKind.LastAssignment) ||
        ts.isDeleteExpression(parent) ||
        (ts.isPrefixUnaryExpression(parent) &&
          (parent.operator === ts.SyntaxKind.PlusPlusToken ||
            parent.operator === ts.SyntaxKind.MinusMinusToken)) ||
        ts.isPostfixUnaryExpression(parent) ||
        ts.isElementAccessExpression(parent);
      const called = ts.isCallExpression(parent) && parent.expression === top;
      const held =
        ts.isVariableDeclaration(parent) &&
        parent.initializer === top &&
        ts.isIdentifier(parent.name) &&
        !!(parent.parent.flags & ts.NodeFlags.Const) &&
        depth < 3;
      if (held && dataRead.test(last)) continue;
      if (held) {
        const alias = symbolOf(parent.name as ts.Identifier);
        if (alias) readOnly(alias, depth + 1);
        continue;
      }
      const ok = called
        ? (chain.length === 2 &&
            /^(preventDefault|stopPropagation)$/.test(last)) ||
          (dataRead.test(before) && dataWays.has(last))
        : !write && dataRead.test(last);
      if (!ok) {
        deny(
          `a handler writes or hands on what the browser gave it, ${where(parent)}`,
        );
      }
    }
  };
  for (const node of all) {
    if (!fn(node)) continue;
    const owner = node;
    const fromBrowser =
      !(
        ts.isVariableDeclaration(owner.parent) &&
        owner.parent.initializer === owner
      ) &&
      !ts.isFunctionDeclaration(owner) &&
      !(
        ts.isCallExpression(owner.parent) &&
        ts.isPropertyAccessExpression(owner.parent.expression) &&
        arrayWays.has(owner.parent.expression.name.text)
      ) &&
      !(ts.isCallExpression(owner.parent) && declared(owner.parent.expression));
    if (!fromBrowser) continue;
    for (const parameter of owner.parameters) {
      const symbol = ts.isIdentifier(parameter.name)
        ? symbolOf(parameter.name)
        : undefined;
      if (symbol) readOnly(symbol, 0);
      else deny(`a handler takes its event apart, ${where(parameter)}`);
    }
  }

  // The calls of the page that make an element: the tags they can make.
  const madeBy = (call: ts.CallExpression, at: number): Set<string> | null =>
    tagOf(call, at, 0);
  function tagOf(
    call: ts.CallExpression,
    at: number,
    depth: number,
  ): Set<string> | null {
    const maker = declared(call.expression);
    if (!maker || depth > 4) return null;
    const slot = maker.parameters[at];
    if (!slot || !ts.isIdentifier(slot.name)) return null;
    const inner = symbolOf(slot.name);
    let found: Set<string> | null = null;
    const walk = (node: ts.Node): void => {
      if (found !== null) return;
      if (ts.isCallExpression(node)) {
        if (
          ts.isPropertyAccessExpression(node.expression) &&
          globalOf(node.expression.expression) === "document" &&
          node.expression.name.text === "createElement"
        ) {
          const tagIn = node.arguments[0];
          const index = ts.isIdentifier(tagIn)
            ? maker.parameters.findIndex(
                (one) =>
                  ts.isIdentifier(one.name) &&
                  symbolOf(one.name) === symbolOf(tagIn),
              )
            : -1;
          found =
            index >= 0 && call.arguments[index]
              ? literals(call.arguments[index])
              : null;
          return;
        }
        const passed = node.arguments.findIndex(
          (one) => ts.isIdentifier(one) && symbolOf(one) === inner,
        );
        if (passed >= 0 && declared(node.expression)) {
          found = tagOf(node, passed, depth + 1);
          return;
        }
      }
      ts.forEachChild(node, walk);
    };
    if (maker.body) walk(maker.body);
    return found;
  }

  // Forms send nothing: each form stops its own sending first, and names no
  // place or way to send to.
  const stopsFirst = (handler: ts.Node | undefined): boolean => {
    if (
      !handler ||
      !fn(handler) ||
      !handler.body ||
      !ts.isBlock(handler.body)
    ) {
      return false;
    }
    const first = handler.body.statements[0];
    const event = handler.parameters[0];
    return (
      first !== undefined &&
      event !== undefined &&
      ts.isExpressionStatement(first) &&
      ts.isCallExpression(first.expression) &&
      first.expression.getText() === `${event.name.getText()}.preventDefault()`
    );
  };
  const byId = (node: ts.Expression): string | null => {
    const at = unwrap(node);
    if (
      !ts.isCallExpression(at) ||
      !ts.isStringLiteral(at.arguments[0] ?? at)
    ) {
      return null;
    }
    const id = (at.arguments[0] as ts.StringLiteral).text;
    if (
      ts.isPropertyAccessExpression(at.expression) &&
      globalOf(at.expression.expression) === "document" &&
      at.expression.name.text === "getElementById"
    ) {
      return id;
    }
    const body = declared(at.expression);
    const given = body ? returns(body) : [];
    return given.length === 1 &&
      ts.isCallExpression(given[0]) &&
      given[0].getText() ===
        `document.getElementById(${body?.parameters[0]?.name.getText()})`
      ? id
      : null;
  };
  for (const [tag] of markup.matchAll(/<form\b[^>]*>/gi)) {
    const id = /\sid\s*=\s*["']?([^"'\s>]+)/i.exec(tag)?.[1];
    const stopped = all.some(
      (node) =>
        ts.isCallExpression(node) &&
        ts.isPropertyAccessExpression(node.expression) &&
        node.expression.name.text === "addEventListener" &&
        byId(node.expression.expression) === id &&
        ts.isStringLiteral(node.arguments[0]) &&
        node.arguments[0].text === "submit" &&
        stopsFirst(node.arguments[1]),
    );
    if (id === undefined || !stopped) {
      deny(`the form ${tag} may send itself`);
    }
  }
  for (const node of all) {
    if (!ts.isCallExpression(node) || !declared(node.expression)) continue;
    node.arguments.forEach((given, index) => {
      if (!ts.isObjectLiteralExpression(given)) return;
      const tags = madeBy(node, index);
      if (tags === null) return;
      const keys = given.properties.map((one) =>
        one.name ? one.name.getText().replace(/["']/g, "") : "",
      );
      if (
        keys.some((one) => /^(method|target|type)$/i.test(one)) &&
        tags.has("form")
      ) {
        deny(`a form names a way or a place to send to, ${where(given)}`);
      }
      if (tags.has("form")) {
        const submit = given.properties.find(
          (one) => one.name?.getText() === "onsubmit",
        );
        if (
          !submit ||
          !ts.isPropertyAssignment(submit) ||
          !stopsFirst(submit.initializer)
        ) {
          deny(`a form may send itself, ${where(given)}`);
        }
      }
      for (const one of given.properties) {
        const key = one.name ? one.name.getText().replace(/["']/g, "") : "";
        const value = ts.isPropertyAssignment(one)
          ? one.initializer
          : ts.isShorthandPropertyAssignment(one)
            ? one.name
            : null;
        if (key === "type" && value && /hidden/i.test(value.getText())) {
          deny(`a field is hidden, ${where(one)}`);
        }
        if (key === "href") {
          if (!tags.has("a") || tags.size !== 1 || !value || !link(value)) {
            deny(`a link is not one of the two links of E7.1, ${where(one)}`);
          }
        }
      }
    });
  }
  // Any other object that names href is not followed.
  for (const node of all) {
    if (
      (ts.isPropertyAssignment(node) ||
        ts.isShorthandPropertyAssignment(node)) &&
      node.name.getText().replace(/["']/g, "") === "href"
    ) {
      const call = node.parent.parent;
      if (!ts.isCallExpression(call) || !declared(call.expression)) {
        deny(`a link is made outside an element, ${where(node)}`);
      }
    }
  }

  // The two links of E7.1: vscode://file/ with the kept folder and a path of
  // the answer of code, or a page of the git host the answer of code names;
  // each part is words in quotes, the kept folder, or read out of the answer
  // of code, put together or encoded.
  function link(node: ts.Expression): boolean {
    const parts = flat(node);
    if (parts === null || parts.length === 0) return false;
    const [first] = parts;
    const start =
      (ts.isStringLiteralLike(first) &&
        first.text.startsWith("vscode://file/")) ||
      (!ts.isStringLiteralLike(first) && code.part(first as ts.Expression));
    return start && parts.every((one) => piece(one, new Set()));
  }
  // The parts of a link put together, in order; null where one is a choice
  // whose sides differ in their first part.
  function flat(node: ts.Node, depth = 0): ts.Node[] | null {
    const at = ts.isExpression(node) ? unwrap(node) : node;
    if (depth > 12) return null;
    if (
      ts.isBinaryExpression(at) &&
      at.operatorToken.kind === ts.SyntaxKind.PlusToken
    ) {
      const left = flat(at.left, depth + 1);
      const right = flat(at.right, depth + 1);
      return left && right ? [...left, ...right] : null;
    }
    if (ts.isTemplateExpression(at)) {
      const found: ts.Node[] = [];
      if (at.head.text !== "")
        found.push(ts.factory.createStringLiteral(at.head.text));
      for (const span of at.templateSpans) {
        const inner = flat(span.expression, depth + 1);
        if (inner === null) return null;
        found.push(...inner);
        if (span.literal.text !== "") {
          found.push(ts.factory.createStringLiteral(span.literal.text));
        }
      }
      return found;
    }
    if (ts.isConditionalExpression(at)) {
      const one = flat(at.whenTrue, depth + 1);
      const two = flat(at.whenFalse, depth + 1);
      if (!one || !two) return null;
      return one[0] && two[0] && one[0].getText() === two[0].getText()
        ? [one[0], at]
        : null;
    }
    if (ts.isIdentifier(at)) {
      const symbol = symbolOf(at);
      const declaration = symbol?.valueDeclaration;
      if (
        symbol &&
        declaration &&
        ts.isVariableDeclaration(declaration) &&
        declaration.initializer &&
        !assigned.has(symbol) &&
        !code.part(at)
      ) {
        return flat(declaration.initializer, depth + 1);
      }
    }
    return [at];
  }
  // One part of a link.
  function piece(node: ts.Node, seen: Set<ts.Node>): boolean {
    if (seen.has(node)) return true;
    seen.add(node);
    const at = ts.isExpression(node) ? unwrap(node) : node;
    if (ts.isStringLiteralLike(at) || ts.isRegularExpressionLiteral(at))
      return true;
    if (!ts.isExpression(at)) return false;
    if (code.part(at)) return true;
    if (
      ts.isCallExpression(at) &&
      ts.isPropertyAccessExpression(at.expression) &&
      globalOf(at.expression.expression) === "localStorage" &&
      at.expression.name.text === "getItem" &&
      ts.isStringLiteral(at.arguments[0]) &&
      kept.has(at.arguments[0].text)
    ) {
      return true;
    }
    if (
      ts.isBinaryExpression(at) &&
      (at.operatorToken.kind === ts.SyntaxKind.QuestionQuestionToken ||
        at.operatorToken.kind === ts.SyntaxKind.BarBarToken)
    ) {
      return piece(at.left, seen) && piece(at.right, seen);
    }
    if (
      (ts.isBinaryExpression(at) &&
        at.operatorToken.kind === ts.SyntaxKind.PlusToken) ||
      ts.isTemplateExpression(at)
    ) {
      const parts = flat(at);
      return parts !== null && parts.every((one) => piece(one, seen));
    }
    if (ts.isConditionalExpression(at)) {
      return piece(at.whenTrue, seen) && piece(at.whenFalse, seen);
    }
    if (ts.isCallExpression(at)) {
      const callee = at.expression;
      if (
        globalOf(callee) === "encodeURIComponent" ||
        globalOf(callee) === "String"
      ) {
        return at.arguments.every((one) => piece(one, seen));
      }
      if (
        ts.isPropertyAccessExpression(callee) &&
        /^(replace|replaceAll|slice|trim|split|join|toLowerCase|at)$/.test(
          callee.name.text,
        )
      ) {
        return (
          piece(callee.expression, seen) &&
          at.arguments.every((one) => piece(one, seen))
        );
      }
      if (
        ts.isPropertyAccessExpression(callee) &&
        callee.name.text === "map" &&
        globalOf(at.arguments[0]) === "encodeURIComponent"
      ) {
        return piece(callee.expression, seen);
      }
      const body = declared(callee);
      if (body) {
        // A function of the page: what it gives back, its parameters being
        // what this call hands it.
        const given = new Map<ts.Symbol, ts.Expression>();
        body.parameters.forEach((parameter, index) => {
          const symbol = ts.isIdentifier(parameter.name)
            ? symbolOf(parameter.name)
            : undefined;
          if (symbol && at.arguments[index])
            given.set(symbol, at.arguments[index]);
        });
        return returns(body).every((one) => within(one, given, seen));
      }
      return false;
    }
    if (ts.isIdentifier(at)) {
      const symbol = symbolOf(at);
      const declaration = symbol?.valueDeclaration;
      if (!symbol || !declaration || globalOf(at) !== null) return false;
      if (ts.isParameter(declaration)) {
        const owner = declaration.parent;
        if (!fn(owner) || handed.has(owner)) return false;
        const index = owner.parameters.indexOf(declaration);
        const from = calls.get(owner) ?? [];
        return (
          from.length > 0 &&
          from.every(
            (one) =>
              one.arguments[index] !== undefined &&
              piece(one.arguments[index], seen),
          )
        );
      }
      return sourcesOf(symbol).every((one) => piece(one, seen));
    }
    return false;
  }
  // A part of a link inside a function of the page, its parameters standing
  // for what a call hands it.
  function within(
    node: ts.Node,
    given: Map<ts.Symbol, ts.Expression>,
    seen: Set<ts.Node>,
  ): boolean {
    const at = ts.isExpression(node) ? unwrap(node) : node;
    if (ts.isIdentifier(at)) {
      const symbol = symbolOf(at);
      if (symbol && given.has(symbol)) {
        return piece(given.get(symbol) as ts.Expression, seen);
      }
    }
    if (
      ts.isCallExpression(at) &&
      ts.isPropertyAccessExpression(at.expression) &&
      /^(replace|replaceAll|slice|trim|split|join|toLowerCase|map)$/.test(
        at.expression.name.text,
      )
    ) {
      return (
        within(at.expression.expression, given, seen) &&
        at.arguments.every(
          (one) =>
            globalOf(one) === "encodeURIComponent" || within(one, given, seen),
        )
      );
    }
    return piece(at, seen);
  }

  // The values of the options a select is made with, each with what the
  // parameters around it stand for; null where the check cannot follow them.
  type Given = Map<ts.Symbol, Item>;
  type Item = { node: ts.Expression; given: Given; of?: boolean };
  function bound(node: ts.Expression, given: Given): Item | null {
    const at = unwrap(node);
    if (!ts.isIdentifier(at)) return null;
    const symbol = symbolOf(at);
    return symbol && given.has(symbol) ? (given.get(symbol) as Item) : null;
  }
  function options(
    node: ts.Expression,
    given: Given,
    depth: number,
  ): Item[] | null {
    if (depth > 6) return null;
    const at = unwrap(ts.isSpreadElement(node) ? node.expression : node);
    const item = bound(at, given);
    if (item) return item.of ? null : options(item.node, item.given, depth + 1);
    if (ts.isArrayLiteralExpression(at)) {
      const found: Item[] = [];
      for (const one of at.elements) {
        const inner = options(one, given, depth + 1);
        if (inner === null) return null;
        found.push(...inner);
      }
      return found;
    }
    if (!ts.isCallExpression(at)) return null;
    const callee = at.expression;
    if (
      ts.isPropertyAccessExpression(callee) &&
      callee.name.text === "map" &&
      fn(at.arguments[0])
    ) {
      const each = at.arguments[0];
      const inner: Given = new Map(given);
      const first = each.parameters[0];
      if (first && ts.isIdentifier(first.name)) {
        const symbol = symbolOf(first.name);
        if (symbol)
          inner.set(symbol, { node: callee.expression, given, of: true });
      }
      const found: Item[] = [];
      for (const one of returns(each)) {
        const got = options(one, inner, depth + 1);
        if (got === null) return null;
        found.push(...got);
      }
      return found;
    }
    const body = declared(callee);
    if (!body) return null;
    const tags = madeBy(at, 1);
    if (tags !== null) {
      const attributesOf = at.arguments[1];
      if (
        tags.size !== 1 ||
        !tags.has("option") ||
        !attributesOf ||
        !ts.isObjectLiteralExpression(attributesOf)
      ) {
        return null;
      }
      const value = attributesOf.properties.find(
        (one) => one.name?.getText() === "value",
      );
      if (!value) return null;
      return [
        {
          node: ts.isShorthandPropertyAssignment(value)
            ? value.name
            : (value as ts.PropertyAssignment).initializer,
          given,
        },
      ];
    }
    const inner: Given = new Map(given);
    body.parameters.forEach((parameter, index) => {
      const symbol = ts.isIdentifier(parameter.name)
        ? symbolOf(parameter.name)
        : undefined;
      const handedIn = at.arguments[index] ?? parameter.initializer;
      if (symbol && handedIn) inner.set(symbol, { node: handedIn, given });
    });
    const found: Item[] = [];
    for (const one of returns(body)) {
      const got = options(one, inner, depth + 1);
      if (got === null) return null;
      found.push(...got);
    }
    return found;
  }
  // A value of an option: words in quotes, or the id or the name of a stack
  // of the list of stacks in the answer of the sign-in to Arch.
  function named(node: ts.Expression, given: Given, depth: number): boolean {
    if (depth > 8) return false;
    const at = unwrap(node);
    if (ts.isStringLiteralLike(at)) return true;
    const item = bound(at, given);
    if (item && !item.of) return named(item.node, item.given, depth + 1);
    if (item && item.of) return names(item.node, item.given, depth + 1);
    if (ts.isPropertyAccessExpression(at) && /^(id|name)$/.test(at.name.text)) {
      const element = bound(at.expression, given);
      return (
        !!element &&
        !!element.of &&
        stacks(element.node, element.given, depth + 1)
      );
    }
    return false;
  }
  // The things of a list are values of options.
  function names(node: ts.Expression, given: Given, depth: number): boolean {
    const at = unwrap(node);
    const item = bound(at, given);
    if (item) return !item.of && names(item.node, item.given, depth + 1);
    if (!ts.isArrayLiteralExpression(at)) return false;
    return at.elements.every((one) => {
      if (!ts.isSpreadElement(one)) return named(one, given, depth + 1);
      const inner = unwrap(one.expression);
      if (
        !ts.isCallExpression(inner) ||
        !ts.isPropertyAccessExpression(inner.expression) ||
        inner.expression.name.text !== "map" ||
        !fn(inner.arguments[0])
      ) {
        return false;
      }
      const each = inner.arguments[0];
      const next: Given = new Map(given);
      const first = each.parameters[0];
      const symbol =
        first && ts.isIdentifier(first.name) ? symbolOf(first.name) : undefined;
      if (symbol) {
        next.set(symbol, {
          node: inner.expression.expression,
          given,
          of: true,
        });
      }
      return returns(each).every((ret) => named(ret, next, depth + 1));
    });
  }
  // The list of stacks in the answer of the sign-in to Arch, which the page
  // writes nothing into.
  function stacks(node: ts.Expression, given: Given, depth: number): boolean {
    if (depth > 8) return false;
    const at = unwrap(node);
    const item = bound(at, given);
    if (item) return !item.of && stacks(item.node, item.given, depth + 1);
    if (
      ts.isBinaryExpression(at) &&
      at.operatorToken.kind === ts.SyntaxKind.QuestionQuestionToken &&
      ts.isArrayLiteralExpression(at.right) &&
      at.right.elements.length === 0
    ) {
      return stacks(at.left, given, depth + 1);
    }
    if (ts.isPropertyAccessExpression(at) && at.name.text === "stacks") {
      const base = baseOf(at.expression);
      return (
        login.part(at.expression) &&
        !!base &&
        ![...groupOf(base)].some((one) => writtenInto.has(one))
      );
    }
    if (ts.isIdentifier(at)) {
      const symbol = symbolOf(at);
      const declaration = symbol?.valueDeclaration;
      return (
        !!symbol &&
        !!declaration &&
        ts.isVariableDeclaration(declaration) &&
        !!declaration.initializer &&
        !assigned.has(symbol) &&
        login.is(symbol) &&
        stacks(declaration.initializer, given, depth + 1)
      );
    }
    return false;
  }

  // localStorage: only by its three ways, and the Storage in the page is it.
  assert.equal(
    [...scripts.join("\n").matchAll(/Storage\b/g)].length,
    uses.length,
    "a store is reached other than by localStorage with a key in quotes",
  );
  assert.doesNotMatch(markup, /Storage\b/, "the markup names a store");
  assert.ok(
    kept.size <= 2,
    "localStorage keeps more than the folder and the stack",
  );
  for (const key of kept) {
    assert.doesNotMatch(
      key,
      secret,
      `the key ${key} names the token or the password`,
    );
  }

  // The value set: what the person typed or picked in the field of the
  // folder or of the stack, and nothing else.
  for (const call of writes) {
    if (call.arguments.length !== 2)
      deny(`a setItem has not a key and a value, ${where(call)}`);
    let handler: ts.Node = call.parent;
    while (!fn(handler)) {
      if (ts.isSourceFile(handler))
        deny(`a setItem runs outside a handler, ${where(call)}`);
      handler = handler.parent;
    }
    const field = handler.parameters[0];
    const property = handler.parent;
    const attributes = property?.parent;
    const made = attributes?.parent;
    if (
      !made ||
      !field ||
      !ts.isIdentifier(field.name) ||
      !ts.isPropertyAssignment(property) ||
      property.initializer !== handler ||
      !/^on(change|input)$/.test(
        property.name.getText().replace(/["']/g, ""),
      ) ||
      !ts.isObjectLiteralExpression(attributes) ||
      !ts.isCallExpression(made)
    ) {
      deny(`the value is set outside the change of a field, ${where(call)}`);
    }
    const event = symbolOf(field.name as ts.Identifier);
    const local = (name: ts.Identifier): ts.Expression | null => {
      const symbol = symbolOf(name);
      const at = symbol?.valueDeclaration;
      return symbol &&
        !assigned.has(symbol) &&
        at &&
        ts.isVariableDeclaration(at) &&
        ts.isVariableDeclarationList(at.parent) &&
        at.parent.flags & ts.NodeFlags.Const &&
        at.initializer &&
        at.getStart() > handler.getStart() &&
        at.getEnd() < handler.getEnd()
        ? at.initializer
        : null;
    };
    const typed = (node: ts.Expression): boolean => {
      const at = ts.isParenthesizedExpression(node) ? node.expression : node;
      if (ts.isIdentifier(at)) {
        const from = local(at);
        return from !== null && typed(from);
      }
      if (
        ts.isCallExpression(at) &&
        at.arguments.length === 0 &&
        ts.isPropertyAccessExpression(at.expression) &&
        at.expression.name.text === "trim"
      ) {
        return typed(at.expression.expression);
      }
      return (
        ts.isPropertyAccessExpression(at) &&
        at.name.text === "value" &&
        ts.isPropertyAccessExpression(at.expression) &&
        at.expression.name.text === "target" &&
        ts.isIdentifier(at.expression.expression) &&
        symbolOf(at.expression.expression) === event
      );
    };
    if (!typed(call.arguments[1])) {
      deny(
        `localStorage keeps what is not the folder or the stack typed or picked: ${where(call)}`,
      );
    }
    // The field: an input, a select or a textarea made from these
    // attributes, its handlers on it, and a label naming the folder or the
    // stack.
    const label = words(attributes, handler);
    if (!/folder|stack/i.test(label) || secret.test(label)) {
      deny(
        `the field does not name the folder or the stack alone, ${where(attributes)}`,
      );
    }
    for (const one of (attributes as ts.ObjectLiteralExpression).properties) {
      if (one === property) continue;
      const value = ts.isPropertyAssignment(one)
        ? unwrap(one.initializer)
        : null;
      const keptValue =
        value !== null &&
        ts.isBinaryExpression(value) &&
        value.operatorToken.kind === ts.SyntaxKind.QuestionQuestionToken &&
        ts.isStringLiteral(value.right) &&
        ts.isCallExpression(value.left) &&
        value.left.getText().startsWith("localStorage.getItem(");
      if (
        value === null ||
        !(
          ts.isStringLiteralLike(value) ||
          keptValue ||
          value.kind === ts.SyntaxKind.TrueKeyword ||
          value.kind === ts.SyntaxKind.FalseKeyword
        )
      ) {
        deny(`an attribute of the field is not words in quotes, ${where(one)}`);
      }
    }
    const tag = (
      call: ts.CallExpression,
      at: number,
      depth: number,
    ): Set<string> | null => {
      const maker = declared(call.expression);
      if (!maker || depth > 4) return null;
      const attributesIn = maker.parameters[at];
      if (!attributesIn || !ts.isIdentifier(attributesIn.name)) return null;
      const inner = symbolOf(attributesIn.name);
      let found: Set<string> | null = null;
      const walk = (node: ts.Node): void => {
        if (found !== null) return;
        if (ts.isCallExpression(node)) {
          const created =
            ts.isPropertyAccessExpression(node.expression) &&
            globalOf(node.expression.expression) === "document" &&
            node.expression.name.text === "createElement";
          if (created) {
            // The handlers go on the element it makes, and on nothing else.
            const node0 = node;
            const check = (one: ts.Node): void => {
              if (
                ts.isCallExpression(one) &&
                ts.isPropertyAccessExpression(one.expression) &&
                one.expression.name.text === "addEventListener"
              ) {
                const on = one.expression.expression;
                const at = ts.isIdentifier(on) ? symbolOf(on) : undefined;
                const made0 = at?.valueDeclaration;
                if (
                  !at ||
                  assigned.has(at) ||
                  !made0 ||
                  !ts.isVariableDeclaration(made0) ||
                  made0.initializer !== node0
                ) {
                  deny(
                    `a handler of the field may go on another element, ${where(one)}`,
                  );
                }
              }
              ts.forEachChild(one, check);
            };
            if (maker.body) check(maker.body);
            const tagIn = node.arguments[0];
            const atTag = ts.isIdentifier(tagIn)
              ? maker.parameters.findIndex(
                  (one) =>
                    ts.isIdentifier(one.name) &&
                    symbolOf(one.name) === symbolOf(tagIn),
                )
              : -1;
            found =
              atTag >= 0 && call.arguments[atTag]
                ? literals(call.arguments[atTag])
                : null;
            return;
          }
          const passed = node.arguments.findIndex(
            (one) => ts.isIdentifier(one) && symbolOf(one) === inner,
          );
          if (passed >= 0 && declared(node.expression)) {
            found = tag(node, passed, depth + 1);
            return;
          }
        }
        ts.forEachChild(node, walk);
      };
      if (maker.body) walk(maker.body);
      return found;
    };
    const tags = tag(
      made as ts.CallExpression,
      (made as ts.CallExpression).arguments.indexOf(
        attributes as ts.ObjectLiteralExpression,
      ),
      0,
    );
    if (
      tags === null ||
      tags.size === 0 ||
      [...tags].some((one) => !/^(input|select|textarea)$/i.test(one))
    ) {
      deny(
        `the field is not an input, a select or a textarea the page makes, ${where(made)}`,
      );
    }
    // Nothing writes into the field after it is made: it is handed straight
    // to the page, and no name holds it.
    const holder = (made as ts.Node).parent;
    if (
      !ts.isCallExpression(holder) ||
      !holder.arguments.includes(made as ts.Expression) ||
      !ts.isPropertyAccessExpression(holder.expression) ||
      !/^(replaceChildren|append|prepend|appendChild)$/.test(
        holder.expression.name.text,
      )
    ) {
      deny(`the field may be written to after it is made, ${where(made)}`);
    }
    // A kept select: each of its options is a stack name from the answer of
    // the sign-in to Arch, or words in quotes.
    if ((tags as Set<string>).has("select")) {
      const children = (made as ts.CallExpression).arguments.slice(
        (made as ts.CallExpression).arguments.indexOf(
          attributes as ts.ObjectLiteralExpression,
        ) + 1,
      );
      for (const child of children) {
        const values = options(child, new Map(), 0);
        if (
          values === null ||
          !values.every((one) => named(one.node, one.given, 0))
        ) {
          deny(
            `an option of the kept select is not a stack name from the answer of the sign-in to Arch, ${where(child)}`,
          );
        }
      }
    }
  }
}

test("section 6: the page signs in, keeps the token in memory, and calls the routes of its buttons, its sayings, its Settings and its sheet", () => {
  const page = read("app/page/index.html");
  for (const text of [
    "Sign in",
    "Start",
    "Stop",
    "Stop now",
    "This kills every worker and loses the turn. Stop now?",
    "Settings",
    "Save as",
    "Use",
    "Bearer",
  ]) {
    assert.ok(page.includes(text), `the page has no ${text}`);
  }
  for (const route of [
    "login",
    "status",
    "build/start",
    "build/stop",
    "wait",
    "settings",
    "settings/signin",
    "settings/cancel",
    "settings/flow",
    "settings/use",
    "settings/thing",
    "settings/git",
    "settings/manifold",
    "settings/tests-first",
    "sheet",
    "sheet/edit",
  ]) {
    assert.match(
      page,
      new RegExp(`["'\`/]${route}(?![\\w/-])`),
      `the page calls no ${route}`,
    );
  }
  for (const seam of [
    "sign-in",
    "stack",
    "git",
    "handlers",
    "build",
    "watch",
  ]) {
    assert.ok(page.includes(seam), `the page shows no seam ${seam}`);
  }
  assert.match(
    page,
    /visibilitychange|focus/,
    "the page does not read status when it comes to the front",
  );
  keptInNoStore(page);
  assert.doesNotMatch(page, /[?&]token=/, "the token is sent in an address");
  assert.doesNotMatch(page, /command center/i);
});

test("section 6: the type Flow has models, keyed by role", () => {
  const shapes = mkdtempSync(join(scratch, "shapes-"));
  const records = relative(shapes, join(root, "app/records.js"));
  const file = join(shapes, "models.ts");
  writeFileSync(
    file,
    [
      `import type { Flow } from ${JSON.stringify(records.startsWith(".") ? records : `./${records}`)};`,
      `type Same<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;`,
      `export const models: Same<Flow["models"], Record<string, string>> = true;`,
      "",
    ].join("\n"),
  );
  const program = ts.createProgram([file], {
    strict: true,
    noEmit: true,
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.NodeNext,
    moduleResolution: ts.ModuleResolutionKind.NodeNext,
    types: [],
    skipLibCheck: true,
  });
  assert.deepEqual(
    ts
      .getPreEmitDiagnostics(program)
      .map((diagnostic) =>
        ts.flattenDiagnosticMessageText(diagnostic.messageText, " "),
      ),
    [],
  );
});

type Body = Record<string, unknown>;
type Answer = { status: number; body: Body };

const user = "uma";
const password = randomBytes(12).toString("hex");
const passFile = join(scratch, "uma.pass");
writeFileSync(passFile, `${password}\n`, { mode: 0o600 });

type App = { child: ChildProcess; url: string };
let app: App;
let token = "";

function freePort(): Promise<number> {
  return new Promise((done) => {
    const probe = createServer().listen(0, "127.0.0.1", () => {
      const { port } = probe.address() as { port: number };
      probe.close(() => done(port));
    });
  });
}

function stop(child: ChildProcess): Promise<void> {
  return new Promise((done) => {
    if (child.exitCode !== null || child.signalCode !== null) {
      done();
      return;
    }
    child.on("exit", () => done());
    process.kill(-(child.pid as number), "SIGTERM");
  });
}

async function startApp(): Promise<App> {
  const port = await freePort();
  const child = spawn("npm", ["start"], {
    cwd: root,
    env: {
      ...process.env,
      KEEL_HOST: "127.0.0.1",
      KEEL_PORT: String(port),
      KEEL_DATA: data,
    },
    detached: true,
  });
  let log = "";
  let ended = false;
  child.stdout.on("data", (chunk: Buffer) => (log += chunk.toString()));
  child.stderr.on("data", (chunk: Buffer) => (log += chunk.toString()));
  child.on("exit", () => (ended = true));
  const url = `http://127.0.0.1:${port}/keel`;
  for (let i = 0; i < 300; i += 1) {
    if (ended) throw new Error(`npm start ended:\n${log}`);
    try {
      if ((await fetch(`${url}/api/version`)).status === 200)
        return { child, url };
    } catch {
      // not listening yet
    }
    await sleep(100);
  }
  process.kill(-(child.pid as number), "SIGTERM");
  throw new Error(`npm start did not answer:\n${log}`);
}

async function call(
  method: "GET" | "POST",
  path: string,
  body?: unknown,
): Promise<Answer> {
  const headers: Record<string, string> = { authorization: `Bearer ${token}` };
  if (body !== undefined) headers["content-type"] = "application/json";
  const answer = await fetch(`${app.url}/api${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await answer.text();
  try {
    return { status: answer.status, body: JSON.parse(text) as Body };
  } catch {
    return { status: answer.status, body: { text } };
  }
}

function ok(answer: Answer): Body {
  assert.equal(answer.status, 200, JSON.stringify(answer.body));
  return answer.body;
}

// The stream of the machine of the account, and its replies (E4.1, E4.2).
class Machine {
  private readonly abort = new AbortController();
  private readonly queue: { name: string; data: Body }[] = [];
  private readonly waiters: { name: string; done: (data: Body) => void }[] = [];

  async open(): Promise<void> {
    const answer = await fetch(`${app.url}/api/local/stream`, {
      headers: { authorization: `Bearer ${token}` },
      signal: this.abort.signal,
    });
    assert.equal(answer.status, 200);
    void this.pump((answer.body as ReadableStream<Uint8Array>).getReader());
  }

  private async pump(
    reader: ReadableStreamDefaultReader<Uint8Array>,
  ): Promise<void> {
    const decoder = new TextDecoder();
    let held = "";
    try {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) return;
        held += decoder.decode(value, { stream: true });
        let end: number;
        while ((end = held.search(/\r?\n\r?\n/)) !== -1) {
          const block = held.slice(0, end);
          held = held.slice(end).replace(/^\r?\n\r?\n/, "");
          let name = "message";
          let line = "";
          for (const part of block.split(/\r?\n/)) {
            if (part.startsWith("event:")) name = part.slice(6).trim();
            else if (part.startsWith("data:")) line = part.slice(5).trim();
          }
          if (line === "") continue;
          const data = JSON.parse(line) as Body;
          if (name === "list") {
            void this.reply({ ask: data.ask, ok: true, workers: [] });
            continue;
          }
          const waiter = this.waiters.findIndex((one) => one.name === name);
          if (waiter === -1) this.queue.push({ name, data });
          else this.waiters.splice(waiter, 1)[0].done(data);
        }
      }
    } catch {
      // the test closed it
    }
  }

  next(name: string): Promise<Body> {
    const queued = this.queue.findIndex((event) => event.name === name);
    if (queued !== -1)
      return Promise.resolve(this.queue.splice(queued, 1)[0].data);
    return new Promise((done) => this.waiters.push({ name, done }));
  }

  async reply(body: Body): Promise<void> {
    assert.equal((await call("POST", "/local/reply", body)).status, 200);
  }

  close(): void {
    this.abort.abort();
  }
}

const git = (cwd: string, ...args: string[]): string =>
  execFileSync("git", args, { cwd, encoding: "utf8" }).trim();

before(async () => {
  const made = spawnSync(
    "npm",
    ["run", "account", "--", user, "--pass-file", passFile],
    {
      cwd: root,
      env: { ...process.env, KEEL_DATA: data },
      encoding: "utf8",
    },
  );
  assert.equal(made.status, 0, `${made.stdout}${made.stderr}`);
  app = await startApp();
  const answer = await fetch(`${app.url}/api/login`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ name: user, password }),
  });
  assert.equal(answer.status, 200);
  token = ((await answer.json()) as { token: string }).token;
});

after(async () => {
  if (app) await stop(app.child);
  rmSync(scratch, { recursive: true, force: true });
});

test("section 6: the first flow gives each role its model, and start carries the model of the flow in force", async () => {
  const flow = (ok(await call("GET", "/settings")).flows as Body[]).find(
    ({ name }) => name === "typical",
  ) as Body & { models: Record<string, string> };
  assert.deepEqual(flow.models, {
    builder: "claude-opus-5-5",
    judge: "claude-fable-5-2",
    observer: "claude-opus-5-5",
    orch: "claude-sonnet-5-5",
    audit: "claude-sonnet-5-5",
    arch: "claude-opus-5-5",
  });

  const machine = new Machine();
  await machine.open();
  try {
    const start = async (role: string): Promise<Body> => {
      const asked = call("POST", "/worker/start", {
        role,
        handler: role,
        hydration: "section 6",
      });
      const event = await machine.next("start");
      await machine.reply({
        ask: event.ask,
        ok: false,
        error: "No headless here.",
      });
      assert.equal((await asked).status, 502);
      return event;
    };
    assert.equal((await start("builder")).model, "claude-opus-5-5");
    assert.equal((await start("orch")).model, "claude-sonnet-5-5");

    // A change of the model works at the next spin up of that role.
    ok(
      await call("POST", "/settings/flow", {
        ...flow,
        models: { ...flow.models, builder: "claude-sonnet-5-5" },
      }),
    );
    assert.equal((await start("builder")).model, "claude-sonnet-5-5");
    ok(await call("POST", "/settings/flow", flow));
  } finally {
    machine.close();
  }
});

test("section 6: the switch tests-first is on from the start, saved by its route, and carried by push", async () => {
  assert.equal(ok(await call("GET", "/settings")).testsFirst, true);
  ok(await call("POST", "/settings/tests-first", { on: false }));
  assert.equal(ok(await call("GET", "/settings")).testsFirst, false);
  ok(await call("POST", "/settings/git", { remote: "origin", branch: "main" }));

  const machine = new Machine();
  await machine.open();
  try {
    const commit = "c".repeat(64);
    const asked = call("POST", "/git/push", { commit });
    const event = await machine.next("push");
    assert.equal(event.commit, commit);
    assert.equal(event.testsFirst, false);
    await machine.reply({
      ask: event.ask,
      ok: true,
      accepted: false,
      output: "not pushed",
    });
    ok(await asked);
  } finally {
    machine.close();
  }
  ok(await call("POST", "/settings/tests-first", { on: true }));
  assert.equal(ok(await call("GET", "/settings")).testsFirst, true);
});

test("section 6: with tests-first off, the part pushes the commit to refs/keel/tests-first-off/<the full commit> as well as the branch", async () => {
  git(remote, "init", "--bare", "-q");
  git(repo, "init", "-q", "-b", "main");
  git(repo, "config", "user.name", "the user of section 6");
  git(repo, "config", "user.email", "section-6@keel.invalid");
  writeFileSync(join(repo, "README.md"), "The build of section 6.\n");
  git(repo, "add", "README.md");
  git(repo, "commit", "-q", "-m", "The first commit of the build");
  const commit = git(repo, "rev-parse", "HEAD");

  for (const role of roles) {
    writeFileSync(join(handlers, `${role}.md`), `# ${role}\n`);
  }
  const creds = join(scratch, "creds.json");
  writeFileSync(
    creds,
    JSON.stringify({
      arch: `http://127.0.0.1:${await freePort()}`,
      stack: "Keel",
      repo,
      agents: {},
    }),
    { mode: 0o600 },
  );
  ok(await call("POST", "/settings/git", { remote, branch: "main" }));
  ok(await call("POST", "/settings/tests-first", { on: false }));

  const part = spawn("npm", ["run", "local"], {
    cwd: root,
    env: {
      ...process.env,
      HOME: home,
      KEEL_URL: app.url,
      KEEL_USER: user,
      KEEL_PASS_FILE: passFile,
      KEEL_CREDS: creds,
      KEEL_HANDLERS: handlers,
      KEEL_HEADLESS: `keel-section-test-starts-no-headless -p "Read the file {prompt}." --settings {settings} --model {model}`,
      KEEL_SYSTEMD: "no",
    },
    detached: true,
  });
  let printed = "";
  part.stdout.on("data", (chunk: Buffer) => (printed += chunk.toString()));
  part.stderr.on("data", (chunk: Buffer) => (printed += chunk.toString()));
  try {
    const said = `Keel is connected as ${user}. Open ${app.url}/`;
    for (let i = 0; i < 300 && !printed.includes(said); i += 1)
      await sleep(100);
    assert.ok(printed.includes(said), printed);
    let connected = false;
    for (let i = 0; i < 100 && !connected; i += 1) {
      connected = ok(await call("GET", "/status")).connected === true;
      if (!connected) await sleep(100);
    }
    assert.ok(connected, "the part is not connected");

    const pushed = ok(await call("POST", "/git/push", { commit }));
    assert.equal(pushed.accepted, true, JSON.stringify(pushed));
    assert.equal(git(remote, "rev-parse", "refs/heads/main"), commit);
    assert.equal(
      git(remote, "rev-parse", `refs/keel/tests-first-off/${commit}`),
      commit,
    );
  } finally {
    await stop(part);
  }
});
