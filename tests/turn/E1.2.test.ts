// Turn test of E1.2: Keel is its own package: one package.json at the top of
// the repo, named keel and marked private, and no code and no installed
// package taken from the repo of the ExNulla site.
import { strict as assert } from "node:assert";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { basename, dirname, join, relative, resolve } from "node:path";
import { test } from "node:test";
import * as ts from "typescript";

const root = resolve(__dirname, "../../..");
const files = execFileSync(
  "git",
  ["ls-files", "--cached", "--others", "--exclude-standard"],
  { cwd: root, encoding: "utf8" },
)
  .split("\n")
  .filter(Boolean);
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
const deps: Record<string, string> = {
  ...pkg.dependencies,
  ...pkg.devDependencies,
  ...pkg.optionalDependencies,
  ...pkg.peerDependencies,
};

test("E1.2: one package.json, at the top of the repo", () => {
  assert.deepEqual(
    files.filter((file) => basename(file) === "package.json"),
    ["package.json"],
  );
});

test("E1.2: the package is named keel and marked private", () => {
  assert.equal(pkg.name, "keel");
  assert.equal(pkg.private, true);
});

test("E1.2: every installed package is from the npm registry", () => {
  for (const [name, spec] of Object.entries(deps)) {
    assert.match(spec, /^[\^~]?\d+\.\d+\.\d+$/, `${name} ${spec}`);
  }
  const lock = JSON.parse(
    readFileSync(join(root, "package-lock.json"), "utf8"),
  );
  for (const [path, entry] of Object.entries(lock.packages)) {
    if (path === "") continue;
    const { link, resolved } = entry as { link?: boolean; resolved?: string };
    assert.equal(link, undefined, path);
    assert.match(resolved ?? "", /^https:\/\/registry\.npmjs\.org\//, path);
  }
});

test("E1.2: no code is taken from outside the repo", () => {
  const code = files.filter(
    (file) =>
      /\.(ts|mts|cts|js|mjs|cjs)$/.test(file) &&
      !file.startsWith("arch-reader/"),
  );
  for (const file of code) {
    const text = readFileSync(join(root, file), "utf8");
    for (const { fileName: spec } of ts.preProcessFile(text, true, true)
      .importedFiles) {
      if (spec.startsWith(".")) {
        const to = relative(root, resolve(root, dirname(file), spec));
        assert.ok(!to.startsWith(".."), `${file} takes ${spec}`);
      } else if (!spec.startsWith("node:")) {
        const name = spec.startsWith("@")
          ? spec.split("/").slice(0, 2).join("/")
          : spec.split("/")[0];
        assert.ok(name in deps, `${file} takes ${spec}`);
      }
    }
  }
});
