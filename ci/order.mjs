// The tests that `npm run ci` runs at a push, in the order of the owner (E1.10).
// `node ci/order.mjs turn` prints the IDs of spec lines for test:turn, and
// `node ci/order.mjs section` the numbers of sections for test:section; what
// it says besides goes to stderr, into the report.
//
// The push is GitHub's own: the event file that GITHUB_EVENT_PATH names, with
// the commit before the push and the pushed commit, read where HEAD is the
// pushed commit. Outside a push it names no test.
//
// turn     first the turn tests of the spec lines that the messages of the
//          pushed commits name, each in a line `Spec: <ID>`, less those of a
//          section whose section test has gone green; then the turn tests of a
//          section whose section test turned red.
// section  for a section whose turn tests have all gone green and whose
//          section test has not, the section test of that section, and with
//          it the section tests that went green before. A turn test named
//          for this run counts as gone green: `ci` runs the section tests only
//          where every turn test it ran is green, so a section test runs in
//          the same run its section is complete. A section's turn
//          tests are one per spec line of that section (the owner, 12-21,
//          G6): the entries of the list rows in arch/stack.json on the
//          remote's branch arch-stack whose id is E<section>.<number>. The
//          sections whose section test is named are those with a
//          section-test line, 2 to 8 (orch 2, 12-21). And for a section
//          whose section test has gone green, where the pushed commits
//          name a line of it, the section test of that section, and not
//          its turn tests, unless it turns red (B10.21, ruled 12-22).
//
// A result is read from the notes under refs/notes/ci, along main, oldest
// first: in each note, the lines `turn <ID>: green|red` and
// `section <N>: green|red` between its last line `tests:` and its last line
// `ci passed` or `ci failed`, which `ci` prints after the tests it ran.
//
// A pushed commit that changes a file outside tests/ and log/ is a commit of
// work. It is refused, and this exits 1, where it names no spec line, where a
// line it names has no turn test, and where the turn test of a line it names
// came into git in that commit or after it. Where the remote also holds the
// newest commit of the push under refs/keel/tests-first-off/<the full commit>,
// fetched by the workflow, those refusals are left out and it prints
// `tests first: off`.
import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";

const kind = process.argv[2];
if (kind !== "turn" && kind !== "section") {
  console.error("node ci/order.mjs turn | node ci/order.mjs section");
  process.exit(1);
}

const git = (...args) =>
  execFileSync("git", args, {
    encoding: "utf8",
    maxBuffer: 1 << 30,
    stdio: ["ignore", "pipe", "ignore"],
  });

const lines = (text) => text.split("\n").filter((line) => line !== "");

const holds = (...args) => {
  try {
    git(...args);
    return true;
  } catch {
    return false;
  }
};

// The pushed commit and the commits of the push, oldest first.
function pushed() {
  const file = process.env.GITHUB_EVENT_PATH;
  if (process.env.GITHUB_EVENT_NAME !== "push" || !file) return null;
  const { before, after } = JSON.parse(readFileSync(file, "utf8"));
  if (after !== git("rev-parse", "HEAD").trim()) return null;
  const range = /^0+$/.test(before) ? after : `${before}..${after}`;
  try {
    return { after, commits: lines(git("rev-list", "--reverse", range)) };
  } catch {
    console.error(`the commits of the push are not here: ${range}`);
    process.exit(1);
  }
}

// The newest result of each test, over the notes along main, oldest first.
function results() {
  const newest = new Map();
  let noted;
  try {
    noted = new Map(
      lines(git("notes", "--ref=ci", "list")).map((line) => {
        const [note, commit] = line.split(" ");
        return [commit, note];
      }),
    );
  } catch {
    return newest;
  }
  for (const commit of lines(git("rev-list", "--reverse", "HEAD"))) {
    const note = noted.get(commit);
    if (note === undefined) continue;
    const report = git("cat-file", "-p", note).split("\n");
    const end = report.findLastIndex((line) =>
      /^ci (passed|failed)$/.test(line),
    );
    const start = report.lastIndexOf("tests:", end);
    if (end < 0 || start < 0) continue;
    for (const line of report.slice(start + 1, end)) {
      const found = /^(turn \S+|section \d+): (green|red)$/.exec(line);
      if (found) newest.set(found[1], found[2]);
    }
  }
  return newest;
}

const section = (id) => /^E(\d+)\./.exec(id)?.[1] ?? null;

