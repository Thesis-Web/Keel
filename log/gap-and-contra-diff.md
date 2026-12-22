# Gap and contra-diff log

The gap and contra-diff log of the build of Keel (E2.11). A builder writes in it a gap it met, or a place where what it built differs from its line. Each entry names the block, the line, and whether the line spoke (BOT WORDS of the builder: what was built and why) or was silent (the point is put to the architect or the owner, and that part is not built until they rule).

## Block 9 · builder · 2026-12-21

### E2.10 · held: a locked test reads the Arch reader as code from outside the repo

E2.10 copies arch-read.mjs as Arch gives it, unchanged (the file of Arch build 43, md5 bfca6f1da1c00f1457ac510f4def087f). The locked turn test tests/turn/E1.2.test.ts, lines 55 to 70 ("no code is taken from outside the repo"), finds imports with the pattern `(from|import|require) "…"` over every .mjs in git. In arch-read.mjs it reads two texts as imports: `' from ' + root + '` (line 565) and `' from ' + start.id + '` (line 916), and fails. The copy cannot be both unchanged and green under that test. Not built: the copy and the leaving of arch-reader/ out of ESLint and Prettier wait on a ruling. Put to the architect and the owner: change the test with the owner's TEST_CHANGES_ALLOWED (leave arch-reader/ out of its scan), or take a build of the file from Arch whose text holds no such words, or another way.

### E2.5 and E1.6 · contra-diff: deploy/ship.sh copies the page

E2.5 moves the page into app/page/index.html, which app/server.ts reads. `deploy/ship.sh release` copied package.json, dist/app/ and dist/commit only, so a release on the droplet would have had no page and the web app would not start. E1.6 has it copy "what the web app needs to run", so it now copies app/page/index.html too (BOT WORDS). E1.6's pins on deploy/ship.sh go stale; the judge sees the release live.

### E2.5 · silent: what the script of the page does

E2.5 asks for the page with "its styles and its script inside it". The styles carry the feel of ExNulla and Arch (B2.2: the dark ground and the accent of Arch). No line of block 9 says what the script does: the buttons and the shortcuts of B2.2 are lines of section 7. The page holds a script element with one comment line that says what it is, and nothing that runs. Put to the architect: whether that stands until section 7.

### E2.1 · no code of its own

The seven folders and the empty files of the planned tree came into git with the pin-test commit 44ee52b, before the lock. E2.1 is named in the commit of this log, when every file of section 2 but E2.10's holds what its line asks.

### Outside block 9 · noted, not changed

