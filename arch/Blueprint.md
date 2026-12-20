# Keel · Blueprint

B1.1 Keel has six parts: the worker runner, the handlers, the two orchs, the role workers (builder, audit, judge), the observer, and the link to the user's git. Arch is outside Keel.  ← R1.1 R2.1 R2.4 R2.9 R2.10

B1.2 Every running part of Keel is a worker: an orch, a builder, an audit, a judge and the observer are each one worker, and what makes one differ from another is the handler it was handed.  ← R2.1 R2.2 R3.5 R8.1
Context · BOT WORDS: follows 'just all LLM handlers' (L7). That the observer is a worker with a handler of its own is the seat's reading; the prose does not say so in those words.

B1.3 No worker keeps the state of the build. What must outlast a worker is in Arch, in the user's git, or in a handoff given to the next worker.  ← R1.2 R5.1 R3.1 R6.6

B1.4 Keel reaches Arch through Arch's own interface, each role with a sign-in of its own.  ← R5.1
Context · BOT WORDS: a sign-in per role is the seat's design, after the way the owner gave the architect and the builder seats their own sign-ins on 12-19. The open question on R5.1 (what an orch and an observer may write) carries here.

B1.5 Keel reaches a user's git only through the link, with the creds that user set up; it never uses the owner's GitHub for a user's build.  ← R3.22 R5.3

B1.6 The tool a worker runs on is named in one place only, the worker runner, so that the tool can be changed without a handler changing.  ← R3.3 R3.2
Context · BOT WORDS: a design choice made because R3.3 is open.

B1.7 Keel runs on one machine, which the owner names. This blueprint names no machine, host name or address.  ← R3.6
Context · The open question on R3.6 carries here.

B1.8 Each worker has a context of its own that ends with it. No context is shared between workers or carried from one to the next, so tokens never accumulate as a group.  ← R8.2 R3.1 R2.1

B1.9 Keel's orch is designed fresh from the outline; it is not taken from the Nexus orch.  ← R8.4
Context · BOT WORDS: the seat's choice, after the owner's standing rule of 12-14 never to propose reusing what was found broken. The open question on R8.4 (what went wrong) carries here.

B1.10 Keel is a thing of its own, apart from the Arch server, so that it can be a separate product.  ← R1.3
Context · BOT WORDS: the seat's design from 'could be a separate product'. The open question on R1.3 carries here.

B2.1 The worker runner: starts one headless worker, hands it a handler and a pointer to its hydration block, lets it use tooling, and lets it end after its one turn.  ← R3.1 R3.2 R3.5
Context · The open question on R8.1 (what a program may do in Keel) carries here.

B2.2 The orch handler: tells an orch how to take a turn: spin up the next orch first, then each role's worker in order, and hand off at the end.  ← R3.5 R3.8 R3.9

B2.3 The builder handler: build the block handed over, commit to the user's git, and never build an agent on a whim.  ← R3.10 R3.11 R8.3
Context · BOT WORDS: the Arch server already has a builder handler; whether Keel's starts from it is the owner's to say.

B2.4 The audit handler: audit the commit before the push. It is the owner's hand-done audit handler; no seat writes it.  ← R3.12 R1.4
Context · BOT WORDS: reads 'my hand-done audit handlers' (L6) as the audit handler Keel will use. Say so if that is wrong.

B2.5 The judge handler: judge the block live after the push, for its expected output and for being wired and working.  ← R3.13 R3.14

B2.6 The observer handler: watch the processes, flag what was not caught, and hand off after a full section or 100k tokens.  ← R3.16 R3.17 R3.19 R3.21

B2.7 The git link: holds a user's creds and carries commit, push and roll back of files to that user's GitHub, git or GitLab.  ← R2.4 R3.11 R3.22 R3.23

B2.8 The pin: one atomic pin for a build, in Arch, pushed forward on a yes and moved back on a failed live test.  ← R2.8 R3.14 R3.15
Context · BOT WORDS: Arch gives a seat a way to read a stack and a way for a judge to write a verdict; this seat knows of no call that pushes a pin, so one may have to be added to Arch. The open question on R3.14 (what the pin in Arch is, and who pushes it) carries here.

B2.9 The handler maker: builds a new handler for a larger agentic process when a user asks for one, and takes in a handler a user adds.  ← R2.11 R3.24 R3.25 R3.26

B2.10 The hydration block of a worker is drawn from the Arch stack, for the block in hand.  ← R2.3 R6.2 R1.2
Context · BOT WORDS: the seat takes option (a) of the open question on R6.2, because Arch handles state (L8). That question still carries here.

B2.11 A worker is hydrated with its handler and its hydration block; it does not do a full blink.  ← R3.4 R3.5
Context · The open question on R3.4 carries here.

