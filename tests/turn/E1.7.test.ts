// Turn test of E1.7: the two files of deploy/ that mount Keel on the droplet at
// exnulla.com/keel/, deploy/keel.service and deploy/nginx-keel.conf, and the
// restart of keel.service by deploy/ship.sh pin. The droplet is never reached:
// the unit going in, the site file and the reload are done live by the judge at
// the owner's yes, not faked here (E0.3).
import { strict as assert } from "node:assert";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { test } from "node:test";

const root = resolve(__dirname, "../../..");
const unitFile = join(root, "deploy", "keel.service");
const nginxFile = join(root, "deploy", "nginx-keel.conf");
const shipFile = join(root, "deploy", "ship.sh");

// The keys of one section of the unit, each with all of its values.
function section(name: string): Map<string, string[]> {
  const keys = new Map<string, string[]>();
  let at = "";
  for (const raw of readFileSync(unitFile, "utf8").split("\n")) {
    const line = raw.trim();
    if (!line || line.startsWith("#") || line.startsWith(";")) continue;
    const head = /^\[(.+)\]$/.exec(line);
    if (head) {
      at = head[1];
      continue;
    }
    if (at !== name) continue;
    const eq = line.indexOf("=");
    const key = line.slice(0, eq).trim();
    keys.set(key, [...(keys.get(key) ?? []), line.slice(eq + 1).trim()]);
  }
  return keys;
}

test("E1.7: keel.service is a unit that systemd reads without a fault", () => {
  const done = spawnSync("systemd-analyze", ["verify", unitFile], {
    encoding: "utf8",
  });
  const out = (done.stdout ?? "") + (done.stderr ?? "");
  assert.equal(done.error, undefined, "systemd-analyze is not there to run");
  assert.equal(done.status, 0, out);
  assert.deepEqual(
    out.split("\n").filter((line) => line.includes("keel.service")),
    [],
  );
});

test("E1.7: keel.service runs node dist/app/server.js as the user deploy from /home/deploy/keel/current", () => {
  const service = section("Service");
  assert.deepEqual(service.get("User"), ["deploy"]);
  assert.deepEqual(service.get("WorkingDirectory"), [
    "/home/deploy/keel/current",
  ]);
  const exec = service.get("ExecStart") ?? [];
  assert.equal(exec.length, 1, "one ExecStart");
  const [command, ...args] = exec[0].split(/\s+/);
  assert.ok(command === "node" || command.endsWith("/node"), command);
  assert.deepEqual(args, ["dist/app/server.js"]);
});

test("E1.7: keel.service sets KEEL_HOST=127.0.0.1 and Restart=always, and leaves the port to 8795", () => {
  const service = section("Service");
  const env = (service.get("Environment") ?? []).flatMap((value) =>
    value.split(/\s+/),
  );
  assert.ok(env.includes("KEEL_HOST=127.0.0.1"), env.join(" "));
  assert.ok(
    env.every((pair) => !pair.startsWith("KEEL_PORT=")),
    "no KEEL_PORT: the web app listens on 8795, as E1.5 says",
  );
  assert.deepEqual(service.get("Restart"), ["always"]);
});

// The location blocks of nginx-keel.conf, each with its directives, and what is
// left of the file outside them.
function nginx(): {
  blocks: Map<string, string[][]>;
  rest: string;
} {
  const text = readFileSync(nginxFile, "utf8").replace(/#.*$/gm, "");
  const blocks = new Map<string, string[][]>();
  const found = /location\s+(=|\^~)\s+(\S+)\s*\{([^{}]*)\}/g;
  for (const block of text.matchAll(found)) {
    const where = `${block[1]} ${block[2]}`;
    assert.equal(blocks.has(where), false, `location ${where} twice`);
    blocks.set(
      where,
      block[3]
        .split(";")
        .map((directive) => directive.trim())
        .filter(Boolean)
        .map((directive) => directive.split(/\s+/)),
    );
  }
  return { blocks, rest: text.replace(found, "").trim() };
}

test("E1.7: nginx-keel.conf holds the two /keel locations and nothing else: no server, no host name", () => {
  const { blocks, rest } = nginx();
  assert.deepEqual([...blocks.keys()].sort(), ["= /keel", "^~ /keel/"]);
  assert.equal(rest, "");
});

test("E1.7: location = /keel answers 301 to /keel/", () => {
  assert.deepEqual(nginx().blocks.get("= /keel"), [
    ["return", "301", "/keel/"],
  ]);
});

test("E1.7: location ^~ /keel/ passes to http://127.0.0.1:8795 with the Host header and the address of the caller, unbuffered, with a read timeout of 24h", () => {
  const directives = nginx().blocks.get("^~ /keel/") ?? [];
  const has = (...directive: string[]): boolean =>
    directives.some((d) => d.join(" ") === directive.join(" "));
  assert.ok(has("proxy_pass", "http://127.0.0.1:8795"), "proxy_pass");
  assert.ok(has("proxy_set_header", "Host", "$host"), "the Host header");
  assert.ok(
    directives.some(
      (d) =>
        d[0] === "proxy_set_header" &&
        d.length === 3 &&
        d[2] === "$remote_addr",
    ),
    "the address of the caller",
  );
  assert.ok(has("proxy_buffering", "off"), "proxy_buffering off");
  assert.ok(has("proxy_read_timeout", "24h"), "proxy_read_timeout 24h");
});

test("E1.7: deploy/ship.sh pin restarts keel.service after it repoints current, and release restarts nothing", () => {
  const script = readFileSync(shipFile, "utf8");
  const restart = "systemctl restart keel.service";
  assert.equal(script.split(restart).length - 1, 1, "one restart, in point");

  const open = script.indexOf("\npoint='") + "\npoint='".length;
  const point = script.slice(open, script.indexOf("'", open));
  const repoint = point.indexOf('mv -T "$k/current.new" "$k/current"');
  assert.ok(repoint > 0, "point repoints current");
  assert.ok(point.indexOf(restart) > repoint, "the restart comes after");
  assert.ok(
    point.indexOf("nothing repointed") < repoint,
    "a pin that repoints nothing ends before the restart",
  );

  const pin = script.slice(script.indexOf("\npin() {"));
  assert.match(pin.slice(0, pin.indexOf("\n}")), /droplet "\$point"/);
});
