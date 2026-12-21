#!/usr/bin/env node
// arch-read · open an Arch stack from the command line with a login, and print only what that login's
// level allows. On an Arch server it also makes the writes a level is allowed: lines, verdicts, provenance,
// the hash session and handlers. Needs Node 18 or later and nothing else.
//
//   ARCH_PASS=… node arch-read.mjs <stack> --user <name> <command>
//
// <stack> is a stack file (.arch.json), an editor saved with Save HTML, a reader file (Export reader),
// or the address of an Arch server. A reader file needs no login.
import { webcrypto } from 'node:crypto';
import { gunzipSync, inflateRawSync } from 'node:zlib';
import { createDecipheriv } from 'node:crypto';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const HELP = `arch-read · read a sealed Arch spec stack with a login

Usage
  node arch-read.mjs <stack> --user <name> [--pass-env VAR | --pass-file FILE] [--json] <command>

  <stack>        a stack file (.arch.json), an editor saved with Save HTML,
                 a reader file (Export reader; no login needed for that one),
                 or the address of an Arch server, such as https://arch.example.com
  --user         the login's username
  --stack        on a server, the stack's name, when the login opens more than one
  --pass-env     environment variable holding the password (default ARCH_PASS)
  --pass-file    file whose first line is the password
  --json         machine-readable output
  --rev N        on a server, read revision N instead of the newest (audit and owner only)

Commands
  info           stack name, revision, your level and what it allows
  first          the first spec line: where a build starts
  next <ID>      the spec line that follows <ID> in build order
  line <ID>      one block: wording, pins, hydration, and the expected output if your level sees it
  trail <ID>     roll-up from <ID> through its pins to the prose, for filling a gap
  list [L|R|B|E] every line of a file, or of all four
  find <words>   lines containing every word
  export <dir>   write Prose.md, Outline.md, Blueprint.md, Spec.md and hydration.json for your level
  dump           owner only, from a file: the whole stack as JSON, to move it onto an Arch server

On a server, for the levels that judge
  verdict <ID> pass|progress|fail|refused [--met N --of M] [--word K]
                 judge (and owner): the verdict of a spec line. pass = the work equals the expected
                 output; progress = more than the state before, not equal yet; fail = otherwise;
                 refused = the work broke a rule of where it may be. --met/--of count the line's
                 statements met (3/7 -> 5/7 makes progress measurable); --word how many of them were
                 taken on the builder's word. The owner may also give: clear
  prov <ID> --what "..." --why "..." [--item "..." …] [--needs E1.2,B2.3] [--closes E1.2#3] [--dispute]
                 judge (spec lines) and audit (every file): add a provenance entry, a record of what
                 happened, what was tried and why. Builders read it. No questions, never an expected
                 output. The judge and the audit cannot read it back: keep the entry number it prints
                 (E1.2#4) to close that entry later. --item, once for each: write the entry as a list;
                 every item gets a tick box of its own and is closed by itself (items are numbered 1, 2,
                 3 in the order given). --closes closes a whole earlier entry in this one. --dispute
                 (audit only) sends the line's verdict to the owner.
  prov-tick <entry> [<item>] [--open]
                 judge (spec lines) and owner: tick one item of an entry closed (prov-tick E1.2#4 2), or
                 an entry written without items (prov-tick E1.2#4); with items and no number, every open
                 item of it. --open takes the tick away: the item, or the entry, is open again, also
                 when a later entry had closed it. Nothing is removed; who ticked and when is kept.
  history        audit and owner: every revision of the stack, newest first

On a server, for the levels that write lines (Arch by default; the server checks every line)
  save --file F  add or change one line. F is JSON, such as
                 { "id": "R2.3", "text": "One statement.", "pins": ["L12"] }
                 A line that does not exist yet is added; one that exists is changed, and what F
                 leaves out of it stays as it is. Pin a passage with { "id": "L12", "quote": "exact
                 words" }. Spec lines also take "hyd": ["B2.7"] and "expect": "...". Other fields:
                 "note" (context), "payload" (content), "after" (the line to place a new one after).
                 Remove a line with { "id": "R2.3", "remove": true }.
  batch --file F [--label "Outline section 2"]
                 the same for many lines in one revision: F is a JSON list of lines (up to 2,000),
                 or { "label": "...", "ops": [ ... ] }. If any line is refused, nothing is saved.

On a server, handlers: the text each level works by
  handlers       the handlers you may read: every one for the owner and the levels given handlers
                 (Arch by default), your own level's for anyone else
  handler <name> print one, with this server, stack and your login filled in. --raw prints it as it
                 is kept, with <server>, <stack> and <login> unfilled: edit that form. --out FILE
                 writes it to FILE instead of the screen.
  handler-save <name> --file F [--level L] [--title "Its name"]
                 owner and the levels given handlers: save F as that handler's text. A new <name>
                 (2-24 small letters, digits or hyphens) adds a handler and needs --level.
  handler-save <name> --reset     back to the handler Arch comes with
  handler-save <name> --remove    remove a handler the stack added
                 A handler is words. It never changes what a login may do.

The Code page: the tree of the stack's repository. Arch holds pointers (each file's path, its
commit and the id of its content), never a file's content. A file is opened where it lives.
  code-sync [--repo DIR] [--branch B[,B2…]] [--forget B]
                 levels given code, and the owner: run it in a checkout (or name one with --repo).
                 It sends the tree of the local branches (all of them, or the ones named): names
                 and ids, no file content. Use it for a repository on your own machine, or any the
                 server is not connected to. Run it again after you commit.
  code [--branch B]   the branches, each with its status (failed, in CI, in CD, deployed, checks passed,
                 pushed, committed), and the files of one (the repository's main branch if none given)
  code-pins [<ID>]    the work pinned to a spec or prose line (or every pin): file, lines, commit,
                 where to open it, and whether the pinned lines changed since (stale); then the spec
                 lines with no pin. A spec line with no pin cannot pass.
  code-file <path> [--branch B]
                 only on a repository the owner connected in Menu › Git, for an agent with no
                 checkout: one file with its line numbers, read from the host when asked
  code-write --branch B --path P --file F [--path P2 --file F2 …] --label "what it does"
                 only on a repository connected in Menu › Git. Levels given code (the builder by
                 default): commit local file F as P on branch B, through the server.
                 Any text file: code, a document, slides. Any branch, the main one too, unless the
                 owner keeps written work to branches of one name (code says so). A new branch
                 starts from the main branch.
  code-pin <path>:<first>-<last> <ID> [<ID> …] --branch B
                 levels given code: say these lines, as they are on B now, serve those lines of the
                 stack: spec (E…), blueprint (B…), outline (R…), prose (L…). <path> alone pins the whole
                 file. The pin is a pointer; it goes stale when its lines change (where Arch cannot read the
                 lines: when the file changes). Lines pinned again take the place of your stale pin. A spec line never
                 passes on a planned file, an empty file, blank lines, a stub (TODO, not implemented and
                 the like) or a stale pin. A pin is not required for a pass: a pass on a line with no
                 pin is given and marked "no pin" for the owner.
  code-pin --git <ID> [<ID> …] --branch B
                 a pin to git itself, for a line whose work is the repository (that it exists, its
                 branch, its remote) and not a line of a file: it names the repository, the branch B and
                 the commit B is on now. Stale when B is gone or the stack reads another repository.
  code-unpin <pin>    remove a code pin (your own; the owner any), by its name such as C3

On a server, for the owner and the levels given the hash session (Arch by default)
  hash           print the hash session: prose worked out before it goes into Prose, with its version
  hash --put FILE --ver N
                 replace the hash session's text with FILE. N is the version you read; if someone
                 saved since, nothing is written and you are told to read it again. Only the owner,
                 as a person in the editor, adds the hash session to Prose; no command can.

Anywhere
  verdicts       the verdicts rolled up by spec section: pass, progress, fail, refused, none, stale

The sealed file in a stack's git repository (no server and no login needed)
  node arch-read.mjs expected.sealed.json unseal --key-file KEY [--out FILE]
                 open expected.sealed.json with the stack's sealing key (the owner downloads it in
                 Menu › Git): the expected outputs, the provenance and the stack's own handlers,
                 as JSON. Keep what it prints away from builders.

The password is never taken as an argument, so it does not show in the process list.
A builder login never receives the key for expected outputs, so no command can print them for it.
A judge or audit login is never sent provenance, so no command can print it for them.`;

