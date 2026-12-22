// Turn test of E6.6: the settings wired into the page, a view of the same page
// named Settings, shown to the level owner only. It shows what settings gives
// and saves through the routes of the settings: the sign-ins under the
// account, with a form that makes an agent from a user name, a password and a
// level, a form that puts a person who has an account under the user with a
// level, and for each sign-in a button that cancels its creds or gives them
// back; the levels of the flow in force, one row for each with its doors,
// where a door is changed or a level added with the name of its handler; the
// roles and the things as a grid of permissions, where a thing is added with
// its creds; the entry of each role for the machine, on or off, with its
// text; the tasks of the turn check list; the flows, with Save as and Use; the
// remote and the branch of the git setup; and the six seams of the manifold,
// each own or plugged. After agents are made, the view offers their creds
// once, as one text in the shape of agents in the creds file, to copy. Here
// the page is read as a file; a person working the view in a browser is left
// to live judging (A7).
import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { test } from "node:test";

const root = resolve(__dirname, "../../..");
const page = readFileSync(join(root, "app/page/index.html"), "utf8");
const script =
  /<script\b[^>]*>([\s\S]*?)<\/script>/.exec(page)?.[1] ?? assert.fail();

test("E6.6: the page has a view named Settings, shown to the level owner only", () => {
  assert.match(page, /<button\b[^>]*>\s*Settings\s*<\/button>/);
  assert.match(
    page,
    /<section\b[^>]*id="settings"[^>]*\shidden\b/,
    "the view Settings is shown before it is asked for",
  );
  assert.match(script, /===\s*"owner"|"owner"\s*===/);
});

test("E6.6: the view reads settings and saves through each route of the settings", () => {
  for (const route of [
    "settings",
    "settings/signin",
    "settings/cancel",
    "settings/flow",
    "settings/use",
    "settings/thing",
    "settings/git",
    "settings/manifold",
  ]) {
    assert.match(
      script,
      new RegExp(`["'\`/]${route}["'\`]`),
      `the view calls no ${route}`,
    );
  }
});

test("E6.6: the view makes an agent and puts a person under the user, and cancels creds or gives them back", () => {
  assert.match(script, /kind:\s*"agent"/);
  assert.match(script, /kind:\s*"person"/);
  assert.match(script, /off:\s*!/, "no button turns the creds off and on");
});

test("E6.6: the view shows the levels with their doors, the grid of permissions, the machine, the tasks, the flows and the git setup", () => {
  for (const door of [
    "spinUp",
    "spinUpOnlyWhenNoneAlive",
    "spinDown",
    "spinDownWhenNoneAlive",
    "alive",
    "nudge",
    "flag",
    "said",
    "start",
    "stop",
    "sheetNew",
    "sheet",
    "sheetCommit",
    "push",
    "pin",
    "pinBack",
    "settings",
  ]) {
    assert.match(script, new RegExp(`\\b${door}\\b`), `no door ${door}`);
  }
  for (const permission of ["no", "yes", "read", "write"]) {
    assert.ok(
      script.includes(`"${permission}"`),
      `no permission ${permission}`,
    );
  }
  for (const part of [
    ".permissions",
    ".machine",
    ".tasks",
    ".levels",
    "remote",
    "branch",
  ]) {
    assert.ok(script.includes(part), `the view shows no ${part}`);
  }
  for (const word of ["Save as", "Use"]) {
    assert.ok(page.includes(word), `the view has no ${word}`);
  }
});

test("E6.6: the view shows the six seams of the manifold, each own or plugged", () => {
  for (const seam of [
    "sign-in",
    "stack",
    "git",
    "handlers",
    "build",
    "watch",
  ]) {
    assert.ok(page.includes(seam), `no seam ${seam}`);
  }
  assert.ok(script.includes('"own"') && script.includes('"plugged"'));
});

test("E6.6: the creds of the agents made are offered once, as one text in the shape of agents in the creds file", () => {
  assert.match(script, /\buser:\s*\w+/);
  assert.match(script, /\bpassword:\s*\w+/);
  assert.match(script, /JSON\.stringify\(/);
  assert.match(page, /<textarea\b[^>]*\breadonly\b/);
});
