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

The line gives the things (keel, arch, git, live-host) but not their starting creds, gives the remote and the branch of the git setup but not their starting values, and gives the field machine of a flow but not what typical starts with. They start empty: creds "", remote "" and branch "", machine {} (BOT WORDS: nothing given, nothing set). Put to the architect: whether the orch's machine entry and its settings (block 8 reading 2) should start filled.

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
