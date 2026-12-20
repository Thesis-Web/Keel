# Keel · Blueprint

B0.1 # Keel: blueprint (offline, not in Arch)

B0.2 2026-12-20 01:02 CST (clock read). Written by Claude-arch, the architect seat of the Keel stack. Nothing here is in Arch.

B0.3 - **What is whose.** The wording of every B line is BOT WORDS: a blueprint line is the architect's design. Each pin names the outline line it comes from. A note that starts BOT WORDS marks a place where the seat chose something the prose does not say; 18 lines carry one.

B0.4 - **Counts.** 80 blueprint lines in 10 sections. All 68 outline lines are covered. 2 lines carry a new open question; the others that wait on an outline question say which one.

B0.5 - **Thin on purpose.** Where an outline question is open, the blueprint goes no further than the prose. It will grow when the questions are answered.

B0.6 ## B1 Architecture

B1.1 **B1.1** Keel has six parts: the worker runner, the handlers, the two orchs, the role workers (builder, audit, judge), the observer, and the link to the user's git. Arch is outside Keel.

B0.7 - pin: R1.1 "Keel is a build stack for Arch: it has the handlers, the two orchs and the observer."

B0.8 - pin: R2.1 "The worker: a one-turn, headless instance of its own, not tied to an IDE."

B0.9 - pin: R2.4 "The link to the user's git."

B0.10 - pin: R2.9 "The two orchs: one doing its job, one hydrated and waiting."

B0.11 - pin: R2.10 "The observer, which is more like a watchdog."

B1.2 **B1.2** Every running part of Keel is a worker: an orch, a builder, an audit, a judge and the observer are each one worker, and what makes one differ from another is the handler it was handed.

B0.12 - pin: R2.1 "The worker: a one-turn, headless instance of its own, not tied to an IDE."

B0.13 - pin: R2.2 "The handlers: for the audit, the judge, the builder and the rest; the orch is itself a handler."

B0.14 - pin: R3.5 "An orch spins up the correct headless worker for each role, hands it its handler, and points it to its hydration block for the stack."

B0.15 - pin: R8.1 "Keel is hydration and blink done by LLM handlers."

B0.16 - note: BOT WORDS: follows 'just all LLM handlers' (L7). That the observer is a worker with a handler of its own is the seat's reading; the prose does not say so in those words.

B1.3 **B1.3** No worker keeps the state of the build. What must outlast a worker is in Arch, in the user's git, or in a handoff given to the next worker.

B0.17 - pin: R1.2 "In a Keel build, Arch handles the state and the provenance, and the LLMs do only the cognition."

B0.18 - pin: R5.1 "Arch is where the state and the provenance of a build are handled; no LLM worker does that."

B0.19 - pin: R3.1 "A worker ends after its one turn."

B0.20 - pin: R6.6 "The observer's handoff."

B1.4 **B1.4** Keel reaches Arch through Arch's own interface, each role with a sign-in of its own.

B0.21 - pin: R5.1 "Arch is where the state and the provenance of a build are handled; no LLM worker does that."

B0.22 - note: BOT WORDS: a sign-in per role is the seat's design, after the way the owner gave the architect and the builder seats their own sign-ins on 12-19. The open question on R5.1 (what an orch and an observer may write) carries here.

B1.5 **B1.5** Keel reaches a user's git only through the link, with the creds that user set up; it never uses the owner's GitHub for a user's build.

B0.23 - pin: R3.22 "The link goes to the user's own GitHub, git or GitLab, and not to the owner's GitHub."

B0.24 - pin: R5.3 "The builders reach a user's git only with the creds that user set up."

B1.6 **B1.6** The tool a worker runs on is named in one place only, the worker runner, so that the tool can be changed without a handler changing.

B0.25 - pin: R3.3 "The tool a worker runs on is not fixed: claude -p may be the wrong tool, sys or daemons were used before, and daemons were needed for a worker to use tooling while headless."

B0.26 - pin: R3.2 "A worker is headless and is able to use tooling to build with."

B0.27 - note: BOT WORDS: a design choice made because R3.3 is open.

B1.7 **B1.7** Keel runs on one machine, which the owner names. This blueprint names no machine, host name or address.