const fail = (msg) => {
    console.error('arch-read: ' + msg);
    process.exit(1);
};
const subtle = webcrypto.subtle, enc = new TextEncoder();
const b64 = (s) => Uint8Array.from(Buffer.from(s, 'base64'));
const order = 'LRBE', words = ['Prose', 'Outline', 'Blueprint', 'Spec'];
const levels = { owner: 'Owner', arch: 'Arch', audit: 'Audit', judge: 'Judge', builder: 'Builder' };
const tamper = 'The logins or the lock in this stack were changed outside the editor. Use a clean copy.';

// ---- the same seals the editor writes -------------------------------------------------------------
async function derive(password, salt) {
    const material = await subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveKey']);
    return subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', iterations: 600000, salt: b64(salt) }, material, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
}
async function open(key, box, tag) {
    let plain;
    try {
        plain = Buffer.from(await subtle.decrypt({ name: 'AES-GCM', iv: b64(box.iv), additionalData: enc.encode(tag) }, key, b64(box.data)));
    }
    catch {
        throw Error('sealed');
    }
    return JSON.parse((box.z ? gunzipSync(plain) : plain).toString('utf8'));
}
const importKey = (code) => subtle.importKey('raw', b64(code), 'AES-GCM', false, ['decrypt']);
const accountTag = (u, modern) => JSON.stringify(modern ? [u.name, u.owner, 2] : [u.name, u.owner]);
const sightTag = (u) => JSON.stringify([u.name, u.owner, 2, 'sight']);
const revisionTag = (r) => JSON.stringify(r.h ? [r.rev, r.author, r.action, r.stamp, r.h] : [r.rev, r.author, r.action, r.stamp]);
const guardOld = (v) => JSON.stringify([!!v.locked, v.users.map((u) => [u.name, !!u.owner, u.scope, !!u.disabled, u.wrapped.data])]);
const guardNew = (v) => JSON.stringify([2, !!v.locked, v.users.map((u) => [u.name, !!u.owner, u.scope, !!u.disabled, u.wrapped.data, u.role || '', u.kind || '', u.sight?.data || ''])]);

function loadVault(path) {
    let text;
    try {
        text = readFileSync(path, 'utf8');
    }
    catch {
        fail('cannot read ' + path);
    }
    let pack;
    try {
        if (/^\s*</.test(text)) {
            // A reader file (Export reader) holds the stack in the open: no login is needed or asked for.
            // The editor carries the reader's parts inside it, so an editor file is told apart first.
            const open = !text.includes('<script id="contents" type="application/json">') && text.match(/<script id="arch-reader" type="application\/json">([\s\S]*?)<\/script>/);
            if (open) {
                const data = JSON.parse(open[1]);
                if (data.arch !== 'reader' || !Array.isArray(data.rows))
                    fail('that reader file is damaged.');
                return { reader: data };
            }
            const m = text.match(/<script id="contents" type="application\/json">([\s\S]*?)<\/script>/);
            if (!m)
                fail('that HTML file is not an Arch editor.');
            pack = JSON.parse(m[1]);
            if (!pack.vault)
                fail('that editor file is the unsealed starter. Create the owner login in a browser, then use Save HTML or Export stack file.');
        }
        else {
            pack = JSON.parse(text);
            if (pack.arch !== 2)
                fail('that is not an Arch stack file.');
        }
    }
    catch {
        fail('that is not an Arch stack file.');
    }
    const v = pack.vault;
    if (!v || !Array.isArray(v.users) || !Array.isArray(v.revs) || !v.revs.length || !v.revs.at(-1).box)
        fail('that is not an Arch stack file.');
    return v;
}
async function signIn(v, name, password) {
    const refused = 'Invalid name or password.';
    const u = v.users.find((x) => x.name === name && !x.disabled);
    if (!u)
        fail(refused);
    const dk = await derive(password, u.salt);
    let code, modern = true;
    try {
        code = await open(dk, u.wrapped, accountTag(u, true));
    }
    catch {
        modern = false;
        try {
            code = await open(dk, u.wrapped, accountTag(u, false));
        }
        catch {
            fail(refused);
        }
    }
    const key = await importKey(code);
    // The account list and the lock are sealed with the stack key. A file edited by hand fails here.
    if (v.guard) {
        let seen = null;
        try {
            seen = await open(key, v.guard, 'accounts');
        }
        catch { }
        if (seen !== guardNew(v) && seen !== guardOld(v))
            fail(tamper);
    }
    else if (modern)
        fail(tamper);
    let hkey = null;
    if (u.sight)
        try {
            hkey = await importKey(await open(dk, u.sight, sightTag(u)));
        }
        catch {
            fail(tamper);
        }
    return { u, key, hkey };
}
async function readStack(v, s) {
    const r = v.revs.at(-1);
    let data;
    try {
        data = await open(s.key, r.box, revisionTag(r));
    }
    catch {
        fail('The stack did not open. It was changed outside the editor or is damaged. Use a clean copy.');
    }
    const rows = Array.isArray(data) ? data : data.rows, shelf = Array.isArray(data) ? [] : data.shelf || [];
    let expect = null;
    if (s.hkey) {
        expect = {};
        if (r.h) {
            if (!r.hbox)
                fail('This copy does not carry its expected outputs. Export it again from the editor.');
            try {
                expect = await open(s.hkey, r.hbox, 'hidden:' + r.h);
            }
            catch {
                fail('The expected outputs did not open. The file was changed outside the editor or is damaged.');
            }
        }
    }
    return { rev: r, rows, shelf, expect, ratified: (!Array.isArray(data) && data.ratified) || {}, guide: (!Array.isArray(data) && data.guide) || {} };
}