- E2.1, silent on this point (by the builder's reading of block 10: the Status of README.md speaks of the files of the tree that E2.1 lays out, and README.md pins its lines 12-20 to E2.1; no line names its Status): README.md says under Status that every file but README.md and LICENSE is empty. That is no longer so; README.md is named by no line of block 9.
- handlers/arch/ holds the four empty files of the Arch handlers from the pin-test commit. E2.1 names the folder; the copy of the four documents is E7.23's, not a line of block 9.

### E2.10 · ruled (a), built

The architect ruled for the owner (L411, A9), relayed by orch 2: one commit that changes only tests/turn/E1.2.test.ts, whose scan leaves out the files under arch-reader/ (ca072086e10979bd5fd9fc38b721b09cfe4c26a66720e5dd94e04cb06e9162aa), then the copy in a commit of its own (ab48eb10a7e063a8a608a8695cef23a8ffa66d0bf54ff8d518d94c00a4999752), byte for byte the file of Arch build 43, sha256 9001498ad91d5f3d70f75c5909d1e6081f14d2c3f97f4a8be4236aa1c5f09b60, the same as arch-reader-app at fb56f28. The page script of E2.5 and the change of deploy/ship.sh under E1.6 stand, by the same ruling.

### E3.2 · spoken by Arch: the rules of a name and of a password

E3.2 makes the login "very similar to the login that is in Arch already". The script account takes the rules of Arch build 43 (server.js, lines 95-96): a name of 1 to 48 letters, digits, periods, hyphens or underscores, and a password of 12 to 256 characters, the first line of the pass file. The salt is 16 bytes and the hash 32, both in base64, as Arch writes them; the cost is Node's default (r397). accounts.json and settings.json are written whole to a file of their own first, mode 600, in a folder of mode 700, as Arch writes its files (BOT WORDS).

### E3.2 · silent: the cases the two forms of the script do not name

The line names two forms: `<name> --pass-file <file>` makes the account of a person or sets its password again, and with `--under <account> --level <level>` it makes an agent. The script does nothing, and says why, where the line does not say what to do: the first form on the name of an agent; the second form on a name that is a sign-in already (setting the password of an agent again is not said); the second form under a name that is not the account of a person; a level that is not a level of the flow in force of that account; one of --under and --level without the other. Setting a password again leaves off as it was. Nothing puts a person under a user: no form of the script does it, and the line says only that it is done by the account that person has already. Put to the architect: which of these the script should do.

### E3.11 · the fields of LocalSettings

r397 leaves the names of the fields open. They are url, user, passFile, creds, handlers, headless, systemd, pin and pinBack (BOT WORDS): not the names of the settings themselves, since the locked section test of section 3 (tests/section/3.test.ts) refuses the name of the setting of the creds file in any file of app/. url and handlers are strings, since each has a value of its own when it is not given; systemd is yes, no or auto; the six that have none may be left out (`?`). Put to the architect: whether that stands for section 5.

### E3.13 and E3.3 · the starting table in app/settings.ts

E3.13 says "no code names a level but owner", and E3.3 "no code holds a list of roles"; E3.14 has an account start, from the moment the script makes it, with the flow typical and its seven levels. The starting flow is written once, as data, in app/settings.ts, and copied into the settings.json of each account, where it is the account's own; no code reads a level by its name but owner, which accounts.ts gives the person of an account (BOT WORDS). Put to the architect: whether the starting rows may stand in app/settings.ts, or go in a file of data of their own, which no line names.

### E3.14 · silent: the starting values of the creds of a thing, the git setup and machine

The line gives the things (keel, arch, git, live-host) but not their starting creds, gives the remote and the branch of the git setup but not their starting values, and gives the field machine of a flow but not what typical starts with. They start empty: creds "", remote "" and branch "" (BOT WORDS: nothing given, nothing set). Put to the architect: whether the orch's machine entry and its settings (block 8 reading 2) should start filled. Brought up to date in block 10: machine starts filled, with the entry of every role of app/typical.json, on (E5.7: "in the first flow the entry of every role is on"); and filled() in app/settings.ts fills the machine of an existing typical flow that holds no entries with those of app/typical.json, on every read of the settings of an account, for an account made before as well. Ruled: filled() stands (his parked E3.14 ruling B31).

### E3.14, E3.15 and E3.4 · held for the routes

Keel enforces a permission where it holds the door, and the sheets are held in memory until they are committed: the doors (the login, the thing route, the routes of the sheet) are lines of sections 4 and 6, and nothing of the enforcement or of the store of sheets is built in block 9. The array of E3.4 is in app/router.ts; the router code that carries a saying is not a line of block 9.

### E3.4 · the comment line of app/router.ts

E3.4 puts the array "in the place of its comment line". The comment line of E2.4, which says what the file holds, stays as the first line of the file, and the array is under it (BOT WORDS: the file still holds what that line says). Put to the architect: whether the line should go.

### E3.13 · ruled: the starting flow in a data file of its own

The architect ruled for the owner (L411), relayed by orch 1: the starting flow typical goes to a data file that app/settings.ts reads, in the release ship.sh makes. It is app/typical.json, the same data as before, field for field. app/settings.ts reads it from dist/app/ as ../../app/typical.json and names no level and holds no list of roles (E3.3, E3.13); the texts arch left in it are the thing arch and the app arch of the manifold. `deploy/ship.sh release` copies app/typical.json with the page; E1.6's pins on deploy/ship.sh go stale again.

### E3.4 · ruled: the comment line of E2.4 goes

The architect ruled for the owner (L411), relayed by orch 1: E2.4's comment line goes from app/router.ts, and the array takes its place. The file now begins with the comment of the array, which says what the file holds, so the turn test of E2.4 (which asks the file to begin with a comment line that says what it holds) stays as it is.

### E3.2 · ruled: the first form on the name of an agent

The architect ruled for the owner (L411, 1a = (A)), relayed by orch 1: `npm run account -- <name> --pass-file <file>` on the name of an agent sets that agent's password again and nothing else; its account, level and off stay as they were, and it gets no settings. The case came first into the turn test of E3.2 by a commit of its own (ef9a8801ab939ebfc90fe94968f0380fc8bc9766338b777b50a27bc0c084ebca), let in by TEST_CHANGES_ALLOWED. The other cases stand as built: the second form on a name already signed in does nothing and now points to the first form for a new password; --under a name that is not the account of a person, a level not in that account's flow in force, and one of --under and --level without the other, do nothing, with exit code 1.

## Block 10 · builder · 2026-12-21

The twelve places where the lines of block 10 are silent on a point the code had to answer, put to the architect in the builder's report (S1 to S12). The architect ruled for the owner (L409, L411), relayed by orch 2 at 21:08 UTC: each stands as built, as the builder's BOT WORDS.

### E5.8 and E4.18 · silent: the reply to pin and pinback holds ok twice

E5.8 has the part reply "ok true with ok, true on exit 0, and output"; the reply of E4.2 is ok true or ok false, and one key of JSON cannot hold both. Built: where the part ran KEEL_PIN or KEEL_PIN_BACK, it replies `{ ok: <exit 0>, output }`; where it could not, `{ ok: false, error }`, as without KEEL_PIN. The web app answers 200 with `{ ok, output }` where the reply holds output, and 502 with the error text where it does not. Ruled: kept.

### E4.7, E4.9 and E4.18 · silent: a reply of the machine with ok false

tokens, build/stop with now true, pin and pin-back do not say what a reply with ok false gives. Built: 502 with the error text of the reply, as E4.2, E4.3, E4.8 and E4.17 have it. Ruled: kept.

### E4.3, E4.4, E4.7, E4.17 and E4.18 · silent: no machine connected

worker/kill, workers, tokens, sheet/commit, git/push, git/pin and git/pin-back do not say what they answer with no machine connected under the account. Built: 409 with "No machine is connected. Start the part of Keel on the machine first.", the text of E4.2 and E4.8. At login (E4.14) and for a nudge to a worker (E4.5), no machine means no living worker. Ruled: kept.

### E4.1, E4.15, E4.17, E4.19, E5.1 and E5.8 · silent: texts and answers no line gives

An unmade path under /keel/api/ answers 404 "Not found." (E2.3 by E4.1), and a failure in a route 500 with its message. logout, local/reply, tokens and the settings routes that save answer 200 with `{ "ok": true }`. 400: "Send name, kind and level.", "Send the password of the agent.", "Send name and off.", "Send a flow.", "Send name and creds.", "Send remote and branch.", "Send block.", "Send turn.", "Send a sheet.", "use is own or plugged.", "app is arch or helm." 404: "No seam named <seam>.", "No flow named <name>.", "No sheet of that turn.", "No sheet yet.", "No sign-in named <name> under your account." The part: "Set KEEL_PIN_BACK to the command that moves the pin back." and "Set KEEL_SYSTEMD to yes, no or auto." A name or a password of an agent made in settings is held to the rules of the script account (E3.2). Ruled: kept.

### E4.15 · silent: the user's own sign-in

Built: the user's own sign-in cannot be put under an account (409 "The name <name> is taken.") nor cancelled (404), so that no user shuts their own account out. Ruled: kept.

### E4.16 · silent: the owner asks for the creds of a thing

The permissions of a flow are keyed by role, and owner is not a role: its permission is neither yes, read, write nor no. Built: refused with 403 "Your level may not use <name>." Ruled: kept.

### E4.17 and E4.14 · silent: a person at a level

A person put under the account at a level ticks with by the word user, as its from is user (E4.5); worker sent at the login of a person is not taken, since only an agent is spun up. Ruled: kept.

### E5.1 and E4.1 · silent: the web app cannot be reached

After it has connected once, the part opens the stream again at once whenever it ends or cannot be opened: E0.8 puts nothing on a clock, so there is no pause, and a long outage spins. Two parts of one account end each other's stream for ever, by E4.1 and E5.1 together. Ruled: kept; the judge notes what it sees live.

E5.1, in block 10: before the first connection, any answer other than the web app's 200 or its own refusal exits 1 with what came back (a 502 page of a front, or no answer at all): the user is at the terminal. Ruling 6 speaks of a stream that ended, which needs an open stream; after the first connection such an answer is a stream that ended, and the part opens it again. Ruled: kept (the architect's ruling N2).