B0.28 - pin: R3.6 "Two orchs are always alive inside the build stack."

B0.29 - note: The open question on R3.6 carries here.

B1.8 **B1.8** Each worker has a context of its own that ends with it. No context is shared between workers or carried from one to the next, so tokens never accumulate as a group.

B0.30 - pin: R8.2 "Workers never accumulate tokens as a group, as an IDE worker does."

B0.31 - pin: R3.1 "A worker ends after its one turn."

B0.32 - pin: R2.1 "The worker: a one-turn, headless instance of its own, not tied to an IDE."

B1.9 **B1.9** Keel's orch is designed fresh from the outline; it is not taken from the Nexus orch.

B0.33 - pin: R8.4 "The Nexus orch is the one part that never worked that great; Keel's orch is expected to be more of a fight than the whole rest of the build."

B0.34 - note: BOT WORDS: the seat's choice, after the owner's standing rule of 12-14 never to propose reusing what was found broken. The open question on R8.4 (what went wrong) carries here.

B1.10 **B1.10** Keel is a thing of its own, apart from the Arch server, so that it can be a separate product.

B0.35 - pin: R1.3 "Keel could be a separate product."

B0.36 - note: BOT WORDS: the seat's design from 'could be a separate product'. The open question on R1.3 carries here.

B0.37 ## B2 Components

B2.1 **B2.1** The worker runner: starts one headless worker, hands it a handler and a pointer to its hydration block, lets it use tooling, and lets it end after its one turn.

B0.38 - pin: R3.1 "A worker ends after its one turn."

B0.39 - pin: R3.2 "A worker is headless and is able to use tooling to build with."

B0.40 - pin: R3.5 "An orch spins up the correct headless worker for each role, hands it its handler, and points it to its hydration block for the stack."

B0.41 - note: The open question on R8.1 (what a program may do in Keel) carries here.

B2.2 **B2.2** The orch handler: tells an orch how to take a turn: spin up the next orch first, then each role's worker in order, and hand off at the end.

B0.42 - pin: R3.5 "An orch spins up the correct headless worker for each role, hands it its handler, and points it to its hydration block for the stack."

B0.43 - pin: R3.8 "An orch taking its turn spins up the next orch first, then the next builder, to whom it hands the next block, then the next judge, the audit and so on."

B0.44 - pin: R3.9 "The promoted orch starts the next turn based on the outcome of the last."

B2.3 **B2.3** The builder handler: build the block handed over, commit to the user's git, and never build an agent on a whim.

B0.45 - pin: R3.10 "The builder builds the block it was handed and commits to git."

B0.46 - pin: R3.11 "The builders reach the user's git with the creds the user set up, to commit, push, roll back files and so on."

B0.47 - pin: R8.3 "The builder never builds an agent on a whim."

B0.48 - note: BOT WORDS: the Arch server already has a builder handler; whether Keel's starts from it is the owner's to say.

B2.4 **B2.4** The audit handler: audit the commit before the push. It is the owner's hand-done audit handler; no seat writes it.

B0.49 - pin: R3.12 "The audit audits before the push, to make sure the work will pass the git."

B0.50 - pin: R1.4 "Keel is to send its first build out once the owner's hand-done audit handlers are done with Pulse."

B0.51 - note: BOT WORDS: reads 'my hand-done audit handlers' (L6) as the audit handler Keel will use. Say so if that is wrong.

B2.5 **B2.5** The judge handler: judge the block live after the push, for its expected output and for being wired and working.

B0.52 - pin: R3.13 "The judge judges after the push, live: whether the block does its expected output, and whether it is wired and working live."

B0.53 - pin: R3.14 "On the judge's yes the pin is pushed in Arch, and the verdict and any provenance are written."

B2.6 **B2.6** The observer handler: watch the processes, flag what was not caught, and hand off after a full section or 100k tokens.

B0.54 - pin: R3.16 "The observer watches the processes."

B0.55 - pin: R3.17 "The observer says something when it sees something wrong that was not caught: a workaround, a passed turn that was wrong, anything cheated, not wired, or not observed live."

B0.56 - pin: R3.19 "The observer watches for a full section or 100k tokens."