// The parts of an ID, so that E9.2 comes before E9.10.
const byId = (a, b) => {
  const x = a.split(/(\d+)/);
  const y = b.split(/(\d+)/);
  for (let i = 0; i < Math.min(x.length, y.length); i += 1) {
    if (x[i] === y[i]) continue;
    return i % 2 === 1 ? Number(x[i]) - Number(y[i]) : x[i] < y[i] ? -1 : 1;
  }
  return x.length - y.length;
};

const turnTests = (n) => {
  let files;
  try {
    files = readdirSync("tests/turn");
  } catch {
    return [];
  }
  return files
    .map((file) => /^(.+)\.test\.ts$/.exec(file)?.[1])
    .filter((id) => id !== undefined && section(id) === n)
    .sort(byId);
};

const push = pushed();
if (push === null) {
  console.log("");
  process.exit(0);
}

const off = holds(
  "rev-parse",
  "--verify",
  "-q",
  `refs/keel/tests-first-off/${push.after}`,
);
if (off && kind === "turn") console.error("tests first: off");

const named = [];
const refusals = [];
for (const commit of push.commits) {
  const ids = [
    ...git("log", "-1", "--format=%B", commit).matchAll(
      /^Spec: (\S+)[ \t]*$/gm,
    ),
  ].map((found) => found[1]);
  for (const id of ids) if (!named.includes(id)) named.push(id);
  if (off) continue;

  const changed = lines(
    git(
      "diff-tree",
      "--no-commit-id",
      "-r",
      "--root",
      "--no-renames",
      "--diff-merges=first-parent",
      "--name-only",
      commit,
    ),
  );
  const work = changed.some(
    (file) => !file.startsWith("tests/") && !file.startsWith("log/"),
  );
  if (!work) continue;
  if (ids.length === 0) {
    refusals.push(`${commit}: a commit of work that names no spec line`);
  }
  for (const id of ids) {
    const test = `tests/turn/${id}.test.ts`;
    if (!holds("cat-file", "-e", `HEAD:${test}`)) {
      refusals.push(`${commit}: Spec: ${id} has no turn test, ${test}`);
      continue;
    }
    const came = lines(
      git("log", "--diff-filter=A", "--format=%H", "HEAD", "--", test),
    ).pop();
    const older =
      came !== undefined &&
      came !== commit &&
      holds("merge-base", "--is-ancestor", came, commit);
    if (!older) {
      refusals.push(
        `${commit}: the turn test of ${id}, ${test}, came into git in that commit or after it`,
      );
    }
  }
}

if (refusals.length > 0) {
  for (const refusal of refusals) console.error(`refused: ${refusal}`);
  process.exit(1);
}

const state = results();
const of = (n) => state.get(`section ${n}`);

const order = { turn: [], section: [] };
for (const id of named) {
  if (of(section(id)) !== "green") order.turn.push(id);
}
const red = [...state.keys()]
  .map((key) => /^section (\d+)$/.exec(key)?.[1])
  .filter((n) => n !== undefined && of(n) === "red")
  .sort((a, b) => Number(a) - Number(b));
for (const n of red) {
  for (const id of turnTests(n)) {
    if (!order.turn.includes(id)) order.turn.push(id);
  }
}

// The spec lines of each section, or null where the lines are not here.
function specLines() {
  let stack;
  try {
    stack = JSON.parse(
      git("show", "refs/remotes/origin/arch-stack:arch/stack.json"),
    );
  } catch {
    return null;
  }
  if (!Array.isArray(stack?.rows)) return null;
  const by = new Map();
  for (const row of stack.rows) {
    const n = typeof row?.id === "string" ? section(row.id) : null;
    if (n === null) continue;
    if (!by.has(n)) by.set(n, []);
    by.get(n).push(row.id);
  }
  return by;
}

const sections = ["2", "3", "4", "5", "6", "7", "8"];
const spec = specLines();
const ready =
  spec === null
    ? []
    : sections.filter(
        (n) =>
          of(n) !== "green" &&
          (spec.get(n) ?? []).length > 0 &&
          spec
            .get(n)
            .every(
              (id) =>
                state.get(`turn ${id}`) === "green" || order.turn.includes(id),
            ),
      );
const mended = (n) => named.some((id) => section(id) === n);
order.section = sections.filter(
  (n) =>
    ready.includes(n) || (of(n) === "green" && (ready.length > 0 || mended(n))),
);

console.log(order[kind].join(" "));