// ---- arguments ------------------------------------------------------------------------------------
const args = process.argv.slice(2), opt = { passEnv: 'ARCH_PASS' }, rest = [];
for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '--help' || a === '-h') {
        console.log(HELP);
        process.exit(0);
    }
    else if (a === '--json')
        opt.json = true;
    else if (a === '--user')
        opt.user = args[++i];
    else if (a === '--pass-env')
        opt.passEnv = args[++i];
    else if (a === '--pass-file')
        opt.passFile = args[++i];
    else if (a === '--stack')
        opt.stack = args[++i];
    else if (a === '--rev')
        opt.rev = Number(args[++i]);
    else if (a === '--what' || a === '--why' || a === '--needs' || a === '--closes' || a === '--met' || a === '--of' || a === '--word')
        opt[a.slice(2)] = args[++i] ?? '';
    else if (a === '--dispute')
        opt.dispute = true;
    else if (a === '--item')
        (opt.items ||= []).push(args[++i] ?? '');
    else if (a === '--open' || a === '--git')
        opt[a.slice(2)] = true;
    else if (a === '--put')
        opt.put = args[++i];
    else if (a === '--file' || a === '--path') {
        // code-write takes several; every other command uses the last one
        (opt[a.slice(2) + 's'] ||= []).push(args[++i] ?? '');
        opt[a.slice(2)] = args[i] ?? '';
    }
    else if (a === '--label' || a === '--level' || a === '--title' || a === '--out' || a === '--key-file' || a === '--branch' || a === '--repo' || a === '--forget')
        opt[a.slice(2)] = args[++i] ?? '';
    else if (a === '--raw' || a === '--reset' || a === '--remove')
        opt[a.slice(2)] = true;
    else if (a === '--ver')
        opt.ver = Number(args[++i]);
    else if (a === '--pass' || a === '--password')
        fail('do not put the password on the command line. Use --pass-env or --pass-file.');
    else if (a.startsWith('--'))
        fail('unknown option ' + a + '. Try --help.');
    else
        rest.push(a);
}
const [file, cmd, ...more] = rest;
if (!file || !cmd) {
    console.log(HELP);
    process.exit(file ? 1 : 0);
}
if (cmd === 'unseal') {
    // The archive of what the plain files leave out, opened with the key the owner holds.
    let box, key;
    try {
        box = JSON.parse(readFileSync(file, 'utf8'));
    }
    catch {
        fail('cannot read ' + file + ' as a sealed file.');
    }
    if (box?.arch !== 'sealed' || box.alg !== 'aes-256-gcm')
        fail(file + ' is not a sealed Arch file.');
    try {
        key = Buffer.from(readFileSync(opt['key-file'] ?? '', 'utf8').split(/\r?\n/)[0].trim(), 'base64');
    }
    catch {
        fail(opt['key-file'] ? 'cannot read the key file.' : 'unseal needs --key-file KEY, the stack\'s sealing key (Menu › Git › Download the sealing key).');
    }
    if (key.length !== 32)
        fail('that is not a sealing key.');
    let text;
    try {
        const d = createDecipheriv('aes-256-gcm', key, Buffer.from(box.iv, 'base64'));
        d.setAuthTag(Buffer.from(box.tag, 'base64'));
        const plain = Buffer.concat([d.update(Buffer.from(box.data, 'base64')), d.final()]);
        text = JSON.stringify(JSON.parse((box.z === 'deflate-raw' ? inflateRawSync(plain) : plain).toString('utf8')), null, 1);
    }
    catch {
        fail('the file did not open: the key is for another stack, or the file was changed.');
    }
    if (opt.out) {
        writeFileSync(opt.out, text + '\n', { mode: 0o600 });
        console.log('Wrote the opened file to ' + opt.out + '. It holds expected outputs: keep it away from builders.');
    }
    else
        console.log(text);
    process.exit(0);
}
const online = /^https?:\/\//i.test(file);
// Look at a local file first: a reader file needs no login at all.
const local = online ? null : loadVault(file);
const plain = local?.reader || null;
if (!plain && !opt.user)
    fail('give the login with --user <name>.');
let password;
if (plain)
    password = '';
else if (opt.passFile)
    try {
        password = readFileSync(opt.passFile, 'utf8').split(/\r?\n/)[0];
    }
    catch {
        fail('cannot read the password file.');
    }
else
    password = process.env[opt.passEnv];
if (!plain && !password)
    fail('no password. Set ' + opt.passEnv + ' in the environment, or use --pass-file.');

// On a server the level is enforced there: it sends a builder login no expected outputs at all.
const WRITE = ['verdict', 'prov', 'prov-tick', 'history', 'hash', 'save', 'batch', 'handlers', 'handler', 'handler-save', 'code', 'code-file', 'code-pins', 'code-write', 'code-pin', 'code-unpin', 'code-sync'];
if (WRITE.includes(cmd) && !online)
    fail(cmd + ' works on an Arch server only. Give the server address in place of a file.');