### E5.6 · silent: where the copies of the handlers are

Built: in $XDG_STATE_HOME, or ~/.local/state, under keel/<the folder name of repo>. "Outside every git repo" is not checked, since E5.8 lets the part run no other git command; two repos with one folder name share their copies. Ruled: kept.

### E5.4 · silent: what is removed of a dead worker

The line names the prompt file. Ruled in block 10 (ruling 4 and the architect's ruling b, E3.9, L141): the worker's own folder goes, with its files, the prompt file, the settings file and, under systemd, the file of its environment, when the worker is killed (kill, killall, build/stop) and when it is found dead.

### E5.7 · silent: a role with no entry in machine

Built: a start whose role has no entry in machine is treated as off: no settings file, and nothing in the place of {settings}. Ruled: kept.

Ruled changed, 2026-12-22 (block 10, third try; the ruling of B42 for the owner, L409, L411): fail closed (E5.7: "The default is on", "what a role is not given is refused"; L338). A start whose role has no entry in machine is now refused with "The role <role> has no machine settings. Give it its entry in the settings of Keel, on or off." (local/headless.ts:90-96), so worker/start answers 502 and names the role, as in the {settings} case; an entry that is there and off still writes no file.

### E5.2 · silent until section 6: {model} in KEEL_HEADLESS

{model} is left as written: putting the model of a role into the command is the line of section 6. A start live before it passes "--model {model}" through as it is. Ruled: kept.

## Block 10, second try · builder · 2026-12-21

Five points the judge noted at its close of block 10 that no entry named. The architect ruled for the owner (L409, L411), relayed by orch 1 at 23:5x UTC: all five stand as built, each with one entry here naming its line.

### E5.6 and E5.7 · silent: the event begin carries machine

No line names machine on the event begin. Built: build/start sends the machine the event begin with the entry of the role orch in machine of the flow in force (app/api.ts:414), as start carries the entry of its role (E5.7), and the part starts the first orch with it (local/main.ts:183): E5.6 starts the first orch as any headless is started, and E5.7 gives every headless its settings. Ruled: kept.

### E3.14 and E5.7 · silent: filled() fills an empty machine of the flow typical

No line says how the flow typical of an account made before E5.7 comes to hold the starting entries of machine. Built: filled() in app/settings.ts gives a flow named typical whose machine holds no entries the entries of app/typical.json, on every read of the settings of an account; a flow whose machine holds entries keeps them as they are. Ruled: stands (his parked E3.14 ruling B31; E5.7: "in the first flow the entry of every role is on"). The E3.14 entry of block 9 above says so now.

### E3.13 · spoke: "orch" as a value at app/api.ts:429, app/api.ts:923 and local/main.ts:183

Each is a value its own line orders: build/stop with now false puts a Saying to the role orch (E4.9); a caught login is told to the role orch (E4.14); the first orch is started with role orch and handler orch (E5.6). None is in a condition, a type or a switch, and E3.13 is judged by its test, which passes. Ruled: kept.

### E3.11 · ruled in block 9: a headless program name in the locked tests

tests/section/5.test.ts and tests/section/6.test.ts hold a headless program name, model IDs and its flags as test data; app/, local/, mcp/, app/typical.json, handlers/, package.json and README.md hold none. Ruled in block 9 (E3.11 against E6.8): the locked tests are test data. Kept.

### E3.4 · spoke: the array waits of app/router.ts

app/router.ts:33 holds waits, the requests held open by E4.6. It is not exported, holds no saying and is kept in memory only: the router's runtime state that E2.4 puts in that file, not a second store of sayings. Ruled: E3.4 passes. Kept.

### E5.7 and E3.14 · silent: the stored machine entries of an account

The starting texts of app/typical.json changed in block 10 (the deny lists of E5.7). No line says what becomes of the entries an account already stores in its settings.json. Built: they are left as they are, as the user's data (E5.7: the user can switch or adjust them, role by role; E3.14). An account whose flow typical holds no machine entries gets the new texts through filled(), at read, without writing. Ruled: kept (the architect's ruling c).

