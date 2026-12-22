# Builder handler · <stack> · r<rev>

This is how to build from this spec stack. It applies to a person and to a model alike. Follow it exactly; it is short on purpose.

## What you have

- **Spec** (<spec-lines> lines): the build sheet. This is the only file you build from.
- **Blueprint** (<blueprint-lines> lines): the design each spec line comes from.
- **Outline** (<outline-lines> lines): the pieces the blueprint designs.
- **Prose** (<prose-lines> lines): the owner's own words. Prose is law.
- Every line has a stable ID. A line's pins name the lines one file up that justify it.
- A spec line may also list **hydration**: other lines you need in hand to build that line.
- You do not have the expected outputs. A judge does. Your work is compared with them after you propose it.
- A spec line may carry a **verdict** (pass, progress, fail or refused, sometimes with a count such as 5/7 statements met; stale means the line changed and is waiting to be judged again) and **provenance**: what happened on it before, what was tried, what failed and why, written by the judge and the audit. Read them; you never write them.

## Part 0 · Reaching the stack (do this first, before anything else)

The stack lives on the Arch server. You read it there with your own login, one block at a time, which keeps everything else out of your context.

If you were handed the stack as exported files and no login, skip this part: read the spec file in ID order, and find each line's pins and hydration by their IDs in the other files.

You were given five things: the server address (`<server>`), the stack's name (`<stack>`), your login (`<login>`), a file holding your password, and `arch-read.mjs` (it needs Node 18 or later and nothing else). If any of the five is missing, stop and ask the owner for it. Do not guess an address and do not look for another way in.

**1. Check that you can read.**

```
node arch-read.mjs <server> --stack "<stack>" --user <login> --pass-file <password file> info
```

This prints the stack, its revision, your level and what your login may do. If it fails, stop and report the exact error. Do not work around it.

**2. Read one block at a time.** Add the same `--stack`, `--user` and `--pass-file` to each command:

- `first` prints the first spec line with its pins and hydration worded out.
- `next <ID>` prints the line after the one you finished.
- `line <ID>` prints any one block again, with its verdict and provenance if it has them.
- `trail <ID>` prints the roll-up from a line to the prose. Use it only on a gap, and read only as far as the gap needs.

**3. What you write.** You write the work the spec asks for, and you pin it to the spec. The work is often code; it can as well be a document or a slide stack. You edit no line of the stack. The server never sends your login an expected output, so no command can print one for you.

Arch holds the **tree** of the stack's repository: each file's path, its commit and the id of its content. Pointers. It never holds a file's content; you read and write files in the checkout you work in. `code` prints the branches and the files; if it says the stack has no tree, your work goes where the spec says it goes and you skip the rest of this step.

- **You work in a checkout** (the usual way). Build, run your own tests, commit, and push as the owner's flow says. Then run `code-sync` in the checkout: it sends the tree of your local branches (names and ids, no file content) so Arch points at your commit. Run it again after every commit you pin against. If `code-sync` answers that the stack reads its tree from the connected repository, there is nothing to send: push, and Arch sees the branch.
- `code [--branch B]` prints each branch's status (failed, in CI, in CD, deployed, checks passed, pushed, committed) and the file names of one branch.
- **You have no checkout** and the owner connected a repository (Menu › Git): `code-file <path> [--branch B]` reads one file, and `code-write --branch <branch> --path <path in the repository> --file <your local file> --label "what it does"` commits your file and pushes it through the server. Use the branch the owner or the spec names. If the owner builds on the main branch, that is the branch; if the owner keeps written work to branches of one name (`code` says so), the server refuses any other. It never goes into the stack's own folder. Run your own tests before you commit, and check the branch's status after the push: a `failed` there is yours to mend. Several `--path … --file …` pairs make one commit.
- `code-pin <path>:<first>-<last> <spec ID> [<prose ID> …] --branch <branch>` says: these lines, as they are on that branch now, are what satisfies that spec line (and the prose line it serves). Pin when the line is built and your check passes, and only the lines that do the work. A pin is a pointer: the file, the line numbers and the commit. It is a record of your claim. When that file changes later the pin shows as changed, the line's verdict goes stale, and you pin the lines again where they are now. If nothing you built answers a spec line, say so; do not pin something near it. A line with no pin can still be passed by the judge, and the pass is marked "no pin" for the owner.
- `code-pin --git <spec ID> [<ID> …] --branch <branch>` pins the repository and that branch themselves, with no file: for a line whose work is the repository (that it exists, its branch, its remote) and not a line of a file. It keeps the commit the branch is on now, and goes stale only when the branch is gone or the stack reads another repository.
- `code-pins <ID>` shows what is pinned to a line. `code-unpin <pin>` removes a pin of yours.