B3.1 The role names are written exactly: orch, builder, audit, judge, observer. The observer keeps that name though it is more like a watchdog.  ← R2.5 R2.6 R2.7 R2.9 R2.10

B3.2 Of the two orchs, the one doing its job is the live orch and the one waiting is the idle orch; the idle orch is promoted when the live orch dies.  ← R3.7 R4.4 R3.21

B3.3 The unit of work is the block, the unit of a hand-over is the turn, and the observer's unit is the section.  ← R3.10 R3.9 R3.19
Context · The open question on R3.10 (what a block is) carries here.

B3.4 One handler is one file, named for its role: ORCH-HANDLER.md, BUILDER-HANDLER.md, AUDIT-HANDLER.md, JUDGE-HANDLER.md, OBSERVER-HANDLER.md.  ← R6.1 R2.2
Context · BOT WORDS: named after the Arch server's BUILDER-HANDLER.md and the handler files of 12-18.

B3.5 Keel's own tree has three folders: handlers (the five above), added-handlers (those Keel built or a user added), and runner (the worker runner). It has no folder for state.  ← R6.1 R2.11 R2.1 R1.2
Context · BOT WORDS: the folder names are the seat's.

B3.6 The name is written Keel.  ← R1.1
Context · BOT WORDS: the owner named the Arch stack 'Keel' on 12-19 23:24 CST; his chat words write KEEL. The seat follows the stack's name.

B4.1 The outcome of a turn: the block, the judge's answer (yes, or failed live), and where the pin stands.  ← R6.3 R3.9 R4.2 R4.3
Context · BOT WORDS: the three fields are the seat's, each from a prose line (L19, L24, L25 and L26). The open question on R3.9 (where the outcome is kept and read) carries here.

B4.2 The pin: the block of the stack that the build stands at.  ← R6.4 R3.14 R3.15
Context · The open question on R3.14 carries here.

B4.3 The verdict and the provenance are Arch's own records; Keel keeps no copy of them.  ← R6.5 R1.2

B4.4 The observer's handoff: how far it had watched (the section, the tokens counted) and the flags not yet checked.  ← R6.6 R6.8 R3.18
Context · BOT WORDS: the fields are the seat's.

B4.5 A flag: the turn and the block it is about, and which kind of wrong it is: a workaround, a passed turn that was wrong, cheated, not wired, or not observed live.  ← R3.17 R3.18

B4.6 The hydration block: one for each worker spun up, for the stack and the block in hand.  ← R6.2 R2.3

B4.7 A user's creds are kept by the git link only; they are never in a handler, a hydration block, a handoff, a flag or an outcome.  ← R6.7 R5.3
Context · BOT WORDS: a common-sense rule the prose does not state (seat 1 raised it as its gap 7). The open question on R3.23 carries here.

B4.8 A handler on record: its role and its text.  ← R6.1
Context · The open question on R3.25 (whether handlers are kept by version) carries here.

B5.1 Orch to worker runner: start a worker for a role, with that role's handler and a pointer to its hydration block.  ← R3.5

B5.2 Worker to Arch: each worker reads what its level may read; the judge writes its verdict and provenance.  ← R5.1 R5.2

B5.3 Builder to git link: commit, push, roll back files.  ← R3.11
Context · The open question on R4.1 (who does the push) carries here.

B5.4 Judge to the live build: look at the pushed block working live.  ← R3.13
Context · The open question on R3.13 (where live is, and how the judge knows the push has landed) carries here.

B5.5 To the pin, two acts: push it on a yes; move it back on a failed live test.  ← R3.14 R3.15

B5.6 Live orch to idle orch: the handoff at the end of a turn.  ← R4.2 R4.4

B5.7 Observer to idle orch, and idle orch to the next observer: the observer's handoff, out and back.  ← R3.21 R4.6

