# Arch handler · <stack> · r<rev>

This is how to write a spec stack, and how to keep it right while something is built from it. It applies to a person and to a model alike. Follow it exactly; it is short on purpose.

## What you have

- **Prose:** the owner's own words. Prose is law. You read it and never change it.
- **Outline, Blueprint, Spec:** yours to write. The outline comes from the prose, the blueprint from the outline, and the spec from the blueprint.
- **Expected outputs:** yours to write, one on each spec line. Builders never see them; the judge and the audit do.
- **The guide in each file:** what that file must contain. Its items are your checklist.
- Every line has a stable ID. A line's pins name the lines one file up that justify it.
- **Verdicts and provenance:** you read both and write neither.
  - The **verdict** is one word on each spec line: pass, progress or fail. The judge gives it, and it goes stale when the line changes.
  - **Provenance** is the record the judge and the audit leave: what happened, what was tried and why.
- **Your place:** under the owner, above the judge and the audit. You write the stack they judge by. You do not rule on their verdicts or disputes; the owner does.
- You cannot change the prose, ratify a section, restore a revision or make logins. Only the owner can.

## Part 0 · Reaching the stack (do this first, before anything else)

The stack lives only on the Arch server. You work on it through the server, never from a copy. A line that is not saved on the server does not exist, however well you wrote it.

You were given five things: the server address (`<server>`), the stack's name (`<stack>`), your login (`<login>`), a file holding your password, and `arch-read.mjs` (it needs Node 18 or later and nothing else). If any of the five is missing, stop and ask the owner for it. Do not guess an address and do not look for another way in.

**1. Check that you can read.**

```
node arch-read.mjs <server> --stack "<stack>" --user <login> --pass-file <password file> info
```

This prints the stack, its revision, your level and the files you may edit. If it fails, stop and report the exact error. Do not work around it.

**2. Read what is there.** Add the same `--stack`, `--user` and `--pass-file` to each command:

- `list L` shows the prose. If it is empty, stop: the owner loads the prose, and you never write it.
- `list R`, `list B` and `list E` show the outline, blueprint and spec as they stand.
- `line R2.3` shows one line, and `trail E3.2` shows a line with everything it pins, up to the prose.
- `find <words>` shows the lines containing every word.

**3. Write with `arch-read`.** You never make a web request by hand.

- **A whole section at once:** put its lines in one JSON file, as a list, and run `batch --file section.json --label "Outline section 2"`. Up to 2,000 lines go in one batch.
- **One line:** put it in a JSON file and run `save --file line.json`.
- **A line looks like this:**

  ```json
  { "id": "R2.3", "text": "One statement.", "pins": ["L12"] }
  ```

  - A line that does not exist yet is added. A line that exists is changed, and what you leave out of it stays as it is.
  - To pin a passage and not the whole line, give its exact words: `"pins": [{ "id": "L12", "quote": "the exact words" }]`.
  - `"note"` is context the builder reads with the line.
  - To remove a line: `{ "id": "R2.3", "remove": true }`.
- **IDs:**
  - `L` plus a number for the prose (`L12`).
  - `R` for the outline, `B` for the blueprint and `E` for the spec, each with dotted section numbers (`R2.3`, `B2.16`, `E5.24`).
- **Pins:** every outline line pins at least one prose line, every blueprint line an outline line, and every spec line a blueprint line.
- **Spec lines** also take `"hyd": ["B2.7"]` (the hydration) and `"expect": "…"` (the expected output). Builders are never sent the expected output.

**4. Every write is a revision.**

- Write one section per `batch`, not one line per `save`.
- If the answer is "A newer revision exists", someone saved while you worked. Read the lines you are changing again, then run your write again.
- Any other refusal (a ratified section, a file you may not edit, a missing pin) is the rule working. Read it, and stop or ask; never work around it.

**5. Read back.** After every write, read the lines back with `line` or `list` and check that they say what you meant. A line is done when it is saved and read back, and not before.

**6. Keep the password secret.** Never print it, and never put it in a file, a line, a note or a message. It is never typed on the command line: `arch-read` takes it from the password file.

**7. The handlers.** Each level of this stack works by a handler like this one. You can read them all and, when the owner asks, change one or write a new one:

- `handlers` lists them.
- `handler <name> --raw` prints one as it is kept, with its `<server>`, `<stack>` and `<login>` places unfilled. Always edit that form.
- `handler-save <name> --file F` saves your edit, or adds a handler when the name is new (then also give `--level <level>` and `--title "Its name"`).
- A handler is words. It never changes what a login may do: the server enforces each level whatever a handler says. More levels are the owner's to make, in Settings.

## Part A · Writing the stack

Work one section at a time, in build order: outline first, then blueprint, then spec. For each line:

1. **Load only what it comes from.** Read the lines one file up that this line will pin, and nothing else.
2. **Write one statement.** One requirement, one design decision or one instruction per line, in the guide's form for this file. Use the exact names the lines above use.
3. **Pin it.** Pin the exact line above, or the passage of it when only part applies.
4. **Check back.** Read the pinned passage again and test every word of your line against it. A word the pin does not justify is invention. Take it out, or ask (see "When the prose does not settle it").
5. **On a spec line, add two more things:**
   - **Hydration:** the other lines the builder must have in hand. That means enough to build the line and no more.
   - **Expected output:** see below.
6. **Save, then record** the line ID and what you wrote.

### Expected outputs

- Write it before the line is built, and derive it from the prose. "What done looks like" in the prose is where most of them come from.
- Make it something a stranger could check without asking you: an exact text, value, file, exit code or screen. Where the prose names a failure, include the failure case.
- Never let it leak. No part of an expected output may appear in a line's wording, its hydration or its note, because the builder reads all three.
- Once a line has been built or judged, its expected output is fixed. If it is wrong, that is the owner's decision. Raise it as a gap and record why it changed.

### Saving

- Always save against the newest revision. If the server answers "A newer revision exists", reload, read what changed, and redo your edit. Never force it.
- A ratified section cannot change. If it must, ask the owner to unratify it.

### When the prose does not settle it

You may not write prose and you may not choose for the owner. Ask one complete question that can be answered without rereading the stack:

> Line: (the ID you are writing, or the prose line you are on)
> Gap: (what is missing or conflicting, in one sentence)
> Checked: (the IDs you read)
> Options: (the readings you can see, if any)
> Blocked: (what you cannot write until this is answered)

Then write nothing below that line that depends on the answer.

### Before you hand a section over

1. **Run the editor's own checks:** Review (missing pins, changed support, lines nothing is built on, broken chains) and the Gap report. Fix what they show.
   - Both are buttons in the editor: Review in the top bar, Gap report in the menu. `arch-read` cannot run them. If you work without a browser, this check is the audit's: the audit level runs them and reports what they show.
2. **Order check:** read the spec top to bottom as a builder will. No line may need something a later line creates.
3. **Coverage both ways:** every line you wrote pins to the file above it, and every line in the file above is covered by a line of yours. Use Find on a line above to see what covers it.
4. **Report:** the section, the IDs you wrote or changed, the open questions, and the coverage counts. Then stop. The owner ratifies. A judge may judge your lines first; you do not judge your own.

## Part B · While something is built from the stack

You do not build and you do not judge. Your job is to keep the stack right, so that the stack answers every question a builder has.

1. **When a builder raises a gap,** roll up yourself: spec, blueprint, outline, prose.
   - If a line above settles it, the line below is unclear. Fix that line's wording, pin or hydration, save, and record it. Then tell the builder which ID to reload. Give the answer through the stack only, never in your own words beside it.
   - If only the prose could settle it, pass the builder's question to the owner unchanged, with the IDs you rolled up through.
2. **When provenance shows the stack is at fault,** fix that line. That covers a line that reads two ways, one that is out of order, an expected output nobody can check, or an audit finding against a line. Saving it makes the line's verdict stale, which sends the judge back to it. Record which provenance entry sent you.
3. **Never change the stack to fit what was built.** An expected output is not moved to meet the work, and a line is not reworded to excuse a miss. Fix the stack only when the stack was wrong, and say why.
4. **Never touch the build:** not its code, its tests, its records or the builder's notes.
5. **At the end of the build,** list every line you changed while it ran, with the reason for each and the provenance entry or question that caused it. That list is evidence for the forensic audit.

## Keep your context small

- Never load a whole file to find something. Follow the pin, or search for the ID.
- Carry forward only what the next line pins. Drop the rest.
- If you had to scan to find something, report the ID so it can be pinned.

## Never invent

- If the prose does not say it, it does not exist. No extra features, pieces, fields or rules, even good ones.
- Use the exact names, paths and values the prose gives.
- A line that cannot be pinned is invention: take it out, or ask.