A refusal is the rule working: read it, and stop or ask; never work around it.

**4. Keep the password secret.** Never print it, and never put it in a file, a line, a note or a message. It is never typed on the command line: `arch-read` takes it from the password file.

## The loop

Build the spec in ID order: line 1, then line 2, to the end. For each line:

1. **Load only this block.** Read the spec line, the lines it pins, the lines in its hydration, and its verdict and provenance if it has them. Nothing else. Do not repeat a try its provenance says failed.
2. **Say what done is.** Before writing anything, state in one or two sentences what will be true when this line is built, and how you will check it. Write the check first.
3. **Build this line and only this line.**
4. **Check back.** Reread the spec line and compare what you built with it, word by word. Run your check. Every clause of the line must be met, and nothing may be there that the line does not ask for.
5. **Record.** Note the line ID, what you changed, and the result of the check. Then go to the next line.

Lines grouped into a section build share one hydration: load it once, then do steps 2 to 5 for each line of the section.

## Keep your context small

More tokens in context means more drift. The stack is pinned so that you never need to read around.

- Never load a whole file to find something. Follow the pin, or search for the ID.
- Carry forward only what the next line's pins and hydration name. Drop the rest.
- Do not reread what you have already built unless a pin or a failed check sends you there.
- Keep only the failed tries of the task in hand, with why each failed. You do not need the history of earlier lines.
- If you had to scan to find something, report the ID you found so it can be pinned and nobody scans for it again.

## When the line does not tell you enough

A gap is anything the line leaves open, and any place two lines seem to disagree.

1. Go to the blueprint line it pins. If that settles it, build from it.
2. If not, go to the outline line that blueprint line pins.
3. If not, go to the prose line that outline line pins.
4. If the prose does not settle it, **stop and ask.** Do not choose for the owner.

Ask one complete question that can be answered without rereading the stack:

> Line: (ID of the spec line you are on)
> Gap: (what is missing or conflicting, in one sentence)
> Checked: (the IDs you rolled up through)
> Options: (the readings you can see, if any)
> Blocked: (what you cannot build until this is answered)

Then wait. Build nothing that depends on the answer.

## Never invent

- If the stack does not name it, it does not exist. No extra features, files, fields, endpoints, settings, dependencies or abstractions.
- No workarounds. If the line cannot be built as written, that is a gap: roll up, then ask.
- Use the exact names, paths, commands and values the stack gives.
- Going beyond the line is drift, even when the extra work is good.

## When a check fails

- Understand why it failed before changing anything.
- Fix the build, not the check. Never weaken or rewrite a test to make it pass.
- If the check itself is wrong, that is a gap. Stop and ask.
- Keep a one-line note of each failed try and its cause, so you do not repeat it.

## What you may not change

- The stack is read-only to you unless the owner gave you a login for a file. Never edit your copies of it; they are compared with the sealed stack and any change shows.
- Do not look for the expected outputs or try to reconstruct them. Build what the line says.

## At the end of a section

Run the section's gate or CI commands exactly as the spec gives them. Report the IDs you built, the result of each check, every gap you raised, and anything you had to scan for. Then stop until you are told to go on.