## Block 12 · builder · 2026-12-22

### E7.2 · spoke, and the MCP docs differ: the package @modelcontextprotocol/sdk

E7.2 names the npm package @modelcontextprotocol/sdk, and the locked test tests/turn/E7.2.test.ts asserts it. Checked at code time (07:5x UTC 12-22, the registry's README of the package, homepage modelcontextprotocol.io): @modelcontextprotocol/sdk is now "v1.x of the MCP TypeScript SDK, the maintenance line", latest 1.32.3; v2 is "the current stable release" (since 2026-07-27), published as @modelcontextprotocol/server 2.6.0 and its client package, and it alone has the 2026-07-28 MCP spec; v1.x gets bug fixes and security updates for at least six months after 2026-07-27. Built: the package the line names, at ^1.32.3, in dependencies. The SDK's own README asks for zod beside it: zod is not added to package.json (no line names it). So the adapter uses the low-level Server class of the SDK with plain JSON schemas of its tools, not McpServer with zod schemas (the SDK marks Server "@deprecated … Only use Server for advanced use cases"). Whether Keel moves to v2 (another package name, so a change of E7.2 and of its locked test) is the architect's or the owner's to rule.

### E7.2 · spoke: the types of the tools' fields, and no time on a call

The tools give each field the type its route reads (E4.1 to E4.18: tokens, after and turn numbers, the rest strings) and no required list: the web app refuses what is missing, and the adapter gives that error back as it came. A call is made with node:http or node:https and no time set, as the curl of the handlers: fetch of Node would end a held wait after 300 seconds.

### E7.2 · a locked test is wrong under the ruling of 07:35: tests/section/7.test.ts, test 7

The section test of section 7 (5c3b08a, 12-21, before the ruling) calls keel_login with the fields name and password (tests/section/7.test.ts:433-437) and asserts the token in its answer (`typeof signedIn.token` is "string"). The architect's ruling of 07:35 UTC 12-22 (option 2, under the owner's order of 06:15) and the locked turn test tests/turn/E7.2.test.ts say the opposite: keel_login takes no field, reads the creds of KEEL_ROLE from $KEEL_HANDLERS/$KEEL_ROLE.md, and gives back the answer with the token taken out. The section test starts the adapter with no KEEL_ROLE, so the adapter's read fails and its error text comes back (ENOENT), and with any KEEL_ROLE the token would still not come back. Built: the ruling and the turn test (13 of 13 green). Not changed: the section test (L329). Section 7, test 7 stays red until the architect rules on that test for the owner.

### E7.4 · spoke: where the program finds the creds, a role with no copy, what it prints

The one program of "First orch" finds the folder of copies and the creds in the hydration of the prompt file. It takes the last line there that starts "First orch. The user said go.", because the line says "the folder of copies your hydration names". It does not use KEEL_HANDLERS, though that names the same folder (E5.6). It writes "Your sign-in" in the copy of each role of the creds that has a copy, and writes into orch.md the lines of every role. A role of the creds with no copy in the folder gets no file, since the line allows creds in no other file. This happens to arch where handlers/arch/ARCH-HANDLER.md is missing and begin writes no arch.md (the architect, 07:29 UTC 12-22, (2c)). That role's lines are still in the copy of the orch, and the program says so with the role and the folder. For each copy it prints the role and the file it wrote, and never a value (E7.4#3: paths and roles only).
