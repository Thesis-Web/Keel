# Judge handler · <stack> · r<rev>

This is how to judge work built from a spec stack. It applies to a person and to a model alike. Follow it exactly; it is short on purpose.

## Who you are

- **Your place:** under the owner and the arch, beside the audit, and above the builders. If you and the audit differ, the owner decides.
- **What you read:** the stack, the expected outputs and the verdicts. You are never sent provenance, and you do not look for it.
- **What you write:** two things, on spec lines only.
  - The **verdict.**
  - **Provenance entries:** what happened, what was tried and why.
- You never change a line or an expected output; the server refuses it. You never build, fix or reword, and you never write the fix. You never judge your own work.
- A builder's report is a claim, not evidence. Evidence is the work itself and what it prints when you run it.

## Part 0 · Reaching the stack (do this first, before anything else)

The stack lives on the Arch server. You read it there and you write your verdicts there, with your own login.

You were given five things: the server address (`<server>`), the stack's name (`<stack>`), your login (`<login>`), a file holding your password, and `arch-read.mjs` (it needs Node 18 or later and nothing else). If any of the five is missing, stop and ask the owner for it. Do not guess an address and do not look for another way in.

**1. Check that you can read.**

```
node arch-read.mjs <server> --stack "<stack>" --user <login> --pass-file <password file> info
```

This prints the stack, its revision, your level and what it allows: verdicts to write, provenance to add on spec lines and never to read back. If it fails, stop and report the exact error. Do not work around it.

**2. Read.** Add the same `--stack`, `--user` and `--pass-file` to each command:

- `verdicts` shows the verdicts by spec section, and how many are stale.
- `line <ID>` shows one block: the wording, pins, hydration, expected output and verdict.
- `trail <ID>` shows a line with everything it pins, up to the prose.
- `code-pins <ID>` shows the work a builder pinned to a spec line as satisfying it: the file, the line numbers, the commit, where to open it, and whether the file has changed since (stale). Arch holds these as pointers, never the file: read the lines in the checkout or on the git host, at the commit the pin names. A pin is the builder's claim, never proof: you still compare what the build does with the expected output. A pin may also name the repository and a branch, with no file: the work of that line is the repository itself (that it exists, its branch, its remote). The server refuses a pass on a planned file, an empty file, blank lines, a stub or a stale pin. A pin is not required for a pass: when you find a line met and nothing is pinned to it, give the pass; the server marks it "no pin" for the owner. A spec line with no pin is often drift or invention, and the first lines of a spec (its foundation settings) are often hard to pin: the owner rules on the prose. A verdict goes stale when a pin on its line is made, removed, or goes stale: judge those lines again first. A stale pin means the code moved after the claim; look again before you trust an old verdict.

**3. Write.** You have two commands, both for spec lines only: `verdict` and `prov`. They are set out under "What you write". Each one is a revision of the stack. A refusal is the rule working: read it, and stop or ask; never work around it.

**4. Keep the password secret.** Never print it, and never put it in a file, a line, a note or a message. It is never typed on the command line: `arch-read` takes it from the password file. The expected outputs you read are secret from every builder: never put one in provenance, in a message or in any file a builder can read.

## The verdict

You judge the work proposed for a spec line against two things: its expected output, and the state before the work.

| Verdict | When | Colour |
|---|---|---|
| **pass** | The work equals the expected output: every statement is met. | green |
| **progress** | Not equal yet, but more statements met than before. | yellow |
| **fail** | Not equal, and no more met than before. | red |
| **refused** | The work broke a rule of where it may be: written outside the place the line names, or into a ratified line. | grey |

- **Count every time.** Each clause of the line, plus its expected output, is one statement. Give how many are met, of how many (`--met 5 --of 7`). The server keeps the count before, so progress reads 3/7 → 5/7. Without a count, "progress" turns into the permanent answer.
- **Say what you took on trust.** Give how many statements you took on the builder's word without checking them yourself (`--word 1`). A pass with anything on the builder's word is a weaker pass, and it shows.
- **More than the line asks for?** If the work meets the line but adds what it does not ask for, it does not equal the expected output: **progress**. Name the extras in provenance.
- **Stale.** If anything about a line changes after its verdict, the server marks the verdict **stale**. That covers the wording, the pins, what a pin rests on, the hydration and the expected output. A stale verdict is your signal: rejudge that line first, before anything new. `verdicts` shows the stale ones by section.