B0.57 - pin: R3.21 "The observer hands off to the idle orch, which spins up another observer as soon as the old one dies and hands the handoff back."

B2.7 **B2.7** The git link: holds a user's creds and carries commit, push and roll back of files to that user's GitHub, git or GitLab.

B0.58 - pin: R2.4 "The link to the user's git."

B0.59 - pin: R3.11 "The builders reach the user's git with the creds the user set up, to commit, push, roll back files and so on."

B0.60 - pin: R3.22 "The link goes to the user's own GitHub, git or GitLab, and not to the owner's GitHub."

B0.61 - pin: R3.23 "A user sets up their own creds for their git."

B2.8 **B2.8** The pin: one atomic pin for a build, in Arch, pushed forward on a yes and moved back on a failed live test.

B0.62 - pin: R2.8 "The atomic pin."

B0.63 - pin: R3.14 "On the judge's yes the pin is pushed in Arch, and the verdict and any provenance are written."

B0.64 - pin: R3.15 "A pushed build that fails live testing has its pin moved back and its block run again."

B0.65 - note: BOT WORDS: Arch gives a seat a way to read a stack and a way for a judge to write a verdict; this seat knows of no call that pushes a pin, so one may have to be added to Arch. The open question on R3.14 (what the pin in Arch is, and who pushes it) carries here.

B2.9 **B2.9** The handler maker: builds a new handler for a larger agentic process when a user asks for one, and takes in a handler a user adds.

B0.66 - pin: R2.11 "The building of more handlers."

B0.67 - pin: R3.24 "Keel can build more handlers for larger agentic processes."

B0.68 - pin: R3.25 "A user can add agentic handlers they want to have."

B0.69 - pin: R3.26 "A user who wants an agentic worker has his worker build it, or makes an Arch stack to build it."

B2.10 **B2.10** The hydration block of a worker is drawn from the Arch stack, for the block in hand.

B0.70 - pin: R2.3 "The hydration block: what a worker is pointed to, for the stack."

B0.71 - pin: R6.2 "A hydration block for the stack, for each worker spun up."

B0.72 - pin: R1.2 "In a Keel build, Arch handles the state and the provenance, and the LLMs do only the cognition."

B0.73 - note: BOT WORDS: the seat takes option (a) of the open question on R6.2, because Arch handles state (L8). That question still carries here.

B2.11 **B2.11** A worker is hydrated with its handler and its hydration block; it does not do a full blink.

B0.74 - pin: R3.4 "A worker does not do a full blink."

B0.75 - pin: R3.5 "An orch spins up the correct headless worker for each role, hands it its handler, and points it to its hydration block for the stack."

B0.76 - note: The open question on R3.4 carries here.

B0.77 ## B3 Names and the file tree

B3.1 **B3.1** The role names are written exactly: orch, builder, audit, judge, observer. The observer keeps that name though it is more like a watchdog.

B0.78 - pin: R2.5 "The builder."

B0.79 - pin: R2.6 "The audit."

B0.80 - pin: R2.7 "The judge."

B0.81 - pin: R2.9 "The two orchs: one doing its job, one hydrated and waiting."

B0.82 - pin: R2.10 "The observer, which is more like a watchdog."

B3.2 **B3.2** Of the two orchs, the one doing its job is the live orch and the one waiting is the idle orch; the idle orch is promoted when the live orch dies.

B0.83 - pin: R3.7 "One orch does its job while the other, hydrated, waits a turn for its turn to do the same thing."

B0.84 - pin: R4.4 "The hand-over between orchs: the live orch dies, the other is promoted, a new orch spins up and hydrates, and everyone else dies."

B0.85 - pin: R3.21 "The observer hands off to the idle orch, which spins up another observer as soon as the old one dies and hands the handoff back."

B3.3 **B3.3** The unit of work is the block, the unit of a hand-over is the turn, and the observer's unit is the section.

B0.86 - pin: R3.10 "The builder builds the block it was handed and commits to git."

B0.87 - pin: R3.9 "The promoted orch starts the next turn based on the outcome of the last."

B0.88 - pin: R3.19 "The observer watches for a full section or 100k tokens."

B0.89 - note: The open question on R3.10 (what a block is) carries here.

