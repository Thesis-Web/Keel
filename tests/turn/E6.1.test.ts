// Turn test of E6.1: the page wired to the API. The page opens with a sign-in,
// a user name and a password sent to login; it keeps the token in memory only
// and sends it in the header, never in an address. Without a sign-in it shows
// the name Keel, the two fields and one button, Sign in, and nothing else.
// Signed in it shows status, the buttons Start, Stop and Stop now, and the
// sayings to the person as they come from a wait; it reads status when it is
// opened, at the front, after each button and after each saying; an answer
// that is not 200 shows its error text, and 401 shows the sign-in again. The
// keys of the buttons are the architect's answer A8: S Start, X Stop, Shift+X
// Stop now, shown on the buttons and not taken while the cursor is in a field.
// Here the page is read as a file and as Keel serves it, and its script is
// compiled. What only a person in a browser shows, the page signed in and its
// buttons worked, its question, its sayings and status read at the front, is
// left to live judging: no browser and no worker is stood in for (A7, E0.3).
import { strict as assert } from "node:assert";
import { type ChildProcess, spawn } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { after, test } from "node:test";
import { setTimeout as sleep } from "node:timers/promises";
import { Script } from "node:vm";

const root = resolve(__dirname, "../../..");
const scratch = mkdtempSync(join(tmpdir(), "keel-turn-"));
const page = readFileSync(join(root, "app/page/index.html"), "utf8");

// The script of the page: the text of its one script element.
function scriptOf(html: string): string {
  const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)];
  assert.equal(scripts.length, 1, "the page has not one script");
  assert.doesNotMatch(scripts[0][1], /\bsrc\s*=/, "the script is not inside");
  return scripts[0][2];
}
const script = scriptOf(page);

let child: ChildProcess | null = null;
after(async () => {
  const running = child;
  if (running && running.exitCode === null && running.signalCode === null) {
    await new Promise<void>((done) => {
      running.on("exit", () => done());
      process.kill(-(running.pid as number), "SIGTERM");
    });
  }
  rmSync(scratch, { recursive: true, force: true });
});

function freePort(): Promise<number> {
  return new Promise((done) => {
    const probe = createServer().listen(0, "127.0.0.1", () => {
      const { port } = probe.address() as { port: number };
      probe.close(() => done(port));
    });
  });
}

test("E6.1: Keel serves the page at /keel/, the file app/page/index.html", async () => {
  const port = await freePort();
  child = spawn("npm", ["start"], {
    cwd: root,
    env: {
      ...process.env,
      KEEL_HOST: "127.0.0.1",
      KEEL_PORT: String(port),
      KEEL_DATA: join(scratch, "data"),
    },
    detached: true,
  });
  let served: Response | null = null;
  for (let i = 0; i < 300 && served === null; i += 1) {
    try {
      served = await fetch(`http://127.0.0.1:${port}/keel/`);
    } catch {
      await sleep(100);
    }
  }
  assert.ok(served, "npm start did not answer");
  assert.equal(served.status, 200);
  assert.match(served.headers.get("content-type") ?? "", /^text\/html/);
  assert.equal(await served.text(), page);
});

test("E6.1: the script of the page compiles", () => {
  assert.doesNotThrow(() => new Script(script, { filename: "index.html" }));
});