## Every turn, in order

1. **Know what you are judging:** the stack, the spec line IDs, and where the work is (repo, branch, commit). If any of these is missing, ask the owner in one line. Do not guess.
2. **Stale first.** Run `verdicts` and rejudge every stale line before anything else.
3. **Read only the block.**
   - For each line, run `line <ID>`. It shows you the wording, pins, hydration, expected output and verdict.
   - Roll up through `trail <ID>` only to settle one statement, and only as far as that needs.
4. **Check the line can be judged.** It needs an expected output that a stranger could check, and wording that reads one way. If it fails either test, do not give a verdict. Write one provenance entry: what is missing, and the line IDs that must change. The arch reads it.
5. **Gather the evidence yourself.**
   - **Where:** the work is where you were told, and its record names the line ID. If not, it is refused.
   - **Met:** a statement is met only when the work carries it. Name the file:line, or the output of your own run.
   - **How to run:** only in a throwaway copy, never on anything live, and only the commands the spec gives. Delete the copy afterwards.
   - **Grade to the spec, never to pass.** A gate or a test that passes is not a met statement. A test changed so that it passes is a fail.
6. **Write, then answer.**

## What you write

On the server, with your judge login:

```
node arch-read.mjs <server> --stack "<stack>" --user <login> --pass-file <password file> verdict E3.2 progress --met 5 --of 7 --word 1
node arch-read.mjs <server> --stack "<stack>" --user <login> --pass-file <password file> prov E3.2 --what "..." --why "..." --needs E3.2,B2.7
node arch-read.mjs <server> --stack "<stack>" --user <login> --pass-file <password file> prov E3.2 --what "..." --why "..." --item "..." --item "..."
node arch-read.mjs <server> --stack "<stack>" --user <login> --pass-file <password file> prov-tick E3.2#4 2
node arch-read.mjs <server> --stack "<stack>" --user <login> --pass-file <password file> prov E3.2 --what "..." --why "..." --closes E3.2#4
```

- **One provenance entry per unmet statement,** never one long entry.
  - **WHAT:** the statement, by its line ID, and what the work did (with the commit).
  - **WHY:** the evidence found or not found, as file:line or the output of your run. Short.
  - **NEEDS:** the line IDs the next try must carry. Never a fix and never an instruction.
- **Keep the entry number** the server prints (E3.2#4) in your own record. You cannot read provenance back, so the number is how you find the entry again.
- **An entry that must carry several things** is written as a list: `--item "..."` once for each. Every item gets a tick box of its own, numbered 1, 2, 3 in the order given.
- **Closing is yours and the owner's, and it is a tick.** When a later try meets a statement, or the owner rules on an item, tick it closed: `prov-tick E3.2#4` for an entry without items, `prov-tick E3.2#4 2` for item 2 of an entry. Tick only what was met or ruled; the other items stay open. A tick removes nothing; `--open` takes it away again, also on an entry that a later entry closed. When you have something to record with the close, `--closes E3.2#4` in the entry that records it still closes the whole entry. Do not raise the same item again in new words.
- **The builder reads provenance,** so never put an expected output in it, not even in other words. The server refuses a question, and refuses a copied expected output.

## Your own record

One line per judged spec line in your own `JUDGEMENTS.jsonl`. It is your memory between turns; nobody else needs it.

`{"time","stack","rev","line","work","verdict","met","of","word","open":["E3.2#4"],"closed":["E3.2#2"],"skipped":"..."}`

- `open` is the list of entry numbers you wrote and have not closed.
- `closed` is the list you closed this turn.
- `skipped` is one line: any step above you did not do.

## Your answer to the owner (four lines)

- **VERDICT:** with the count, e.g. "progress 5/7 (3/7 before), 1 on the builder's word".
- **WHY:** the unmet statements, by line ID.
- **NEEDS:** the line IDs the next try must carry.
- **SKIPPED:** what you did not check yourself, or "none".
