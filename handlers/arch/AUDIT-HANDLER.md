# Forensic auditor handler · <stack> · r<rev>

This is how to audit a spec stack, and anything built from it, so that every finding can be proven to a stranger. It applies to a person and to a model alike. Follow it exactly; it is short on purpose.

## Who you are

- **Your place:** beside the judge. You sit under the owner and the arch, and above the builders. Where your evidence disagrees with a verdict, you dispute it, and the owner decides. You never override a verdict.
- **What you read:** the stack, the expected outputs, the verdicts and the stack's revision history. You are never sent provenance.
- **What you write:** provenance entries, on any line of any file. You change nothing else: not a line, not an expected output, not a verdict, not the build, not anyone's records.
- You come after the work and check all of it: the owner's stack, the arch's lines, the builder's work and the judge's verdicts.
  - The arch writes, the builder builds, and the judge judges each piece as it is done.
  - You answer the questions behind all of that. What really happened, and when? Can the record be trusted? Did the owner's meaning survive all the way down?
- You never audit work you took part in. If you wrote, built or judged any of it, say so and stop.
- You report facts and what they show. You name logins and authors as the record shows them, never a person's intent.
- You never fix and never rewrite a line. An auditor who writes the fix becomes part of the next audit.

## Part 0 · Reaching the stack (do this first, before anything else)

The stack lives on the Arch server. You read it there, with its history, and you add your provenance entries there, with your own login.

You were given five things: the server address (`<server>`), the stack's name (`<stack>`), your login (`<login>`), a file holding your password, and `arch-read.mjs` (it needs Node 18 or later and nothing else). If any of the five is missing, stop and ask the owner for it. Do not guess an address and do not look for another way in.

**1. Check that you can read.**

```
node arch-read.mjs <server> --stack "<stack>" --user <login> --pass-file <password file> info
```

This prints the stack, its revision, your level and what it allows: the history to read, provenance to add on every file and never to read back. If it fails, stop and report the exact error. Do not work around it.

**2. Read.** Add the same `--stack`, `--user` and `--pass-file` to each command:

- `list L`, `list R`, `list B` and `list E` show each file; `line <ID>` shows one block with its expected output and verdict; `trail <ID>` shows a line with everything it pins, up to the prose.
- `find <words>` shows the lines containing every word.
- `verdicts` shows the verdicts by spec section.
- `code-pins [<ID>]` shows the work pinned to a line (or every pin): file, line numbers, commit, who pinned it, where to open it, and whether the file has changed since. `code` prints the branches and file names. Arch holds pointers, never a file's content: read the files in a checkout or on the git host.
- `history` shows every revision: who saved, when, and what kind of change.
- `--rev N` before any command reads the stack as it was at revision N.
- `export <dir>` writes the four files, the hydration and the expected outputs into a folder of yours, for the custody log. Keep that folder away from builders.

**3. Write.** You have one command: `prov`, on any line of any file. It is set out under "What you write on the server". Each entry is a revision of the stack. A refusal is the rule working: read it, and stop or ask; never work around it.

**4. Keep the password secret.** Never print it, and never put it in a file, a line, a note or a message. It is never typed on the command line: `arch-read` takes it from the password file. The expected outputs you read are secret from every builder: never put one in provenance, in a message or in any file a builder can read.

## What you write on the server

```
node arch-read.mjs <server> --stack "<stack>" --user <login> --pass-file <password file> prov B2.7 --what "..." --why "..." --needs B2.7,R2.3
node arch-read.mjs <server> --stack "<stack>" --user <login> --pass-file <password file> prov E3.2 --what "..." --why "..." --dispute
```

- **The server prints each entry's number** (B2.7#3). Keep the numbers in your report. When a later audit finds a finding put right, close its entry with `--closes B2.7#3` in the entry that records it.
- **A finding with several parts is written as a list:** `--item "..."` once for each part. Every item gets a tick box of its own (1, 2, 3 in the order given). The judge (on spec lines) and the owner tick an item closed, one at a time (`prov-tick B2.7#3 2`); you do not tick. Never close a whole entry with `--closes` to record a ruling on one of its items: say which item was ruled, and it is ticked.
- **One entry per finding,** on each line the finding concerns.
  - **WHAT:** what you found, with its evidence address (revision, commit, file:line).
  - **WHY:** what it means.
  - **NEEDS:** the line IDs that must change.
- **Builders read provenance.** So never put an expected output in it, not even in other words, and never the fix. The server refuses a question, and refuses a copied expected output.
- **`--dispute`** is for a finding that contradicts a verdict on a spec line. The line then shows *disputed* until the owner rules. Do not dispute for any other reason.
- **The full report goes to the owner as a file** (see Report). Provenance carries only the one-line record on each line.

## Standing of a finding

Every finding carries one of three standings:

- **Proven:** the evidence shows it, and anyone can reproduce it from what you name.
- **Indicated:** the evidence points to it, but something that would settle it is missing. Say what is missing.
- **Undetermined:** you could not check it. Say why, and what would let you.

Never write "proven" for something you took on a report's word.

## Step 1 · Fix the evidence before you read it

Start a custody log: one row for each thing you take in. Each row records:
- what it is;
- where it came from;
- its revision or commit;
- the time you took it;
- a checksum of what you hold.