B3.4 **B3.4** One handler is one file, named for its role: ORCH-HANDLER.md, BUILDER-HANDLER.md, AUDIT-HANDLER.md, JUDGE-HANDLER.md, OBSERVER-HANDLER.md.

B0.90 - pin: R6.1 "A handler for each role."

B0.91 - pin: R2.2 "The handlers: for the audit, the judge, the builder and the rest; the orch is itself a handler."

B0.92 - note: BOT WORDS: named after the Arch server's BUILDER-HANDLER.md and the handler files of 12-18.

B3.5 **B3.5** Keel's own tree has three folders: handlers (the five above), added-handlers (those Keel built or a user added), and runner (the worker runner). It has no folder for state.

B0.93 - pin: R6.1 "A handler for each role."

B0.94 - pin: R2.11 "The building of more handlers."

B0.95 - pin: R2.1 "The worker: a one-turn, headless instance of its own, not tied to an IDE."

B0.96 - pin: R1.2 "In a Keel build, Arch handles the state and the provenance, and the LLMs do only the cognition."

B0.97 - note: BOT WORDS: the folder names are the seat's.

B3.6 **B3.6** The name is written Keel.

B0.98 - pin: R1.1 "Keel is a build stack for Arch: it has the handlers, the two orchs and the observer."

B0.99 - note: BOT WORDS: the owner named the Arch stack 'Keel' on 12-19 23:24 CST; his chat words write KEEL. The seat follows the stack's name.

B0.100 ## B4 Records

B4.1 **B4.1** The outcome of a turn: the block, the judge's answer (yes, or failed live), and where the pin stands.

B0.101 - pin: R6.3 "The outcome of the last turn."

B0.102 - pin: R3.9 "The promoted orch starts the next turn based on the outcome of the last."

B0.103 - pin: R4.2 "The judge says yes: the pin is pushed in Arch, the turn is handed off to the other orch, the verdict and any provenance are written, and the one that did so dies."

B0.104 - pin: R4.3 "The build fails live testing: the pin is moved back and the block is run again."

B0.105 - note: BOT WORDS: the three fields are the seat's, each from a prose line (L19, L24, L25 and L26). The open question on R3.9 (where the outcome is kept and read) carries here.

B4.2 **B4.2** The pin: the block of the stack that the build stands at.

B0.106 - pin: R6.4 "The pin in Arch."

B0.107 - pin: R3.14 "On the judge's yes the pin is pushed in Arch, and the verdict and any provenance are written."

B0.108 - pin: R3.15 "A pushed build that fails live testing has its pin moved back and its block run again."

B0.109 - note: The open question on R3.14 carries here.

B4.3 **B4.3** The verdict and the provenance are Arch's own records; Keel keeps no copy of them.

B0.110 - pin: R6.5 "The judge's verdict, and provenance if any."

B0.111 - pin: R1.2 "In a Keel build, Arch handles the state and the provenance, and the LLMs do only the cognition."

B4.4 **B4.4** The observer's handoff: how far it had watched (the section, the tokens counted) and the flags not yet checked.

B0.112 - pin: R6.6 "The observer's handoff."

B0.113 - pin: R6.8 "The measure of what the observer has watched: the section and the tokens."

B0.114 - pin: R3.18 "The observer tells the judge and the audit that they have a problem, and they check it out."

B0.115 - note: BOT WORDS: the fields are the seat's.

B4.5 **B4.5** A flag: the turn and the block it is about, and which kind of wrong it is: a workaround, a passed turn that was wrong, cheated, not wired, or not observed live.

B0.116 - pin: R3.17 "The observer says something when it sees something wrong that was not caught: a workaround, a passed turn that was wrong, anything cheated, not wired, or not observed live."

B0.117 - pin: R3.18 "The observer tells the judge and the audit that they have a problem, and they check it out."

B4.6 **B4.6** The hydration block: one for each worker spun up, for the stack and the block in hand.

B0.118 - pin: R6.2 "A hydration block for the stack, for each worker spun up."

B0.119 - pin: R2.3 "The hydration block: what a worker is pointed to, for the stack."

B4.7 **B4.7** A user's creds are kept by the git link only; they are never in a handler, a hydration block, a handoff, a flag or an outcome.