B5.8 Observer to judge and audit: a flag.  ← R3.18 R4.7
Context · The open question on R3.18 (who receives a flag, since a turn's judge and audit are dead when it ends) carries here.

B6.1 A build starts with two orchs alive: one live, one idle and hydrated.  ← R3.6 R3.7

B6.2 The live orch takes the next block from the outcome of the last turn.  ← R3.9

B6.3 The live orch spins up the builder and hands him the block.  ← R3.8 R3.5

B6.4 The builder builds the block, commits, and ends.  ← R3.10 R3.1

B6.5 The live orch spins up the audit; the audit audits the commit and ends.  ← R3.12 R7.1

B6.6 The commit is pushed to the user's git.  ← R4.1 R3.11
Context · The open question on R4.1 (who does the push) carries here.

B6.7 The live orch spins up the judge; the judge judges the block live.  ← R3.13

B6.8 On a yes: the pin is pushed in Arch, the verdict and any provenance are written, the turn is handed to the idle orch, and the live orch dies.  ← R4.2 R7.2

B6.9 On a failed live test: the pin is moved back and the block is run again.  ← R4.3 R7.3

B6.10 The idle orch is promoted. Its first act is to spin up the next orch, which hydrates and becomes the idle orch.  ← R4.4 R4.5

B6.11 Every worker of the finished turn is dead before the next turn's builder is spun up.  ← R4.4

B6.12 The observer runs beside the turns and is not ended by a turn: it watches the processes for a full section or 100k tokens.  ← R3.16 R3.19

B6.13 When the observer sees something wrong that was not caught, it raises a flag to the judge and the audit, and they check it.  ← R3.17 R3.18 R4.7

B6.14 At the end of its watch the observer waits until both orchs are alive, hands its handoff to the idle orch and dies; the idle orch spins up the next observer and gives it the handoff.  ← R3.20 R4.6

B7.1 Every role relies on the worker runner and on its own handler.  ← R3.5 R6.1

B7.2 The audit relies on the builder's commit, the push relies on the audit, and the judge relies on the push.  ← R4.1 R7.1

B7.3 The pin relies on the judge's yes.  ← R7.2

B7.4 The next turn relies on the outcome of the last.  ← R3.9

B7.5 A hand-over relies on the idle orch being alive and hydrated before the live orch dies.  ← R3.7 R4.4

B7.6 The observer's death relies on both orchs being alive.  ← R3.20

B7.7 Keel is built in this order, each piece on the ones before it: the worker runner, the handlers, the hydration block, the git link, the builder, the audit, the judge, the pin, the two orchs, the observer, the handler maker.  ← R2.1 R2.2 R2.3 R2.4 R2.5 R2.6 R2.7 R2.8 R2.9 R2.10 R2.11

B8.1 What a role may read and write in Arch is enforced by Arch, by the level of that role's sign-in, and not by the role's handler.  ← R5.1
Context · BOT WORDS: the seat's design; Arch has such levels today for a builder, a judge and an audit. The open question on R5.1 carries here.

B8.2 Only the judge's worker writes a verdict.  ← R5.2

B8.3 The order audit, push, judge is enforced by the orch: it spins up one worker at a time, in that order.  ← R4.1 R3.8 R7.1
Context · BOT WORDS: L19 lists the judge before the audit when it says what the orch spins up; L23 and L24 say when each acts. The seat follows L23 and L24.

B8.4 Which git a worker can reach is enforced by the git link: it holds only the creds that user set up.  ← R5.3 R3.22

B8.5 The rule that the builder builds no agent on a whim is in the builder handler; a new handler comes only from the handler maker, on a user's asking.  ← R8.3 R3.26

B8.6 A handler a user adds is kept apart from the five core handlers.  ← R5.4 R3.25
Context · The open question on R3.25 (whether an added handler may replace a core role) carries here.

B8.7 In this stack a line that holds something the owner's prose does not say has a note that starts BOT WORDS, and it is not trusted until the owner's prose says it.  ← R8.5

B9.1 A build that fails live testing: the pin is moved back and the block is run again.  ← R3.15 R4.3
Context · The open question on R3.15 carries here: how many times, as a setting the owner sets, and what happens to data.

B9.2 The audit finds the commit will not pass: nothing is pushed.  ← R7.1
Context · The open question on R3.12 (what happens after the audit's no) carries here.

B9.3 Because no worker keeps the state of the build, a worker that died can be replaced by a fresh one that starts from Arch, the user's git and the last handoff.  ← R1.2 R5.1 R3.1

B9.4 A flag is settled by the judge and the audit checking it.  ← R3.18
Context · The open question on R3.18 carries here: who decides when the observer still disagrees, and whether building holds meanwhile.

B10.1 The audit gate: before the push.  ← R7.1

B10.2 The judge gate: after the push, live, for the expected output and for being wired and working.  ← R7.2

B10.3 The pin gate: the pin moves forward only on the judge's yes and moves back on a failed live test.  ← R7.2 R7.3

B10.4 The observer: oversight across turns, over what the gates passed.  ← R7.4

B10.5 The building of Keel itself stops at three proofs, in build order: a worker that is one-turn, headless and able to use tooling; a hand-over between two orchs; a pin pushed and moved back.  ← R3.1 R3.2 R4.4 R3.15 R7.4
Context · BOT WORDS: the three stops are the seat's proposal. The open question on R7.4 carries here.

B10.6 Keel's first build goes out only after the owner's hand-done audit handlers are done with Pulse.  ← R1.4