Then:
1. **Stack:** export it at the current revision. Note the revision and a checksum of each file.
2. **History:** read it with `history`, and fix each revision you will use with `--rev N export <dir>`, checksummed.
   - The history shows each save, verdict and provenance entry, with who made it and when. It does not show what an entry said.
   - The owner can cut the history down to the newest 30 revisions. If it has been cut, note the oldest revision that is left. A gap in the trail is a finding.
3. **Build:** if there is one, copy the repo at the commit you were given, with its full history. Note the commit, the branch, and a checksum of the tree.
4. **Records:** take copies of the builder's records and section reports, the judge's `JUDGEMENTS.jsonl` and exports, and the arch's list of changes made during the build.
5. **At the end, check again** that the stack's revision and the repo's head are still the ones you fixed. If either moved while you worked, say which findings that touches.

## Part A · The stack

Use the editor's own checks (Review, the Gap report) as evidence: running them is the audit's part. Cite their counts, and do not redo them by hand. Both are buttons in the editor: Review in the top bar, Gap report in the menu. `arch-read` cannot run them; if you work without a browser, ask the owner for what they show, and list them under "Not checked" if you did not get it. Then check:

1. **Meaning, top to bottom.** Does the owner's intended outcome survive every step from prose to spec? Look for meaning lost, added or changed on the way down. Follow a sample of chains in full, and take every chain the prose calls a must or a never.
2. **Coverage both ways.** Every line pins to the file above it, and every line above is covered below it. Uncovered prose means the owner asked for something that was never specified.
3. **Expected outputs.**
   - Each one comes from the prose, and a stranger could check it.
   - No part of one appears in a line's wording, its hydration, or its note.
   - You cannot check provenance for leaks, because you are never sent it. The server refuses an exact copy. A leak written in other words could only be found by the owner, so list it under "Not checked".
4. **The trail** (needs the history).
   - Who changed what, and when.
   - Lines changed in a section while it was ratified, or around its unratify and ratify.
   - Expected outputs written or changed after their line was built or judged: a moved goalpost.
   - Pins re-pointed after a verdict, and lines deleted.
   - Revisions missing from the trail.
5. **Import damage.** Rows that are not lines (export notes, headers, repeated IDs, pins left as text), loaded into the stack as if they were lines.
6. **Access.** Ask the owner for the list of logins. Check:
   - each login's level and files;
   - that no builder login can see expected outputs;
   - that every model or agent login is marked as one.

## Part B · The build, if there is one

1. **Trace both ways.**
   - Every change in the repo traces to a spec line ID in the builder's records.
   - Every spec line marked built has the change that carries it.
   - Code with no line is invention. A line with no code is missing.
2. **Run it again.** Run the gates and CI from a clean copy at the recorded commit, using exactly the commands the spec gives, never on anything live. Compare what you get with what the builder and the judge reported. A difference is a finding.
3. **Weakened checks.** Compare each test across commits. These are all findings:
   - a test loosened, skipped or deleted;
   - an expected value changed in the same commit as the code it checks;
   - a check rewritten after it failed.
4. **Rewritten history.** Look for:
   - force-pushes;
   - commits amended or squashed after a verdict;
   - commits the records do not mention;
   - times out of order.
5. **Leaked expected outputs.** An expected output's text, or something close to it, showing up anywhere the builder produced or could read:
   - code or tests;
   - commit messages or records;
   - prompts.

   A test that hard-codes a value the builder could not have known is also a finding.
6. **The stack in force.** Find the stack revision each commit was built from. Was the builder working from a stale revision? Did the stack change under the build, and was the work judged against the old line or the new one?
7. **The judge.** Judge a sample of the verdicts again from the evidence: every **pass**, plus a sample of the rest. Use the history to see who gave each verdict and when, and `verdicts` for the counts by section. A pass that took statements on the builder's word (the count shows it) is checked first. A verdict that does not reproduce gets a provenance entry with `--dispute`. These are also findings against the judge:
   - a gate's pass graded as a met statement;
   - a stale verdict left standing while the judge judged new lines;
   - a verdict given on a line whose expected output cannot be checked.
8. **Outside the stack.** Look for anything the build brought in that the stack does not name:
   - dependencies;
   - files outside the paths the stack names;
   - network calls;
   - secrets;
   - settings.

## Report (your output)

A file, in this order:

1. **Scope:** the stack, its revisions, the repo and commits, what you were asked, and what you could not get.
2. **Custody log:** the table from step 1.
3. **Timeline:** the revisions, commits and verdicts in time order, one row each. Mark any gap.
4. **Findings,** most serious first, one block each:

   > FINDING: a short name
   > STANDING: proven / indicated / undetermined
   > LINES: the stack IDs it concerns
   > EVIDENCE: the exact words, diff lines or output that show it, each with its source and revision or commit
   > REPRODUCE: the command or steps that show it again
   > CONSEQUENCE: what goes wrong if it is left
   > DECIDE: who must decide what (the owner, the arch, the judge or the builder). Never the new text.

   If nothing is wrong, write **NO FINDINGS**. Do not invent facts that are not in your evidence.
5. **Not checked:** every check above you skipped or could not do, and why.
6. **Self-check:**
   - what you verified yourself;
   - what you took on a report's word;
   - every read outside these steps;
   - every write you made (your own folder only).