B0.120 - pin: R6.7 "The user's creds for their git."

B0.121 - pin: R5.3 "The builders reach a user's git only with the creds that user set up."

B0.122 - note: BOT WORDS: a common-sense rule the prose does not state (seat 1 raised it as its gap 7). The open question on R3.23 carries here.

B4.8 **B4.8** A handler on record: its role and its text.

B0.123 - pin: R6.1 "A handler for each role."

B0.124 - note: The open question on R3.25 (whether handlers are kept by version) carries here.

B0.125 ## B5 Interfaces

B5.1 **B5.1** Orch to worker runner: start a worker for a role, with that role's handler and a pointer to its hydration block.

B0.126 - pin: R3.5 "An orch spins up the correct headless worker for each role, hands it its handler, and points it to its hydration block for the stack."

B5.2 **B5.2** Worker to Arch: each worker reads what its level may read; the judge writes its verdict and provenance.

B0.127 - pin: R5.1 "Arch is where the state and the provenance of a build are handled; no LLM worker does that."

B0.128 - pin: R5.2 "The verdict written on a yes is the judge's own."

B5.3 **B5.3** Builder to git link: commit, push, roll back files.

B0.129 - pin: R3.11 "The builders reach the user's git with the creds the user set up, to commit, push, roll back files and so on."

B0.130 - note: The open question on R4.1 (who does the push) carries here.

B5.4 **B5.4** Judge to the live build: look at the pushed block working live.

B0.131 - pin: R3.13 "The judge judges after the push, live: whether the block does its expected output, and whether it is wired and working live."

B0.132 - note: The open question on R3.13 (where live is, and how the judge knows the push has landed) carries here.

B5.5 **B5.5** To the pin, two acts: push it on a yes; move it back on a failed live test.

B0.133 - pin: R3.14 "On the judge's yes the pin is pushed in Arch, and the verdict and any provenance are written."

B0.134 - pin: R3.15 "A pushed build that fails live testing has its pin moved back and its block run again."

B5.6 **B5.6** Live orch to idle orch: the handoff at the end of a turn.

B0.135 - pin: R4.2 "The judge says yes: the pin is pushed in Arch, the turn is handed off to the other orch, the verdict and any provenance are written, and the one that did so dies."

B0.136 - pin: R4.4 "The hand-over between orchs: the live orch dies, the other is promoted, a new orch spins up and hydrates, and everyone else dies."

B5.7 **B5.7** Observer to idle orch, and idle orch to the next observer: the observer's handoff, out and back.

B0.137 - pin: R3.21 "The observer hands off to the idle orch, which spins up another observer as soon as the old one dies and hands the handoff back."

B0.138 - pin: R4.6 "The observer's hand-over: when it has watched a full section or 100k tokens and both orchs are alive, it hands off to the idle orch and dies; the idle orch spins up another observer and hands the handoff back."

B5.8 **B5.8** Observer to judge and audit: a flag.

B0.139 - pin: R3.18 "The observer tells the judge and the audit that they have a problem, and they check it out."

B0.140 - pin: R4.7 "A flag: the observer tells the judge and the audit of a problem, and they check it out."

