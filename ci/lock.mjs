// The lock on the tests (E1.10), run by the workflow after `npm ci` and before
// `npm run ci`. GitHub lets no hook of ours refuse a push, so the lock is held
// after it: a file under tests/, ci/ or .github/ whose content on main, at
// HEAD, differs from what it was when it came into git, or, for a file that
// was there at the commit that brought ci/lock.mjs in, from what it was at
// that commit, fails, with `lock failed: <path>`, and this exits 1. A file
// taken out of git differs. New files are let in: the tests are additive.
//
// The owner allows a change by a line `<path> <the full ID of the commit that
// changes it>` in TEST_CHANGES_ALLOWED, the variable of the repository that
// the workflow hands here: from that commit on, the path is held at what it
// was at that commit. Where nothing fails it prints `lock held`.
import { execFileSync } from "node:child_process";

const git = (...args) =>
  execFileSync("git", args, {
    encoding: "utf8",
    maxBuffer: 1 << 30,
    stdio: ["ignore", "pipe", "ignore"],
  });

const lines = (text) => text.split("\n").filter((line) => line !== "");
const held = ["tests", "ci", ".github"];

// The commit that brought ci/lock.mjs in: the oldest along main that adds it.
const lock = lines(
  git("log", "--diff-filter=A", "--format=%H", "HEAD", "--", "ci/lock.mjs"),
).pop();
if (lock === undefined) {
  console.log("lock failed: ci/lock.mjs is not in git");
  process.exit(1);
}

// The content of each held file at a commit: path -> the ID of its blob.
const trees = new Map();
function tree(commit) {
  if (!trees.has(commit)) {
    const blobs = new Map();
    for (const line of lines(
      git("ls-tree", "-r", "--full-tree", commit, "--", ...held),
    )) {
      const [meta, path] = line.split("\t");
      blobs.set(path, meta.split(" ")[2]);
    }
    trees.set(commit, blobs);
  }
  return trees.get(commit);
}

const allowed = new Set();
for (const line of lines(process.env.TEST_CHANGES_ALLOWED ?? "")) {
  const found = /^\s*(\S+)\s+([0-9a-fA-F]{40}|[0-9a-fA-F]{64})\s*$/.exec(line);
  if (found) allowed.add(`${found[1]} ${found[2].toLowerCase()}`);
  else console.log(`TEST_CHANGES_ALLOWED: not read: ${line}`);
}

// Each held path from the lock on: where it is held from, and the commits that
// change it after, oldest first.
const paths = new Map();
for (const path of tree(lock).keys()) {
  paths.set(path, { from: lock, changes: [] });
}
let commit = null;
for (const line of lines(
  git(
    "log",
    "--reverse",
    "--no-renames",
    "--diff-merges=first-parent",
    "--name-status",
    "--format=commit %H",
    `${lock}..HEAD`,
    "--",
    ...held,
  ),
)) {
  if (line.startsWith("commit ")) {
    commit = line.slice("commit ".length);
    continue;
  }
  const [status, path] = line.split("\t");
  const known = paths.get(path);
  if (known === undefined) {
    if (status === "A") paths.set(path, { from: commit, changes: [] });
  } else {
    known.changes.push(commit);
  }
}

const head = tree("HEAD");
const failed = [];
for (const [path, { from, changes }] of paths) {
  let as = from;
  for (const change of changes) {
    if (allowed.has(`${path} ${change}`)) as = change;
  }
  if (tree(as).get(path) !== head.get(path)) failed.push(path);
}

for (const path of failed) console.log(`lock failed: ${path}`);
if (failed.length > 0) process.exit(1);
console.log("lock held");