async function openRemote(address) {
    const base = new URL(address);
    const post = async (verb, body, token) => {
        let res;
        try {
            res = await fetch(new URL('/api/' + verb, base), { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Arch': '1', ...(token ? { Authorization: 'Bearer ' + token } : {}) }, body: JSON.stringify(body) });
        }
        catch {
            fail('cannot reach ' + base.origin);
        }
        const data = await res.json().catch(() => ({}));
        if (!res.ok)
            fail(data.error || 'the server answered ' + res.status);
        return data;
    };
    const signed = await post('login', { name: opt.user, password, cli: true });
    const want = opt.stack || new URLSearchParams(base.hash.slice(1)).get('stack');
    const chosen = want ? signed.stacks.find((p) => p.id === want || p.title.toLowerCase() === want.toLowerCase()) : signed.stacks.length === 1 ? signed.stacks[0] : null;
    if (!chosen)
        fail((want ? 'this login opens no stack called ' + want : 'this login opens several stacks') + '. Use --stack with one of: ' + signed.stacks.map((p) => p.title).join(', '));
    if (opt.rev !== undefined && !(Number.isSafeInteger(opt.rev) && opt.rev > 0))
        fail('--rev takes a revision number.');
    let st = await post(opt.rev ? 'at' : 'state', opt.rev ? { stack: chosen.id, target: opt.rev } : { stack: chosen.id }, signed.token);
    // The writes that judging needs, made against the revision just read, then signed out.
    if (WRITE.includes(cmd)) {
        if (opt.rev)
            fail(cmd + ' writes to the newest revision. Leave out --rev.');
        if (cmd === 'history')
            st.history = await post('history', { stack: chosen.id }, signed.token);
        else if (cmd === 'hash') {
            if (opt.put !== undefined) {
                if (!Number.isSafeInteger(opt.ver))
                    fail('--put needs --ver N, the version you read (run hash first).');
                let text;
                try {
                    text = readFileSync(opt.put, 'utf8');
                }
                catch {
                    fail('cannot read ' + opt.put + '.');
                }
                st.hash = await post('hashsave', { stack: chosen.id, text, ver: opt.ver }, signed.token);
                st.done = 'Hash session saved · v' + st.hash.ver;
            }
            else
                st.hash = await post('hash', { stack: chosen.id }, signed.token);
        }
        else if (cmd === 'save' || cmd === 'batch') {
            // Lines from a JSON file, checked against the stack just read and sent as one revision.
            if (!opt.file)
                fail(cmd + ' needs --file F, a JSON file. See --help.');
            let raw;
            try {
                raw = JSON.parse(readFileSync(opt.file, 'utf8'));
            }
            catch (e) {
                fail('cannot read ' + opt.file + ' as JSON' + (e instanceof SyntaxError ? ': ' + e.message : '.'));
            }
            const list = cmd === 'save' ? [raw] : Array.isArray(raw) ? raw : raw?.ops;
            if (cmd === 'save' && (!raw || typeof raw !== 'object' || Array.isArray(raw)))
                fail('save takes one line: { "id": ..., "text": ..., "pins": [...] }. Use batch for a list.');
            if (!Array.isArray(list) || !list.length)
                fail('batch takes a JSON list of lines, or { "label": ..., "ops": [ ... ] }.');
            // What each line looks like as the batch goes: a later line may change or pin an earlier one.
            const now = new Map(st.rows.concat((st.shelf || []).flatMap((x) => x.rows)).map((r) => [r.id, r]));
            const ops = list.map((o, i) => {
                const at = 'line ' + (i + 1) + (o?.id ? ' (' + o.id + ')' : '');
                if (!o || typeof o !== 'object' || typeof o.id !== 'string')
                    fail(at + ' needs an "id".');
                const old = now.get(o.id);
                if (o.remove) {
                    now.delete(o.id);
                    return { id: o.id, remove: true };
                }
                const op = { ...o };
                if (op.create === undefined)
                    op.create = !old;
                if (op.text === undefined)
                    op.text = old?.text;
                if (typeof op.text !== 'string')
                    fail(at + ' is new, so it needs its "text".');
                const pins = op.pins === undefined ? old?.pins || [] : op.pins;
                if (!Array.isArray(pins))
                    fail(at + ': "pins" is a list, such as ["L12"].');
                op.pins = pins.map((p) => {
                    const pin = typeof p === 'string' ? { id: p } : { ...p };
                    if (typeof pin.id !== 'string')
                        fail(at + ': each pin names a line, such as "L12".');
                    if (pin.quote !== undefined && pin.start === undefined) {
                        const target = now.get(pin.id);
                        pin.start = target ? target.text.indexOf(pin.quote) : -1;
                        if (pin.start < 0)
                            fail(at + ': ' + pin.id + ' does not contain the passage "' + String(pin.quote).slice(0, 60) + '". Copy its exact words.');
                    }
                    return pin;
                });
                if (op.hyd !== undefined) {
                    if (!Array.isArray(op.hyd))
                        fail(at + ': "hyd" is a list, such as ["B2.7"].');
                    op.hyd = op.hyd.map((h) => (typeof h === 'string' ? { id: h } : h));
                }
                now.set(op.id, { id: op.id, text: op.text, pins: op.pins });
                return op;
            });
            const added = ops.filter((o) => o.create).length, removed = ops.filter((o) => o.remove).length, changed = ops.length - added - removed;
            const sent = cmd === 'save' ? { ...ops[0], stack: chosen.id, rev: st.rev } : { stack: chosen.id, rev: st.rev, ops, label: opt.label || (!Array.isArray(raw) && raw.label) || undefined };
            st = await post(cmd, sent, signed.token);
            st.done = 'Saved · now r' + st.rev + ' · ' + [added ? added + ' added' : '', changed ? changed + ' changed' : '', removed ? removed + ' removed' : ''].filter(Boolean).join(', ') + ' · ' + ops.slice(0, 12).map((o) => o.id).join(' ') + (ops.length > 12 ? ' … ' + ops.at(-1).id : '') + '\nRead them back with line or list before you call them done.';
            st.wrote = { rev: st.rev, added, changed, removed, ids: ops.map((o) => o.id) };
        }
        else if (cmd.startsWith('code')) {
            const stateWords = (s) => s.word + (s.waiting ? ' (' + s.waiting + ' version(s) not pushed yet)' : '') + (s.ci?.bad ? ' (' + s.ci.failed.join(', ') + ')' : '') + (s.cd ? ' (' + s.cd.to + ': ' + s.cd.state + ')' : '');
            const S = { stack: chosen.id }, short = (x) => String(x || '').slice(0, 10);
            // Where a file is shown on its git host, at a commit, with lines marked.
            const enc = (p) => p.split('/').map(encodeURIComponent).join('/');
            const linkOf = (web, commit, path, a, b) => !web ? '' : web.kind === 'gitlab' ? web.url + '/-/blob/' + commit + '/' + enc(path) + (a ? '#L' + a + '-' + b : '') : web.kind === 'bitbucket' ? web.url + '/src/' + commit + '/' + enc(path) + (a ? '#lines-' + a + ':' + b : '') : web.kind === 'gitea' ? web.url + '/src/commit/' + commit + '/' + enc(path) + (a ? '#L' + a + '-L' + b : '') : web.url + '/blob/' + commit + '/' + enc(path) + (a ? '#L' + a + '-L' + b : '');
            if (cmd === 'code-sync') {
                // Run in a checkout: send its tree. Names and ids only; no file's content leaves this machine.
                const { execFileSync } = await import('node:child_process');
                const dir = opt.repo || process.cwd();
                const g = (...a) => execFileSync('git', ['-C', dir, ...a], { encoding: 'utf8', maxBuffer: 1024 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] });
                const tryG = (...a) => { try { return g(...a).trim(); } catch { return ''; } };
                const root = tryG('rev-parse', '--show-toplevel');
                if (!root)
                    fail('run code-sync inside a git checkout, or name one with --repo DIR.');
                const here = tryG('symbolic-ref', '--short', 'HEAD');
                let heads = g('for-each-ref', '--format=%(refname:short)%00%(objectname)%00%(authorname)%00%(authordate:iso-strict)%00%(subject)', 'refs/heads').split('\n').filter(Boolean).map((l) => l.split('\0')).map(([name, sha, author, date, subject]) => ({ name, sha, author, date, subject }));
                if (opt.branch) {
                    const want = opt.branch.split(',').map((x) => x.trim()).filter(Boolean), missing = want.filter((w) => !heads.some((h) => h.name === w));
                    if (missing.length)
                        fail('no local branch named ' + missing.join(', ') + '.');
                    heads = heads.filter((h) => want.includes(h.name));
                }
                heads.sort((x, y) => (y.name === here) - (x.name === here));
                if (heads.length > 40)
                    fail('this checkout has ' + heads.length + ' local branches. Name the ones to send: --branch main,dev');
                if (!heads.length)
                    fail('this checkout has no commit yet.');
                const remote = tryG('remote').split('\n').includes('origin') ? 'origin' : tryG('remote').split('\n')[0] || '';
                const origin = remote ? tryG('remote', 'get-url', remote) : '';
                const names = g('for-each-ref', '--format=%(refname:short)', 'refs/heads').split('\n');
                const main = (remote && tryG('symbolic-ref', '--short', 'refs/remotes/' + remote + '/HEAD').replace(remote + '/', '')) || (names.includes('main') ? 'main' : names.includes('master') ? 'master' : here);
                let sent = 0, files = 0, skipped = 0, batch = [], size = 0, last;
                const flush = async (final) => {
                    if (batch.length)
                        last = await post('codetree', { ...S, origin, root, wsl: process.env.WSL_DISTRO_NAME || '', main, branches: batch, ...(final && opt.forget ? { gone: opt.forget.split(',') } : {}) }, signed.token), sent += batch.length, skipped += last.skipped || 0;
                    batch = [], size = 0;
                };
                for (const h of heads) {
                    const list = [];
                    for (const l of g('ls-tree', '-r', '-z', h.sha).split('\0')) {
                        const tab = l.indexOf('\t');
                        if (tab < 0)
                            continue;
                        const [, type, id] = l.slice(0, tab).split(/\s+/);
                        if (type === 'blob')
                            list.push([l.slice(tab + 1), id]);
                    }
                    const weight = list.reduce((n, f) => n + f[0].length + 60, 0);
                    if (batch.length && size + weight > 6e6)
                        await flush(false);
                    batch.push({ ...h, pushed: !!remote && tryG('rev-parse', '-q', '--verify', 'refs/remotes/' + remote + '/' + h.name) === h.sha, files: list });
                    size += weight, files += list.length;
                }
                await flush(true);
                st.codeOut = { json: { branches: sent, files, skipped, root, origin, main }, text: 'Sent the tree of ' + sent + (sent === 1 ? ' branch' : ' branches') + ' (' + heads.map((h) => h.name).join(', ') + '), ' + files + ' file names with their ids, from ' + root + ' to ' + st.title + '.\nNo file content was sent.' + (skipped ? '\n' + skipped + ' path(s) with control characters were left out.' : '') };
            }
            else if (cmd === 'code') {
                const got = await post('code', { ...S, branch: opt.branch, fresh: true }, signed.token);
                if (!got.connected)
                    fail('this stack has no tree yet. Its owner connects a repository in Menu › Git, or a machine with a checkout sends the tree: code-sync.');
                st.codeOut = { json: got, text: 'Code · ' + st.title + ' · ' + got.repo + (got.source === 'pushed' ? '\n  The tree was sent from a checkout by ' + got.sent.by + ' at ' + got.sent.at + ' UTC. Arch holds pointers, not files.' : '\n  The tree is read from the connected repository. Arch holds pointers, not files.') + (got.web ? '\n  Files open at ' + got.web.url : '') + (got.error ? '\n  (not refreshed: ' + got.error + ')' : '') + '\n\nBranches\n' + got.branches.map((b) => '  ' + (b.name === got.branch ? '* ' : '  ') + b.name + (b.main ? ' (main)' : '') + (b.stack ? ' (the stack)' : '') + ' · ' + short(b.sha) + (b.subject ? ' · ' + b.subject + ' · ' + b.author : '') + (b.state ? ' · ' + stateWords(b.state) : '')).join('\n') + '\n\n' + (got.source === 'pushed' ? 'Work is committed in the checkout; send the tree again after a commit (code-sync).\n' : (got.only ? 'Written work goes only to branches whose name starts with ' + got.only + '\n' : 'Written work goes to any branch.\n') + (got.host ? '' : 'CI and CD status is told by a GitHub connection; this one tells only pushed.\n')) + (got.unpinned?.length ? got.unpinned.length + ' spec line(s) with no pin (see code-pins).\n' : '') + '\nFiles on ' + got.branch + ' (' + got.files.length + ')\n' + got.files.map((f) => '  ' + f.path + (got.pins.some((p) => p.path === f.path) ? '  · pinned' : '')).join('\n') + ((got.plan || []).some((f) => !got.files.some((x) => x.path === f.path)) ? '\n\nPlanned, not written yet (the architecture\'s planned tree)\n' + got.plan.filter((f) => !got.files.some((x) => x.path === f.path)).map((f) => '  ' + f.path + (got.pins.some((p) => p.planned && p.path === f.path) ? '  · planned for ' + got.pins.filter((p) => p.planned && p.path === f.path).flatMap((p) => p.ids).join(' ') : '')).join('\n') : '') };
            }
            else if (cmd === 'code-file') {
                if (!more[0])
                    fail('give the file\'s path. See: code');
                const got = await post('codefile', { ...S, branch: opt.branch, path: more[0] }, signed.token);
                const mark = (n) => got.pins.filter((p) => n >= (p.now || p).start && n <= (p.now || p).end).map((p) => p.ids.join(' ') + (p.stale ? ' (stale)' : '')).join(', ');
                st.codeOut = { json: got, text: got.path + ' @ ' + short(got.commit) + '\n' + (got.sealed ? '  sealed: the expected outputs, the provenance and the stack\'s handlers. Only the server and the sealing key open it.' : got.binary ? '  not text (' + got.size + ' bytes)' : got.big ? '  too big to show (' + got.big + ' bytes)' : got.lines.map((l, i) => String(i + 1).padStart(5) + '  ' + l + (mark(i + 1) && got.pins.some((p) => (p.now || p).start === i + 1) ? '      ← ' + mark(i + 1) : '')).join('\n')) };
            }
            else if (cmd === 'code-pins') {
                const got = await post('codepins', { ...S, id: more[0] }, signed.token);
                st.codeOut = { json: got, text: (more[0] ? 'Code pinned to ' + more[0] : 'Code pins') + ' · ' + st.title + ' r' + got.rev + '\n' + (got.pins.length ? got.pins.map((p) => '\n' + p.id + ' · ' + (p.repo ? 'the repository ' + p.repo + ' · branch ' + p.branch + ' @ ' + short(p.commit) : p.planned ? p.path + ' · PLANNED, not written yet: a spec line pinned to it cannot pass' : p.path + (p.start ? ':' + p.start + '-' + p.end : ' · whole file') + ' @ ' + short(p.commit) + ' on ' + p.branch) + ' → ' + p.ids.join(' ') + ' · by ' + p.by + ' · ' + p.stamp + (p.stale ? (p.repo ? '\n  STALE: the branch ' + p.branch + ' is gone, or the stack reads another repository now.' : '\n  STALE: the file has changed on ' + p.branch + ' since these lines were pinned' + (p.start && got.web ? ', and the pinned lines are not all there as they were.' : '.')) : p.now ? '\n  The file has changed on ' + p.branch + '; these lines have not. They are at ' + p.now.start + '-' + p.now.end + ' there now.' : '') + (p.planned || p.repo ? '' : got.web ? '\n  ' + linkOf(got.web, p.commit, p.path, p.start, p.end) : got.local ? '\n  in the checkout at ' + got.local.root : '')).join('\n') : '  none') + (got.unpinned?.length ? '\n\nNo pin (' + got.unpinned.length + '): ' + got.unpinned.join(' ') + '\n  A spec line with no pin is often drift or invention: the owner rules on the prose. A pin is not required for a pass; a pass given to one of these is marked "no pin".' : '') };
            }
            else if (cmd === 'code-write') {
                const paths = opt.paths || [], from = opt.files || [];
                if (!opt.branch || !paths.length || paths.length !== from.length || !opt.label)
                    fail('code-write needs --branch B, one --path P for each --file F, and --label "what it does".');
                const files = paths.map((p, i) => {
                    try {
                        return { path: p, text: readFileSync(from[i], 'utf8') };
                    }
                    catch {
                        fail('cannot read ' + from[i]);
                    }
                });
                const got = await post('codewrite', { ...S, branch: opt.branch, files, message: opt.label }, signed.token);
                st.codeOut = { json: got, text: 'Committed ' + got.files.length + (got.files.length === 1 ? ' file' : ' files') + ' to ' + got.branch + ' as ' + short(got.commit) + '\n' + got.files.map((f) => '  ' + f).join('\n') };
            }
            else if (cmd === 'code-pin') {
                if (opt.git) {
                    // Build 42: a pin to git itself: the repository and a branch, no file.
                    if (!more.length || !opt.branch)
                        fail('code-pin --git needs the lines of the stack the repository serves, and --branch B. Example: code-pin --git E1.1 --branch main');
                    const got = await post('codepin', { ...S, rev: st.rev, repo: true, ids: more, branch: opt.branch }, signed.token);
                    st.codeOut = { json: { rev: got.rev, pin: got.pin }, text: 'Pinned the repository ' + got.pin.repo + ' · branch ' + got.pin.branch + ' @ ' + short(got.pin.commit) + ' → ' + got.pin.ids.join(' ') + ' as ' + got.pin.id + ' · r' + got.rev };
                }
                else {
                    const m = String(more[0] || '').match(/^(.+):(\d+)(?:-(\d+))?$/), ids = more.slice(1), whole = !m && !!more[0];
                    if (!more[0] || !ids.length || !opt.branch)
                        fail('code-pin needs <path>:<first>-<last> (or <path> alone for the whole file), the lines of the stack it serves, and --branch B. Example: code-pin src/main.js:10-24 E1.1 L3 --branch main');
                    const got = await post('codepin', whole ? { ...S, rev: st.rev, path: more[0], whole: true, ids, branch: opt.branch } : { ...S, rev: st.rev, path: m[1], start: Number(m[2]), end: Number(m[3] || m[2]), ids, branch: opt.branch }, signed.token);
                    st.codeOut = { json: { rev: got.rev, pin: got.pin }, text: 'Pinned ' + got.pin.path + (got.pin.start ? ':' + got.pin.start + '-' + got.pin.end : ' (whole file)') + ' @ ' + short(got.pin.commit) + ' → ' + got.pin.ids.join(' ') + ' as ' + got.pin.id + (got.over?.length ? ' · in place of ' + got.over.join(' ') + ' (stale)' : '') + ' · r' + got.rev };
                }
            }
            else if (cmd === 'code-unpin') {
                if (!more[0])
                    fail('give the pin, such as C3. See: code-pins');
                const got = await post('codeunpin', { ...S, rev: st.rev, pin: more[0].toUpperCase() }, signed.token);
                st.codeOut = { json: { rev: got.rev }, text: 'Removed the code pin ' + more[0].toUpperCase() + ' · r' + got.rev };
            }
            else
                fail('unknown command ' + cmd + '. See --help.');
        }
        else if (cmd === 'handlers' || cmd === 'handler' || cmd === 'handler-save') {
            const got = await post('handlers', { stack: chosen.id, server: base.origin }, signed.token);
            const named = (n) => got.list.find((h) => h.key === String(n).toLowerCase()) || got.list.find((h) => h.name.toLowerCase() === String(n).toLowerCase());
            st.handlers = got;
            if (cmd === 'handler') {
                if (!more[0])
                    fail('give the handler, by its short name. See: handlers');
                st.handler = named(more[0]);
                if (!st.handler)
                    fail('this login is not sent a handler called ' + more[0] + '. It can read: ' + (got.list.map((h) => h.key).join(', ') || 'none') + '.');
            }
            if (cmd === 'handler-save') {
                const name = more[0], had = name && named(name);
                if (!name)
                    fail('give the handler, by its short name. See: handlers');
                if (!got.can)
                    fail('your level cannot change handlers.');
                let sent;
                if (opt.reset || opt.remove) {
                    if (!had)
                        fail('no handler called ' + name + '.');
                    sent = { key: had.key, [opt.reset ? 'reset' : 'remove']: true };
                }
                else {
                    let text;
                    try {
                        text = readFileSync(opt.file ?? '', 'utf8');
                    }
                    catch {
                        fail(opt.file ? 'cannot read ' + opt.file + '.' : 'handler-save needs --file F with the handler\'s text (or --reset, or --remove).');
                    }
                    if (!had && !opt.level)
                        fail(name + ' is a new handler, so say which level it is for: --level <level>. The levels of this stack: ' + Object.keys(st.levels || {}).join(', ') + '.');
                    sent = had ? { key: had.key, text, ...(opt.level ? { level: opt.level } : {}), ...(opt.title ? { name: opt.title } : {}) } : { key: name.toLowerCase(), create: true, text, level: opt.level, name: opt.title || name + ' handler' };
                }
                st = await post('handlersave', { stack: chosen.id, rev: st.rev, ...sent }, signed.token);
                st.done = 'Handler ' + (had?.key || name.toLowerCase()) + ' · ' + (opt.reset ? 'back to the default' : opt.remove ? 'removed' : had ? 'changed' : 'added') + ' · now r' + st.rev;
            }
        }
        else {
            const id = more[0];
            if (!id)
                fail('give a line ID, such as E5.3.');
            if (cmd === 'verdict') {
                const v = String(more[1] || '').toLowerCase();
                if (!['pass', 'progress', 'fail', 'refused', 'clear'].includes(v))
                    fail('a verdict is pass, progress, fail or refused.');
                st = await post('verdict', { stack: chosen.id, rev: st.rev, id, verdict: v === 'clear' ? '' : v, met: opt.met, of: opt.of, word: opt.word }, signed.token);
                st.done = v === 'clear' ? 'Verdict cleared · ' + id : 'Verdict · ' + id + ' · ' + v + (opt.met !== undefined ? ' ' + opt.met + '/' + opt.of : '') + (st.nopin ? (st.nopin === 'whole' ? ' · NO LINES PINNED: only whole files are pinned to ' + id : ' · NO PIN: no work is pinned to ' + id) + '. The pass is given and marked for the owner; a spec line without a pin is often drift or invention.' : '');
            }
            else if (cmd === 'prov-tick') {
                // Build 42: tick an item, or an entry, closed; --open takes the tick away.
                const m = id.match(/^([LRBE][0-9.]+)#\d+$/);
                if (!m || (more[1] !== undefined && !/^\d+$/.test(more[1])))
                    fail('prov-tick needs an entry number and, for an entry with items, the item: prov-tick E1.2#4 2 (add --open to take the tick away).');
                st = await post('provtick', { stack: chosen.id, rev: st.rev, id: m[1], entry: id, item: more[1] === undefined ? null : Number(more[1]), on: !opt.open }, signed.token);
                const t = st.ticked;
                st.done = 'Provenance ' + t.entry + (t.item ? ' item ' + t.item : '') + (t.on ? ' · closed' : ' · open again') + (t.closed ? ' · the entry is closed' : ' · ' + t.left + ' of ' + t.of + (t.of === 1 ? ' still open' : ' items still open'));
            }
            else {
                if (!opt.what || !opt.why)
                    fail('prov needs --what "what happened" and --why "why".');
                st = await post('prov', { stack: chosen.id, rev: st.rev, id, what: opt.what, why: opt.why, needs: opt.needs || '', closes: opt.closes || '', dispute: !!opt.dispute, items: opt.items || [] }, signed.token);
                st.done = 'Provenance added · ' + st.entry + ' (keep this number to close it later)' + (opt.items?.length ? ' · ' + opt.items.length + (opt.items.length === 1 ? ' item, ticked closed with: prov-tick ' + st.entry + ' 1' : ' items (1 to ' + opt.items.length + '), each ticked closed by itself: prov-tick ' + st.entry + ' <item>') : '') + (opt.closes ? ' · closes ' + opt.closes : '') + (opt.dispute ? ' · the verdict is disputed and goes to the owner' : '');
            }
        }
    }
    await post('logout', {}, signed.token);
    return {
        vault: { title: st.title, locked: st.locked, ticks: st.ticks },
        session: { u: { name: st.name, scope: st.locked ? '' : st.scope, role: st.role, owner: st.owner }, hkey: st.sees ? true : null },
        stack: { rev: { rev: st.rev, stamp: st.stamp, author: st.author }, rows: st.rows, shelf: st.shelf, expect: st.sees ? st.expect || {} : null },
        history: st.history,
        hash: st.hash,
        done: st.done,
        levels: st.levels,
        handlers: st.handlers,
        handler: st.handler,
        wrote: st.wrote,
        code: st.codeOut,
    };
}
let vault, session, stack, history, done, sentLevels, hash, handlers, handler, wrote, code;
if (online) {
    ({ vault, session, stack, history, done, levels: sentLevels, hash, handlers, handler, wrote, code } = await openRemote(file));
    stack.levels = sentLevels;
}
else if (plain) {
    // Level and contents are whatever the file was exported with: a judge reader carries expected outputs.
    vault = { title: plain.title, locked: false, ticks: {} };
    session = { u: { name: 'reader file', scope: '', role: plain.level === 'judge' ? 'judge' : 'builder', owner: false }, hkey: plain.expect ? true : null };
    stack = { rev: { rev: plain.rev, stamp: plain.stamp || plain.exported || '', author: '' }, rows: plain.rows.map((x) => ({ note: '', review: '', src: '', ...x })), shelf: [], expect: plain.expect || null };
}
else {
    vault = local;
    session = await signIn(vault, opt.user, password);
    stack = await readStack(vault, session);
}
const { rows, expect } = stack, title = vault.title || 'Stack';
const by = new Map(rows.map((r) => [r.id, r]));
const off = new Map(stack.shelf.flatMap((s) => s.rows.map((r) => [r.id, s.name])));
const role = session.u.role || (session.u.owner ? 'owner' : 'builder');
const mode = [...order].map((k) => 4 + (session.u.scope.includes(k) ? 2 : 0) + (k === 'E' && session.hkey ? 1 : 0)).join('');
const spec = rows.filter((r) => r.id[0] === 'E');
const need = (id) => {
    if (!id)
        fail('give a line ID, such as E5.3.');
    const r = by.get(id) || by.get(id.toUpperCase());
    if (!r)
        fail(off.has(id) ? id + ' is in an unloaded file · ' + off.get(id) : 'no line ' + id + ' in this stack.');
    return r;
};
const wording = (id) => by.get(id)?.text ?? (off.has(id) ? '(in an unloaded file · ' + off.get(id) + ')' : '(missing)');
const out = (text, json) => console.log(opt.json ? JSON.stringify(json, null, 1) : text);
const indent = (s) => s.split('\n').map((l) => '  ' + l).join('\n');

const verdictLine = (v) => v.v + (v.of !== undefined ? ' ' + (v.prev?.of !== undefined ? v.prev.met + '/' + v.prev.of + ' -> ' : '') + v.met + '/' + v.of + ' statements met' : '') + (v.word ? ' · ' + v.word + ' on the builder\'s word' : '') + (v.stale ? ' · STALE: the line changed since, rejudge it first' : '') + (v.disputed ? ' · DISPUTED by ' + v.disputed.by + ', with the owner' : '') + (v.by ? ' · by ' + v.by + (v.level ? ' (' + v.level + ')' : '') + ' on r' + v.rev + ' · ' + v.stamp + ' UTC' : '');
// What each level may do with the two judging cells and the history (the server enforces it).
const cells = { owner: ['write', 'read, and add on every file', 'yes'], arch: ['read', 'read', 'no'], judge: ['write, on spec lines', 'add on spec lines, never read', 'no'], audit: ['read', 'add on every file, never read', 'yes'], builder: ['read', 'read', 'no'] };
// Provenance entries are numbered (E1.2#4); a later entry can close earlier ones on its line.
function provText(prov) {
    const lines = String(prov).split('\n').filter(Boolean), shut = new Map();
    for (const t of lines) {
        const id = (t.match(/^\[([LRBE][0-9.]+#\d+) · /) || [])[1];
        for (const c of ((t.match(/ · CLOSES: ([^·]+?)(?: · |$)/) || [])[1] || '').split(/[\s,]+/).filter(Boolean))
            shut.set(c, id);
    }
    // Build 42: an entry may carry items, each with a box ([ ] open, [x …] closed), and a whole entry may be
    // ticked closed (· CLOSED:) or opened again after a later entry closed it (· REOPENED:).
    return lines.map((t) => {
        const id = (t.match(/^\[([LRBE][0-9.]+#\d+) · /) || [])[1];
        const again = / · REOPENED: [^\n]*$/.test(t), ticked = / · CLOSED: [^\n]*$/.test(t);
        const boxes = [...t.matchAll(/ · ITEM \d+ \[( |x)[^\]]*\]: /g)], open = boxes.filter((b) => b[1] === ' ').length;
        const word = shut.has(id) && !again ? '(closed by ' + shut.get(id) + ') ' : ticked ? '(closed) ' : boxes.length ? (open ? '(' + open + ' of ' + boxes.length + ' items open) ' : '(closed: every item ticked) ') : '';
        return word + t;
    }).join('\n');
}
// One block, as a builder or a judge should receive it.
function block(r) {
    const pins = r.pins.map((p) => ({ id: p.id, text: wording(p.id), ...(p.quote ? { passage: p.quote } : {}), ...(p.stale ? { changed: true } : {}) }));
    const hydration = (r.hyd || []).map((h) => ({ id: h.id, text: wording(h.id) }));
    const json = { id: r.id, file: words[order.indexOf(r.id[0])], text: r.text, pins, hydration };
    if (r.note)
        json.context = r.note;
    if (r.payload)
        json.content = r.payload;
    if (expect && r.id[0] === 'E')
        json.expected = expect[r.id] || '';
    if (r.verdict)
        json.verdict = r.verdict;
    if (r.prov)
        json.provenance = r.prov;
    let text = r.id + ' · ' + json.file + ' · ' + title + ' r' + stack.rev.rev + '\n' + r.text + '\n';
    if (r.payload)
        text += '\n```\n' + r.payload + '\n```\n';
    if (r.note)
        text += '\nContext\n' + indent(r.note) + '\n';
    const up = words[order.indexOf(r.id[0]) - 1];
    if (up)
        text += '\nPins · up to ' + up + '\n' + (pins.length ? pins.map((p) => '  ' + p.id + (p.changed ? ' (source changed, recheck)' : '') + '  ' + p.text + (p.passage ? '\n      passage: “' + p.passage + '”' : '')).join('\n') : '  none') + '\n';
    if (r.id[0] === 'E')
        text += '\nHydration\n' + (hydration.length ? hydration.map((h) => '  ' + h.id + '  ' + h.text).join('\n') : '  none') + '\n';
    if (expect && r.id[0] === 'E')
        text += '\nExpected output · hidden from builders\n' + (expect[r.id] ? indent(expect[r.id]) : '  none written') + '\n';
    if (r.verdict)
        text += '\nVerdict\n  ' + verdictLine(r.verdict) + '\n';
    if (r.prov)
        text += '\nProvenance · what happened, what was tried and why\n' + indent(provText(r.prov)) + '\n';
    return { text, json };
}
function markdown(k) {
    const back = new Map();
    for (const r of rows)
        for (const p of r.pins)
            back.set(p.id, (back.get(p.id) || []).concat(r.id));
    return ('# ' + title + ' · ' + words[order.indexOf(k)] + ' · r' + stack.rev.rev + '\n\n' +
        rows.filter((r) => r.id[0] === k).map((r) => [
            r.id + ' ' + r.text + (r.pins.length ? '  ← ' + r.pins.map((p) => p.id).join(' ') : ''),
            r.hyd ? 'Hydration · ' + r.hyd.map((h) => h.id).join(' ') : '',
            r.note ? 'Context · ' + r.note : '',
            r.payload ? '```\n' + r.payload + '\n```' : '',
            r.verdict ? 'Verdict · ' + verdictLine(r.verdict) : '',
            r.prov ? 'Provenance\n' + provText(r.prov) : '',
            back.has(r.id) ? '→ ' + back.get(r.id).join(' ') : '',
        ].filter(Boolean).join('\n')).join('\n\n') + '\n');
}

function levelCells() {
    const l = stack.levels?.[session.u.owner ? 'owner' : role];
    if (!l)
        return cells[role] || cells.builder;
    const files = (s) => [...s].map((k) => words[order.indexOf(k)]).join(', ');
    return [l.verdict === 'write' ? 'write' : l.verdict, (l.readProv ? 'read' : 'never read') + (l.writeProv ? ', add on ' + files(l.writeProv) : ''), l.history ? 'yes' : 'no'];
}
if (cmd === 'verdicts') {
    const sec = new Map();
    for (const r of spec) {
        const k = r.id.split('.')[0], s = sec.get(k) || { lines: 0, pass: 0, progress: 0, fail: 0, refused: 0, none: 0, stale: 0, disputed: 0, met: 0, of: 0 };
        s.lines++;
        if (!r.verdict)
            s.none++;
        else {
            s[r.verdict.v] = (s[r.verdict.v] || 0) + 1;
            s.stale += r.verdict.stale ? 1 : 0;
            s.disputed += r.verdict.disputed ? 1 : 0;
            if (r.verdict.of !== undefined) {
                s.met += r.verdict.met;
                s.of += r.verdict.of;
            }
        }
        sec.set(k, s);
    }
    const rowsOut = [...sec].map(([k, s]) => ({ section: k, ...s }));
    out('Verdicts by section · ' + title + ' r' + stack.rev.rev + '\n' + rowsOut.map((s) => '  ' + s.section.padEnd(6) + ' ' + s.lines + ' lines · pass ' + s.pass + ' · progress ' + s.progress + ' · fail ' + s.fail + ' · refused ' + s.refused + ' · none ' + s.none + (s.stale ? ' · stale ' + s.stale : '') + (s.disputed ? ' · disputed ' + s.disputed : '') + (s.of ? ' · met ' + s.met + '/' + s.of : '')).join('\n'), rowsOut);
}
else if (cmd === 'verdict' || cmd === 'prov' || cmd === 'prov-tick') {
    const r = by.get(more[0]);
    out(done + ' · now r' + stack.rev.rev + (r?.verdict ? '\nVerdict ' + r.id + ' · ' + verdictLine(r.verdict) : ''), { done, rev: stack.rev.rev, id: more[0], verdict: r?.verdict || null });
}
else if (cmd === 'save' || cmd === 'batch') {
    out(done, { done: done.split('\n')[0], ...wrote });
}
else if (code)
    out(code.text, code.json);
else if (cmd === 'handlers') {
    const rowsOut = handlers.list.map((h) => ({ name: h.key, title: h.name, level: h.level, state: !h.builtin ? 'added by this stack' : h.own ? 'changed by this stack' : 'as Arch comes', characters: h.text.length }));
    out('Handlers · ' + title + ' r' + stack.rev.rev + (handlers.can ? ' · your level reads and changes all of them' : ' · your level is sent its own') + '\n' + (rowsOut.map((h) => '  ' + h.name.padEnd(12) + ' ' + h.title + ' · for the level ' + h.level + ' · ' + h.state + ' · ' + h.characters + ' characters').join('\n') || '  none for your level in this stack') + '\nPrint one with: handler <name>', rowsOut);
}
else if (cmd === 'handler') {
    const text = opt.raw ? handler.text : handler.filled;
    if (opt.out) {
        writeFileSync(opt.out, text);
        out('Wrote the ' + handler.name + (opt.raw ? ' as it is kept' : '') + ' to ' + opt.out, { name: handler.key, file: opt.out });
    }
    else
        out(text, { name: handler.key, title: handler.name, level: handler.level, builtin: handler.builtin, changed: handler.own, text });
}
else if (cmd === 'handler-save') {
    out(done, { done, rev: stack.rev.rev });
}
else if (cmd === 'hash') {
    out(done ? done : 'Hash session · v' + hash.ver + (hash.by ? ' · saved by ' + hash.by + ' at ' + hash.at + ' UTC' : ' · empty') + (hash.note ? ' · ' + hash.note : '') + '\n' + hash.text, { ver: hash.ver, by: hash.by, at: hash.at, note: hash.note, text: hash.text });
}
else if (cmd === 'history') {
    out(history.map((x) => 'r' + x.rev + ' · ' + x.stamp + ' UTC · ' + x.author + ' · ' + x.action).join('\n') + '\nRead one with --rev N.', history);
}
else if (cmd === 'info') {
    const counts = Object.fromEntries([...order].map((k, i) => [words[i], rows.filter((r) => r.id[0] === k).length]));
    const json = { stack: title, rev: stack.rev.rev, saved: stack.rev.stamp + ' UTC', by: stack.rev.author, login: session.u.name, level: stack.levels?.[role]?.name || levels[role] || role, mode, edits: [...session.u.scope].map((k) => words[order.indexOf(k)]), seesExpected: !!session.hkey, locked: !!vault.locked, lines: counts, unloaded: stack.shelf.map((s) => s.name) };
    out(`${title} · r${json.rev} · saved ${json.saved} by ${json.by}${json.locked ? ' · locked' : ''}
Login ${json.login} · ${json.level} · mode ${mode}
  edits in the editor: ${json.edits.join(', ') || 'nothing'}
  expected outputs: ${json.seesExpected ? 'visible' : 'not available to this login'}
  verdicts: ${levelCells()[0]} · provenance: ${levelCells()[1]} · history: ${levelCells()[2]}
Lines · ${Object.entries(counts).map(([k, n]) => k + ' ' + n).join(' · ')}${json.unloaded.length ? '\nUnloaded · ' + json.unloaded.join(', ') : ''}`, json);
}
else if (cmd === 'first' || cmd === 'next') {
    let r;
    if (cmd === 'first')
        r = spec[0];
    else {
        const here = need(more[0]);
        if (here.id[0] !== 'E')
            fail('next follows the spec. Give a spec line ID.');
        r = spec[spec.indexOf(here) + 1];
        if (!r) {
            out(here.id + ' is the last spec line. The build sheet ends here.', { after: here.id, end: true });
            process.exit(0);
        }
    }
    if (!r)
        fail('the spec has no lines yet.');
    const b = block(r);
    out(b.text + '\nLine ' + (spec.indexOf(r) + 1) + ' of ' + spec.length, { ...b.json, position: spec.indexOf(r) + 1, of: spec.length });
}
else if (cmd === 'line') {
    const b = block(need(more[0]));
    out(b.text, b.json);
}
else if (cmd === 'trail') {
    const start = need(more[0]), steps = [], seen = new Set();
    (function climb(r, depth) {
        if (seen.has(r.id))
            return;
        seen.add(r.id);
        steps.push({ depth, id: r.id, file: words[order.indexOf(r.id[0])], text: r.text });
        for (const p of r.pins)
            if (by.has(p.id))
                climb(by.get(p.id), depth + 1);
            else
                steps.push({ depth: depth + 1, id: p.id, file: words[order.indexOf(p.id[0])], text: wording(p.id) });
    })(start, 0);
    out('Roll-up from ' + start.id + ' · read down this list only as far as the gap needs\n\n' + steps.map((s) => '  '.repeat(s.depth) + s.id + ' · ' + s.file + '\n' + '  '.repeat(s.depth) + '  ' + s.text).join('\n'), { from: start.id, steps });
}
else if (cmd === 'list') {
    const k = (more[0] || '').toUpperCase();
    if (k && (k.length !== 1 || !order.includes(k)))
        fail('list takes L, R, B or E.');
    const chosen = rows.filter((r) => !k || r.id[0] === k);
    out(chosen.map((r) => r.id + '  ' + r.text).join('\n'), chosen.map((r) => ({ id: r.id, text: r.text })));
}
else if (cmd === 'find') {
    const parts = more.join(' ').toLowerCase().split(/\s+/).filter(Boolean);
    if (!parts.length)
        fail('give the words to find.');
    const hits = rows.filter((r) => {
        const hay = (r.id + ' ' + r.text + ' ' + (r.note || '') + ' ' + ((expect && expect[r.id]) || '')).toLowerCase();
        return parts.every((p) => hay.includes(p));
    });
    out(hits.length ? hits.map((r) => r.id + '  ' + r.text).join('\n') : 'No line holds all of: ' + parts.join(' '), hits.map((r) => ({ id: r.id, text: r.text })));
}
else if (cmd === 'export') {
    const dir = more[0];
    if (!dir)
        fail('give a folder to write into.');
    mkdirSync(dir, { recursive: true });
    const text = {}, written = [];
    const lines = spec.map((r) => {
        const pins = r.pins.map((p) => p.id), hydration = (r.hyd || []).map((h) => h.id);
        for (const id of pins.concat(hydration))
            if (by.has(id))
                text[id] = by.get(id).text;
        return { id: r.id, text: r.text, pins, hydration };
    });
    const put = (name, body) => {
        writeFileSync(join(dir, name), body);
        written.push(name);
    };
    for (const [i, k] of [...order].entries())
        put(words[i] + '.md', markdown(k));
    put('hydration.json', JSON.stringify({ stack: title, rev: stack.rev.rev, lines, text }, null, 1));
    if (expect)
        put('expected.json', JSON.stringify(expect, null, 1));
    out('Wrote ' + written.join(', ') + ' to ' + dir + (expect ? '\nexpected.json holds the expected outputs. Keep it away from builders.' : ''), { dir, files: written });
}
else if (cmd === 'dump') {
    if (online)
        fail('dump reads a file. On a server, the owner uses Download backup in the menu.');
    if (!session.u.owner)
        fail('only the owner can dump a stack.');
    console.log(JSON.stringify({ arch: 'dump', title, rev: stack.rev.rev, rows, shelf: stack.shelf, expect: expect || {}, ticks: vault.ticks || {}, ratified: stack.ratified || {}, guide: stack.guide || {} }));
}
else
    fail('unknown command ' + cmd + '. Try --help.');