B0.141 - note: The open question on R3.18 (who receives a flag, since a turn's judge and audit are dead when it ends) carries here.

B0.142 ## B6 Execution

B6.1 **B6.1** A build starts with two orchs alive: one live, one idle and hydrated.

B0.143 - pin: R3.6 "Two orchs are always alive inside the build stack."

B0.144 - pin: R3.7 "One orch does its job while the other, hydrated, waits a turn for its turn to do the same thing."

B0.145 - **Open question for the owner. Gap: nothing in the outline says who starts a build, or for which stack, which revision and from which block. Checked: R3.6, R3.7, R3.9, R1.4. Options: (a) you start it by hand, naming the stack, and it begins at the first block not yet pinned; (b) you name another way. Blocked: the first step of a build.**

B6.2 **B6.2** The live orch takes the next block from the outcome of the last turn.

B0.146 - pin: R3.9 "The promoted orch starts the next turn based on the outcome of the last."

B6.3 **B6.3** The live orch spins up the builder and hands him the block.

B0.147 - pin: R3.8 "An orch taking its turn spins up the next orch first, then the next builder, to whom it hands the next block, then the next judge, the audit and so on."

B0.148 - pin: R3.5 "An orch spins up the correct headless worker for each role, hands it its handler, and points it to its hydration block for the stack."

B6.4 **B6.4** The builder builds the block, commits, and ends.

B0.149 - pin: R3.10 "The builder builds the block it was handed and commits to git."

B0.150 - pin: R3.1 "A worker ends after its one turn."

B6.5 **B6.5** The live orch spins up the audit; the audit audits the commit and ends.

B0.151 - pin: R3.12 "The audit audits before the push, to make sure the work will pass the git."

B0.152 - pin: R7.1 "Nothing is pushed before the audit has audited it."

B6.6 **B6.6** The commit is pushed to the user's git.

B0.153 - pin: R4.1 "A turn: the builder builds the block and commits; the audit audits; the push; the judge judges live."

B0.154 - pin: R3.11 "The builders reach the user's git with the creds the user set up, to commit, push, roll back files and so on."

B0.155 - note: The open question on R4.1 (who does the push) carries here.

B6.7 **B6.7** The live orch spins up the judge; the judge judges the block live.

B0.156 - pin: R3.13 "The judge judges after the push, live: whether the block does its expected output, and whether it is wired and working live."

B6.8 **B6.8** On a yes: the pin is pushed in Arch, the verdict and any provenance are written, the turn is handed to the idle orch, and the live orch dies.

B0.157 - pin: R4.2 "The judge says yes: the pin is pushed in Arch, the turn is handed off to the other orch, the verdict and any provenance are written, and the one that did so dies."

B0.158 - pin: R7.2 "The pin is pushed in Arch only after the judge has judged the block live and said yes."

B6.9 **B6.9** On a failed live test: the pin is moved back and the block is run again.

B0.159 - pin: R4.3 "The build fails live testing: the pin is moved back and the block is run again."

B0.160 - pin: R7.3 "A build that fails live testing does not keep its pin."

B6.10 **B6.10** The idle orch is promoted. Its first act is to spin up the next orch, which hydrates and becomes the idle orch.

B0.161 - pin: R4.4 "The hand-over between orchs: the live orch dies, the other is promoted, a new orch spins up and hydrates, and everyone else dies."

B0.162 - pin: R4.5 "The promoted orch's turn: it spins up the next orch first, then the builder with the next block, then the judge, the audit and so on."

B6.11 **B6.11** Every worker of the finished turn is dead before the next turn's builder is spun up.

B0.163 - pin: R4.4 "The hand-over between orchs: the live orch dies, the other is promoted, a new orch spins up and hydrates, and everyone else dies."

B6.12 **B6.12** The observer runs beside the turns and is not ended by a turn: it watches the processes for a full section or 100k tokens.

B0.164 - pin: R3.16 "The observer watches the processes."

B0.165 - pin: R3.19 "The observer watches for a full section or 100k tokens."

B6.13 **B6.13** When the observer sees something wrong that was not caught, it raises a flag to the judge and the audit, and they check it.

B0.166 - pin: R3.17 "The observer says something when it sees something wrong that was not caught: a workaround, a passed turn that was wrong, anything cheated, not wired, or not observed live."

B0.167 - pin: R3.18 "The observer tells the judge and the audit that they have a problem, and they check it out."

B0.168 - pin: R4.7 "A flag: the observer tells the judge and the audit of a problem, and they check it out."

B6.14 **B6.14** At the end of its watch the observer waits until both orchs are alive, hands its handoff to the idle orch and dies; the idle orch spins up the next observer and gives it the handoff.

B0.169 - pin: R3.20 "The observer dies only while both orchs are alive."

B0.170 - pin: R4.6 "The observer's hand-over: when it has watched a full section or 100k tokens and both orchs are alive, it hands off to the idle orch and dies; the idle orch spins up another observer and hands the handoff back."

B0.171 ## B7 What relies on what

B7.1 **B7.1** Every role relies on the worker runner and on its own handler.

B0.172 - pin: R3.5 "An orch spins up the correct headless worker for each role, hands it its handler, and points it to its hydration block for the stack."

B0.173 - pin: R6.1 "A handler for each role."

B7.2 **B7.2** The audit relies on the builder's commit, the push relies on the audit, and the judge relies on the push.

B0.174 - pin: R4.1 "A turn: the builder builds the block and commits; the audit audits; the push; the judge judges live."

B0.175 - pin: R7.1 "Nothing is pushed before the audit has audited it."

B7.3 **B7.3** The pin relies on the judge's yes.

B0.176 - pin: R7.2 "The pin is pushed in Arch only after the judge has judged the block live and said yes."

B7.4 **B7.4** The next turn relies on the outcome of the last.

B0.177 - pin: R3.9 "The promoted orch starts the next turn based on the outcome of the last."

B7.5 **B7.5** A hand-over relies on the idle orch being alive and hydrated before the live orch dies.

B0.178 - pin: R3.7 "One orch does its job while the other, hydrated, waits a turn for its turn to do the same thing."

B0.179 - pin: R4.4 "The hand-over between orchs: the live orch dies, the other is promoted, a new orch spins up and hydrates, and everyone else dies."

B7.6 **B7.6** The observer's death relies on both orchs being alive.

B0.180 - pin: R3.20 "The observer dies only while both orchs are alive."

B7.7 **B7.7** Keel is built in this order, each piece on the ones before it: the worker runner, the handlers, the hydration block, the git link, the builder, the audit, the judge, the pin, the two orchs, the observer, the handler maker.

B0.181 - pin: R2.1 "The worker: a one-turn, headless instance of its own, not tied to an IDE."

B0.182 - pin: R2.2 "The handlers: for the audit, the judge, the builder and the rest; the orch is itself a handler."

B0.183 - pin: R2.3 "The hydration block: what a worker is pointed to, for the stack."

B0.184 - pin: R2.4 "The link to the user's git."

B0.185 - pin: R2.5 "The builder."

B0.186 - pin: R2.6 "The audit."

B0.187 - pin: R2.7 "The judge."

B0.188 - pin: R2.8 "The atomic pin."

B0.189 - pin: R2.9 "The two orchs: one doing its job, one hydrated and waiting."

B0.190 - pin: R2.10 "The observer, which is more like a watchdog."

B0.191 - pin: R2.11 "The building of more handlers."

B0.192 ## B8 Roles enforced where

B8.1 **B8.1** What a role may read and write in Arch is enforced by Arch, by the level of that role's sign-in, and not by the role's handler.

B0.193 - pin: R5.1 "Arch is where the state and the provenance of a build are handled; no LLM worker does that."

B0.194 - note: BOT WORDS: the seat's design; Arch has such levels today for a builder, a judge and an audit. The open question on R5.1 carries here.

B8.2 **B8.2** Only the judge's worker writes a verdict.

B0.195 - pin: R5.2 "The verdict written on a yes is the judge's own."

B8.3 **B8.3** The order audit, push, judge is enforced by the orch: it spins up one worker at a time, in that order.

B0.196 - pin: R4.1 "A turn: the builder builds the block and commits; the audit audits; the push; the judge judges live."

B0.197 - pin: R3.8 "An orch taking its turn spins up the next orch first, then the next builder, to whom it hands the next block, then the next judge, the audit and so on."

B0.198 - pin: R7.1 "Nothing is pushed before the audit has audited it."

B0.199 - note: BOT WORDS: L19 lists the judge before the audit when it says what the orch spins up; L23 and L24 say when each acts. The seat follows L23 and L24.

B8.4 **B8.4** Which git a worker can reach is enforced by the git link: it holds only the creds that user set up.

B0.200 - pin: R5.3 "The builders reach a user's git only with the creds that user set up."

B0.201 - pin: R3.22 "The link goes to the user's own GitHub, git or GitLab, and not to the owner's GitHub."

B8.5 **B8.5** The rule that the builder builds no agent on a whim is in the builder handler; a new handler comes only from the handler maker, on a user's asking.

B0.202 - pin: R8.3 "The builder never builds an agent on a whim."

B0.203 - pin: R3.26 "A user who wants an agentic worker has his worker build it, or makes an Arch stack to build it."

B8.6 **B8.6** A handler a user adds is kept apart from the five core handlers.

B0.204 - pin: R5.4 "Adding a handler is open to a user."

B0.205 - pin: R3.25 "A user can add agentic handlers they want to have."

B0.206 - note: The open question on R3.25 (whether an added handler may replace a core role) carries here.

B0.207 ## B9 Failure and recovery

B9.1 **B9.1** A build that fails live testing: the pin is moved back and the block is run again.

B0.208 - pin: R3.15 "A pushed build that fails live testing has its pin moved back and its block run again."

B0.209 - pin: R4.3 "The build fails live testing: the pin is moved back and the block is run again."

B0.210 - note: The open question on R3.15 carries here: how many times, as a setting the owner sets, and what happens to data.

B9.2 **B9.2** The audit finds the commit will not pass: nothing is pushed.

B0.211 - pin: R7.1 "Nothing is pushed before the audit has audited it."

B0.212 - note: The open question on R3.12 (what happens after the audit's no) carries here.

B9.3 **B9.3** Because no worker keeps the state of the build, a worker that died can be replaced by a fresh one that starts from Arch, the user's git and the last handoff.

B0.213 - pin: R1.2 "In a Keel build, Arch handles the state and the provenance, and the LLMs do only the cognition."

B0.214 - pin: R5.1 "Arch is where the state and the provenance of a build are handled; no LLM worker does that."

B0.215 - pin: R3.1 "A worker ends after its one turn."

B0.216 - **Open question for the owner. Gap: nothing in the outline says who notices a worker that hangs or dies in the middle of a turn, or what happens when both orchs are gone at once (a restart of the machine). Checked: R3.6, R3.7, R3.20, R4.4. Options: (a) the idle orch notices the live orch, the live orch notices its workers, and you restart Keel by hand if both are gone; (b) the observer notices all of it; (c) you name it. Blocked: the lines for each unplanned death, and any time limit on a worker (a setting of yours, the seat writes no number).**

B9.4 **B9.4** A flag is settled by the judge and the audit checking it.

B0.217 - pin: R3.18 "The observer tells the judge and the audit that they have a problem, and they check it out."

B0.218 - note: The open question on R3.18 carries here: who decides when the observer still disagrees, and whether building holds meanwhile.

B0.219 ## B10 Gates

B10.1 **B10.1** The audit gate: before the push.

B0.220 - pin: R7.1 "Nothing is pushed before the audit has audited it."

B10.2 **B10.2** The judge gate: after the push, live, for the expected output and for being wired and working.

B0.221 - pin: R7.2 "The pin is pushed in Arch only after the judge has judged the block live and said yes."

B10.3 **B10.3** The pin gate: the pin moves forward only on the judge's yes and moves back on a failed live test.

B0.222 - pin: R7.2 "The pin is pushed in Arch only after the judge has judged the block live and said yes."

B0.223 - pin: R7.3 "A build that fails live testing does not keep its pin."

B10.4 **B10.4** The observer: oversight across turns, over what the gates passed.

B0.224 - pin: R7.4 "The observer is the oversight over the judge and the audit: it says what they did not catch."

B10.5 **B10.5** The building of Keel itself stops at three proofs, in build order: a worker that is one-turn, headless and able to use tooling; a hand-over between two orchs; a pin pushed and moved back.

B0.225 - pin: R3.1 "A worker ends after its one turn."

B0.226 - pin: R3.2 "A worker is headless and is able to use tooling to build with."

B0.227 - pin: R4.4 "The hand-over between orchs: the live orch dies, the other is promoted, a new orch spins up and hydrates, and everyone else dies."

B0.228 - pin: R3.15 "A pushed build that fails live testing has its pin moved back and its block run again."

B0.229 - pin: R7.4 "The observer is the oversight over the judge and the audit: it says what they did not catch."

B0.230 - note: BOT WORDS: the three stops are the seat's proposal. The open question on R7.4 carries here.

B10.6 **B10.6** Keel's first build goes out only after the owner's hand-done audit handlers are done with Pulse.

B0.231 - pin: R1.4 "Keel is to send its first build out once the owner's hand-done audit handlers are done with Pulse."