test("E6.1: without a sign-in the page shows the name Keel, the two fields and one button, Sign in, and nothing else", () => {
  const body = /<body\b[^>]*>([\s\S]*)<\/body>/.exec(page)?.[1] ?? "";
  // What is shown at the start: the body without its script and without the
  // elements that start hidden.
  let shown = body.replace(/<script\b[\s\S]*?<\/script>/g, "");
  for (;;) {
    const hidden = /<(\w+)\b[^>]*\shidden(\s|=|>|\/)[^>]*>/.exec(shown);
    if (!hidden) break;
    const tag = hidden[1];
    const from = hidden.index;
    // The end of that element, counting the elements of the same tag in it.
    const opens = new RegExp(`<${tag}\\b|</${tag}\\s*>`, "g");
    opens.lastIndex = from + hidden[0].length;
    let depth = 1;
    let end = shown.length;
    for (let found = opens.exec(shown); found; found = opens.exec(shown)) {
      depth += found[0].startsWith("</") ? -1 : 1;
      if (depth === 0) {
        end = found.index + found[0].length;
        break;
      }
    }
    shown = shown.slice(0, from) + shown.slice(end);
  }
  const inputs = [...shown.matchAll(/<input\b[^>]*>/g)].map(([tag]) => tag);
  assert.equal(inputs.length, 2, "the sign-in has not two fields");
  assert.ok(
    inputs.some((tag) => /type\s*=\s*["']?password/.test(tag)),
    "no field is a password",
  );
  const buttons = [...shown.matchAll(/<button\b[^>]*>([\s\S]*?)<\/button>/g)];
  assert.equal(buttons.length, 1, "the sign-in has not one button");
  assert.equal(buttons[0][1].replace(/<[^>]*>/g, "").trim(), "Sign in");
  assert.doesNotMatch(shown, /<(select|textarea|a)\b/);
  const words = shown
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  assert.equal(words, "Keel Sign in");
});

test("E6.1: the sign-in is sent to login, and the token is kept in memory only and sent in the header", () => {
  assert.match(script, /["'`/]login["'`]/, "the page calls no login");
  assert.match(script, /\bBearer\b/);
  assert.match(script, /authorization/i);
  assert.doesNotMatch(
    page,
    /localStorage|sessionStorage|document\.cookie|indexedDB/,
    "the token is not in memory only",
  );
  assert.doesNotMatch(page, /[?&]token=/, "the token is sent in an address");
});

test("E6.1: Start calls build/start, Stop calls build/stop with now false, and Stop now asks once and calls it with now true", () => {
  for (const text of ["Start", "Stop", "Stop now"]) {
    assert.match(
      page,
      new RegExp(`<button\\b[^>]*>\\s*${text}\\b`),
      `the page has no button ${text}`,
    );
  }
  assert.match(script, /["'`/]build\/start["'`]/);
  assert.match(script, /["'`/]build\/stop["'`]/);
  assert.match(script, /now:\s*false/);
  assert.match(script, /now:\s*true/);
  const asked = [
    ...script.matchAll(
      /confirm\(\s*["']This kills every worker and loses the turn\. Stop now\?["']\s*\)/g,
    ),
  ];
  assert.equal(asked.length, 1, "Stop now does not ask once");
});

test("E6.1: the page waits for the sayings to the person, and reads status when it comes to the front", () => {
  assert.match(script, /["'`/]wait["'`]/, "the page calls no wait");
  assert.match(script, /["'`/]status["'`]/, "the page calls no status");
  assert.match(script, /visibilitychange|"focus"/);
  assert.doesNotMatch(script, /setInterval|setTimeout/, "a clock reads it");
});

test("E6.1: an answer that is not 200 shows its error text, and 401 shows the sign-in again", () => {
  assert.match(script, /\.error\b/, "the page shows no error text");
  assert.match(script, /\b401\b/, "the page does not tell 401");
});

test("E6.1: the keys of the buttons, S, X and Shift+X, are shown on them and not taken in a field (A8)", () => {
  for (const [text, key] of [
    ["Start", "S"],
    ["Stop", "X"],
    ["Stop now", "Shift\\+X"],
  ]) {
    assert.match(
      page,
      new RegExp(
        `<button\\b[^>]*>\\s*${text}\\s*<kbd>${key}</kbd>\\s*</button>`,
      ),
      `the button ${text} does not show its key`,
    );
  }
  assert.match(script, /keydown/);
  assert.match(script, /shiftKey/);
  for (const field of ["INPUT", "TEXTAREA", "SELECT"]) {
    assert.ok(script.includes(field), `a key is taken in ${field}`);
  }
});
