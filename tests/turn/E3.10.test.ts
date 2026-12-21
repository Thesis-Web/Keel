// Turn test of E3.10: the type Creds in app/records.ts, as the line gives it;
// the web app never takes the creds file and never holds it: no file of app/
// names the setting of its path, and none but app/records.ts names the type;
// and in a test of the repo, arch is an address on 127.0.0.1, so that no test
// sends a sign-in to a live server (that nothing listens there is the test's
// own care). How the part of Keel on the machine of the user is handed the
// file, and the first orch with it, is shown by section 5, live.
import { strict as assert } from "node:assert";
import {
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, relative, resolve } from "node:path";
import { test } from "node:test";
import * as ts from "typescript";

const root = resolve(__dirname, "../../..");

// The files under a folder of the repo.
function filesOf(folder: string): string[] {
  const found: string[] = [];
  const walk = (at: string): void => {
    for (const entry of readdirSync(join(root, at), { withFileTypes: true })) {
      const file = `${at}/${entry.name}`;
      if (entry.isDirectory()) walk(file);
      else found.push(file);
    }
  };
  walk(folder);
  return found;
}

// Compiles, apart from the repo, a file that holds a shape of app/records.ts
// to the type its line gives, and answers the errors. With has, it asks only
// for the fields the line gives, which a later line may add to.
function same(
  names: string[],
  name: string,
  type: string,
  has = false,
): string[] {
  const folder = mkdtempSync(join(tmpdir(), "keel-shape-"));
  try {
    const records = relative(folder, join(root, "app/records.js"));
    const spec = JSON.stringify(
      records.startsWith(".") ? records : `./${records}`,
    );
    const of = has ? `Pick<${name}, keyof Flat<${type}>>` : name;
    const file = join(folder, "shape.ts");
    writeFileSync(
      file,
      [
        `import type { ${names.join(", ")} } from ${spec};`,
        `type Flat<T> = { [K in keyof T]: T[K] };`,
        `type Same<A, B> = (<T>() => T extends Flat<A> ? 1 : 2) extends <T>() => T extends Flat<B> ? 1 : 2 ? true : false;`,
        `export const same: Same<${of}, ${type}> = true;`,
        ``,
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
    return ts
      .getPreEmitDiagnostics(program)
      .map((one) => ts.flattenDiagnosticMessageText(one.messageText, " "));
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
}

test("E3.10: the type Creds is the one the line gives", () => {
  assert.deepEqual(
    same(
      ["Creds"],
      "Creds",
      `{ arch: string; stack: string; repo: string; log?: string; agents: { [role: string]: { user: string; password: string; archUser?: string; archPassword?: string } } }`,
    ),
    [],
  );
});

test("E3.10: the web app never takes the creds file and never holds it", () => {
  for (const file of filesOf("app")) {
    const text = readFileSync(join(root, file), "utf8");
    assert.doesNotMatch(text, /KEEL_CREDS/, file);
    if (file !== "app/records.ts") {
      assert.doesNotMatch(text, /\bCreds\b/, file);
    }
  }
});

test("E3.10: in a test of the repo, arch is an address on 127.0.0.1", () => {
  for (const file of filesOf("tests").filter((one) => one.endsWith(".ts"))) {
    const text = readFileSync(join(root, file), "utf8");
    for (const [, address] of text.matchAll(
      /\barch["']?\s*:\s*[`"'](https?:\/\/[^`"']*)/g,
    )) {
      assert.ok(address.startsWith("http://127.0.0.1"), `${file}: ${address}`);
    }
  }
});
