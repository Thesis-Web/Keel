// Turn test of E1.3: the code of Keel is TypeScript, strict on in the
// tsconfig.json at the top of the repo with no strict check turned off, built
// and run on Node 20 with npm.
import { strict as assert } from "node:assert";
import { execFileSync, spawnSync } from "node:child_process";
import {
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { test } from "node:test";

const root = resolve(__dirname, "../../..");
const tsc = join(root, "node_modules", ".bin", "tsc");
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
const strictChecks = [
  "strict",
  "noImplicitAny",
  "noImplicitThis",
  "strictNullChecks",
  "strictFunctionTypes",
  "strictBindCallApply",
  "strictPropertyInitialization",
  "strictBuiltinIteratorReturn",
  "useUnknownInCatchVariables",
  "alwaysStrict",
];

test("E1.3: the code of Keel is TypeScript", () => {
  const files = execFileSync(
    "git",
    ["ls-files", "--cached", "--others", "--exclude-standard"],
    { cwd: root, encoding: "utf8" },
  )
    .split("\n")
    .filter((file) => /^(app|local|mcp|tests)\//.test(file));
  assert.deepEqual(
    files.filter((file) => /\.(js|mjs|cjs|jsx|tsx)$/.test(file)),
    [],
  );
  assert.ok("typescript" in pkg.devDependencies);
});

test("E1.3: strict is on in tsconfig.json and no strict check is off", () => {
  assert.ok(existsSync(join(root, "tsconfig.json")));
  const shown = JSON.parse(
    execFileSync(tsc, ["--showConfig", "-p", root], { encoding: "utf8" }),
  );
  assert.equal(shown.compilerOptions.strict, true);
  for (const check of strictChecks) {
    assert.notEqual(shown.compilerOptions[check], false, check);
  }
});

test("E1.3: the strict checks refuse code that breaks them", () => {
  const dir = mkdtempSync(join(tmpdir(), "keel-E1.3-"));
  try {
    writeFileSync(
      join(dir, "tsconfig.json"),
      JSON.stringify({
        extends: join(root, "tsconfig.json"),
        compilerOptions: { noEmit: true, types: [] },
        files: ["probe.ts"],
      }),
    );
    writeFileSync(
      join(dir, "probe.ts"),
      "export const n: number = null;\nexport function f(x) {\n  return x;\n}\n",
    );
    const run = spawnSync(tsc, ["-p", dir], { encoding: "utf8" });
    assert.notEqual(run.status, 0);
    assert.match(run.stdout, /probe\.ts.*TS2322/);
    assert.match(run.stdout, /probe\.ts.*TS7006/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("E1.3: built and run on Node 20 with npm", () => {
  assert.equal(pkg.engines.node, "20.x");
  assert.equal(process.versions.node.split(".")[0], "20");
  assert.match(pkg.packageManager, /^npm@/);
  assert.ok(existsSync(join(root, "package-lock.json")));
});
