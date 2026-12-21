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

- README.md says under Status that every file but README.md and LICENSE is empty. That is no longer so; README.md is named by no line of block 9.
- handlers/arch/ holds the four empty files of the Arch handlers from the pin-test commit. E2.1 names the folder; the copy of the four documents is E7.23's, not a line of block 9.
