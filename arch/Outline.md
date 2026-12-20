# Keel · Outline

R0.1 # Keel: outline (offline, not in Arch)

R0.2 2026-12-20 01:02 CST (clock read). Written by Claude-arch, the architect seat of the Keel stack. Nothing here is in Arch; the Keel stack is still r1 and empty.

R0.3 - **What is whose.** The wording of every R line is BOT WORDS. Under each line, each pin names the prose line that justifies it, and the quoted text after it is OWNER WORDS as written in `Keel-Prose.md`. A note says OWNER WORDS or BOT WORDS at its start.

R0.4 - **Counts.** 68 outline lines in 8 sections. All 32 prose statements and the title are covered. 23 lines carry an open question for the owner; they are in bold on the line they touch.

R0.5 - **The questions are the gaps in the cut list.** Recording against `Downloads\KEEL-PROSE-CUT-LIST-2026-12-19.md` answers them.

R0.6 ## R1 Purpose

R1.1 **R1.1** Keel is a build stack for Arch: it has the handlers, the two orchs and the observer.

R0.7 - pin: L1 "Keel"

R0.8 - pin: L3 "Keel is a build stack, and it could be a separate product."

R0.9 - pin: L4 "Keel has the handlers, the two orchs and the observer."

R0.10 - pin: L5 "The handlers are for the audit, the judge, the builder and the rest, for Arch."

R1.2 **R1.2** In a Keel build, Arch handles the state and the provenance, and the LLMs do only the cognition.

R0.11 - pin: L8 "Arch handles state and provenance for the build. The LLMs just do the cognition."

R1.3 **R1.3** Keel could be a separate product.

R0.12 - pin: L3 "it could be a separate product"

R0.13 - **Open question for the owner. Gap: the prose says Keel 'could be' a separate product; it does not say whether the first version is yours alone or is for other users too. Checked: L3, L35, L36, L38 (those three speak of 'a user'). Options: (a) yours alone first, a product later; (b) a product from the first version. Blocked: nothing in the turn; only the parts made for users other than you (their creds, their own handlers).**

R1.4 **R1.4** Keel is to send its first build out once the owner's hand-done audit handlers are done with Pulse.

R0.14 - pin: L6 "When my hand-done audit handlers are done with Pulse, we can send the first build out."

R0.15 - **Open question for the owner. Gap: the prose does not name the first build Keel sends out. Checked: L6. Options: (a) Pulse; (b) a small trial stack first, then Pulse. Blocked: nothing in the design; only the order of work.**

R0.16 ## R2 Every piece, in build order

R2.1 **R2.1** The worker: a one-turn, headless instance of its own, not tied to an IDE.

R0.17 - pin: L10 "Each claude -p is its own instance, not tied to an IDE."

R0.18 - pin: L11 "Basically we are spinning off workers. What we want is one-turn workers: a worker ends, and it does not accumulate tokens as a group, as an IDE worker does."

R0.19 - pin: L12 "headless"

R0.20 - note: BOT WORDS: the order of this section is the seat's build order, each piece needing only the pieces above it. The prose gives no build order.

R2.2 **R2.2** The handlers: for the audit, the judge, the builder and the rest; the orch is itself a handler.

R0.21 - pin: L5 "The handlers are for the audit, the judge, the builder and the rest, for Arch."

R0.22 - pin: L16 "The orch is the handler"

R0.23 - pin: L7 "Keel is basically hydration and blink, just all LLM handlers."

R0.24 - **Open question for the owner. Gap: the prose ends the list of roles with 'and the rest'; it does not say whether there is any role besides the orch, the builder, the audit, the judge and the observer. Checked: L4, L5, L16, L19. Options: (a) those five and no more; (b) you name the others (for one: who answers a builder's question when the stack does not settle it). Blocked: a handler for any role not named.**

R2.3 **R2.3** The hydration block: what a worker is pointed to, for the stack.

R0.25 - pin: L18 "its hydration block for the stack"

R2.4 **R2.4** The link to the user's git.

R0.26 - pin: L35 "Keel has a direct link to git: not my GitHub, but the user's GitHub, git or GitLab."

R2.5 **R2.5** The builder.

R0.27 - pin: L16 "builder"

R0.28 - pin: L22 "The builder builds and commits to git."

R2.6 **R2.6** The audit.

R0.29 - pin: L16 "audit"

R0.30 - pin: L23 "The audit audits before the push, just to make sure it will pass the git."

R2.7 **R2.7** The judge.

R0.31 - pin: L16 "judge"

R0.32 - pin: L24 "The judge judges after the push, live: does it do its expected output, is it wired and working live?"

R2.8 **R2.8** The atomic pin.

R0.33 - pin: L26 "atomic pins"

R0.34 - pin: L25 "the pin in the Arch"

R2.9 **R2.9** The two orchs: one doing its job, one hydrated and waiting.

R0.35 - pin: L15 "There are always two claude -p alive inside the build stack."

R0.36 - pin: L17 "Why two: one is doing its job, and the other is hydrated, waiting a turn for its turn to do the same thing."

R2.10 **R2.10** The observer, which is more like a watchdog.

R0.37 - pin: L4 "the observer"

R0.38 - pin: L29 "It is called the observer, but it is more like a watchdog."

R2.11 **R2.11** The building of more handlers.

R0.39 - pin: L38 "Keel has the ability to build more handlers for larger agentic processes, and a user can add agentic handlers they want to have."

R0.40 ## R3 What each piece must do

R3.1 **R3.1** A worker ends after its one turn.

R0.41 - pin: L11 "one-turn workers: a worker ends"

R3.2 **R3.2** A worker is headless and is able to use tooling to build with.

R0.42 - pin: L12 "to be able to use tooling to build with but still be headless"

R3.3 **R3.3** The tool a worker runs on is not fixed: claude -p may be the wrong tool, sys or daemons were used before, and daemons were needed for a worker to use tooling while headless.

R0.43 - pin: L12 "Maybe claude -p is the wrong tool. We used sys to do it before, or maybe daemons. If I remember correctly, we had to use daemons to get the workers to be able to use tooling to build with but still be headless."

R0.44 - pin: L10 "Each claude -p is its own instance, not tied to an IDE."

R0.45 - note: BOT WORDS, seat 1's findings of 12-19, not tested by this seat: the installed claude has headless permission flags (--permission-mode, --allowedTools, --disallowedTools); a search of the systemd units on the hub, hp and hp2 found none that starts claude -p, so where the earlier daemon setup lived is not known.

R0.46 - **Open question for the owner. Gap: the prose names claude -p, sys and daemons and settles on none. Checked: L10, L12, L15. Options: (a) you name the tool; (b) the architect may choose it, so long as each worker is one turn, headless, able to use tooling, and gathers no tokens as a group. Blocked: any spec line that names the command that starts a worker.**

R3.4 **R3.4** A worker does not do a full blink.

R0.47 - pin: L13 "The workers will not be doing a full blink."

R0.48 - **Open question for the owner. Gap: the prose says not a full blink; it does not say which part of a blink a worker does do. Checked: L7, L13, L18. Options: (a) none: a worker gets its handler and its hydration block and nothing else; (b) you name the part. Blocked: what a worker writes back before it ends, beyond what L22 to L25 say.**

R3.5 **R3.5** An orch spins up the correct headless worker for each role, hands it its handler, and points it to its hydration block for the stack.

R0.49 - pin: L16 "The orch is the handler that spins up the correct headless judge, builder, audit and the rest."

R0.50 - pin: L18 "The orch's job is spinning up a headless, handing it its handler, and pointing it to its hydration block for the stack."

R3.6 **R3.6** Two orchs are always alive inside the build stack.

R0.51 - pin: L15 "There are always two claude -p alive inside the build stack."

R0.52 - **Open question for the owner. Gap: the prose does not say whether 'always' means day and night or only while a build is on, nor on which machine Keel runs. Checked: L15, L17. Options: for 'always': (a) only while a build is on, started and stopped by you; (b) day and night. For the machine: you name it; the seat names no machine, host name or address. Blocked: how Keel is started and stopped, and every line that names where it runs.**

R3.7 **R3.7** One orch does its job while the other, hydrated, waits a turn for its turn to do the same thing.

R0.53 - pin: L17 "Why two: one is doing its job, and the other is hydrated, waiting a turn for its turn to do the same thing."

R3.8 **R3.8** An orch taking its turn spins up the next orch first, then the next builder, to whom it hands the next block, then the next judge, the audit and so on.

R0.54 - pin: L19 "The next orch spins up the next orch first. Then it spins up the next builder and hands him the next block, then spins up the next judge, the audit, and so on."

R3.9 **R3.9** The promoted orch starts the next turn based on the outcome of the last.

R0.55 - pin: L20 "The promoted orch starts the next turn based on the outcome of the last."

R0.56 - **Open question for the owner. Gap: the prose does not say what the outcome of a turn is made of, or where the promoted orch reads it. Checked: L8, L20, L25. Options: (a) it reads it from Arch only, since Arch handles state; (b) it reads the handoff the dying orch gives it; (c) both. Blocked: the record of a turn.**

R3.10 **R3.10** The builder builds the block it was handed and commits to git.

R0.57 - pin: L22 "The builder builds and commits to git."

R0.58 - pin: L19 "hands him the next block"

R0.59 - **Open question for the owner. Gap: the prose does not say what a block is. Checked: L19, L26, L32. Options: (a) one spec line of the Arch stack; (b) one section; (c) something else you name. Blocked: what one turn covers, and what the pin counts.**

R3.11 **R3.11** The builders reach the user's git with the creds the user set up, to commit, push, roll back files and so on.

R0.60 - pin: L36 "A user can set up their creds so that the builders can get there to commit, push, roll back files and so on."

R3.12 **R3.12** The audit audits before the push, to make sure the work will pass the git.

R0.61 - pin: L23 "The audit audits before the push, just to make sure it will pass the git."

R0.62 - **Open question for the owner. Gap: the prose does not say what 'pass the git' checks, or what happens when the audit says no. Checked: L23, L26. Options on a no: (a) the same builder mends it in the same turn; (b) the turn ends and the block is run again with a new builder. Blocked: the audit handler's checks, and the path after a no.**

R3.13 **R3.13** The judge judges after the push, live: whether the block does its expected output, and whether it is wired and working live.

R0.63 - pin: L24 "The judge judges after the push, live: does it do its expected output, is it wired and working live?"

R0.64 - **Open question for the owner. Gap: for a user's build the prose does not say where 'live' is, or how the judge knows the push has landed there before it judges. Checked: L24, L35, L36. Options: (a) the user gives Keel the live address and the way to tell a push has landed; (b) Keel puts the build live itself, in a way you name. Blocked: the judge handler's first step.**

R3.14 **R3.14** On the judge's yes the pin is pushed in Arch, and the verdict and any provenance are written.

R0.65 - pin: L25 "If yes: push the pin in the Arch and hand off to the other orch, write its verdict and provenance if any, and die."

R0.66 - **Open question for the owner. Gap: L25 does not say who pushes the pin, the judge or the orch, or what the pin in Arch is. Checked: L24, L25, L26. Options for who: (a) the judge pushes the pin and writes its verdict, then the orch hands off; (b) the judge writes its verdict and the orch pushes the pin. Options for what: (a) the judge's verdict of pass on the block's line; (b) a mark on the line that names the commit that built it; (c) something else you name. Blocked: the write path into Arch.**

R3.15 **R3.15** A pushed build that fails live testing has its pin moved back and its block run again.

R0.67 - pin: L26 "My builds use atomic pins, so a pushed build that fails live testing can just move the pin back and run the block again."

R0.68 - **Open question for the owner. Gap: the prose does not say who moves the pin back, how many times a block is run again before Keel stops and calls a person, or what happens to data the block changed (moving a pin back puts code back, not data). Checked: L25, L26. Options: the count is a setting you set (the seat writes no number); for data, you say what a pin covers. Blocked: the path after a failed live test.**

R3.16 **R3.16** The observer watches the processes.

R0.69 - pin: L30 "It watches the processes"

R0.70 - **Open question for the owner. Gap: the prose does not say what the observer may read to watch the processes. Checked: L30, L32. Options: (a) what each worker was given and what it did; (b) the commits and the live result as well; (c) you name it. Blocked: the observer handler.**

R3.17 **R3.17** The observer says something when it sees something wrong that was not caught: a workaround, a passed turn that was wrong, anything cheated, not wired, or not observed live.

R0.71 - pin: L30 "It watches the processes and says something when it sees something wrong that something didn't catch: a workaround, a passed turn that was wrong, anything that is cheated, not wired, or not observed live."

R3.18 **R3.18** The observer tells the judge and the audit that they have a problem, and they check it out.

R0.72 - pin: L31 "It tells the judge and the audit that they have a problem here, it thinks. Then they check it out."

R0.73 - **Open question for the owner. Gap: the judge and audit of a turn are dead when the turn ends, so the prose does not say who receives a flag, whether building holds while it is checked, or who decides when the observer still disagrees. Checked: L27, L30, L31. Options for who receives it: (a) the orch spins up a fresh judge and audit and hands them the flag; (b) the flag waits for the next turn's judge and audit. Blocked: how a flag is delivered and closed.**

R3.19 **R3.19** The observer watches for a full section or 100k tokens.

R0.74 - pin: L32 "The only thing that has a weird schedule is the observer: it watches for a full section or 100k tokens."

R0.75 - **Open question for the owner. Gap: the prose does not say whether it is whichever comes first, or whose 100k tokens are counted. Checked: L32, L33. Options: (a) whichever comes first, counting the observer's own tokens; (b) whichever comes first, counting the tokens of the workers it watched. Blocked: when the observer hands off.**

R3.20 **R3.20** The observer dies only while both orchs are alive.

R0.76 - pin: L33 "The observer only dies while both orchs are alive"

R3.21 **R3.21** The observer hands off to the idle orch, which spins up another observer as soon as the old one dies and hands the handoff back.

R0.77 - pin: L33 "The observer only dies while both orchs are alive. It hands off to the idle orch, who spins up another observer as soon as the other dies and hands the handoff back."

R3.22 **R3.22** The link goes to the user's own GitHub, git or GitLab, and not to the owner's GitHub.

R0.78 - pin: L35 "Keel has a direct link to git: not my GitHub, but the user's GitHub, git or GitLab."

R3.23 **R3.23** A user sets up their own creds for their git.

R0.79 - pin: L36 "A user can set up their creds"

R0.80 - **Open question for the owner. Gap: the prose does not say where a user's creds are kept or which roles may use them. Checked: L35, L36 (L36 says the builders). Options: (a) the builders only; (b) the builders to write, the audit and judge to read. Blocked: the creds store.**

R3.24 **R3.24** Keel can build more handlers for larger agentic processes.

R0.81 - pin: L38 "Keel has the ability to build more handlers for larger agentic processes"

R3.25 **R3.25** A user can add agentic handlers they want to have.

R0.82 - pin: L38 "a user can add agentic handlers they want to have"

R0.83 - **Open question for the owner. Gap: the prose does not say whether a handler a user adds may take the place of the orch, builder, audit, judge or observer, or whether handlers are kept by version. Checked: L38, L39. Options: (a) added handlers only add new roles, never replace the five; (b) a user may replace any. Blocked: where added handlers are kept and who may run them.**

R3.26 **R3.26** A user who wants an agentic worker has his worker build it, or makes an Arch stack to build it.

R0.84 - pin: L39 "The builder does not just build agents on a whim. If a user wants his builder to build an agentic worker, he can use his worker to build it, or he can make an Arch stack to build the agentic worker."

R0.85 ## R4 Flows

R4.1 **R4.1** A turn: the builder builds the block and commits; the audit audits; the push; the judge judges live.

R0.86 - pin: L22 "The builder builds and commits to git."

R0.87 - pin: L23 "The audit audits before the push, just to make sure it will pass the git."

R0.88 - pin: L24 "The judge judges after the push, live: does it do its expected output, is it wired and working live?"

R0.89 - note: BOT WORDS: your words of 22:40 list 'a builder, then an judge, audit'; your later words put the audit before the push and the judge after it. This line follows the later words.

R0.90 - **Open question for the owner. Gap: the prose does not say who does the push. Checked: L22, L23, L36 (L36 says the builders can push). Options: (a) the builder, in a second short turn after the audit; (b) the audit, once it is satisfied; (c) the orch. Blocked: the step between the audit and the judge.**

R4.2 **R4.2** The judge says yes: the pin is pushed in Arch, the turn is handed off to the other orch, the verdict and any provenance are written, and the one that did so dies.

R0.91 - pin: L25 "If yes: push the pin in the Arch and hand off to the other orch, write its verdict and provenance if any, and die."

R4.3 **R4.3** The build fails live testing: the pin is moved back and the block is run again.

R0.92 - pin: L26 "My builds use atomic pins, so a pushed build that fails live testing can just move the pin back and run the block again."

R4.4 **R4.4** The hand-over between orchs: the live orch dies, the other is promoted, a new orch spins up and hydrates, and everyone else dies.

R0.93 - pin: L27 "At the end of a turn the live orch dies and the other is promoted, a new orch spins up and hydrates, and everyone else dies."

R0.94 - note: BOT WORDS: your words of 22:40 start this hand-over 'when the observer is spun up'; your later words give the observer a schedule of its own (L32) and hand off after the judge's yes (L25). The prose line L27 says 'at the end of a turn', which is the seat's wording of that; say so if it is wrong.

R4.5 **R4.5** The promoted orch's turn: it spins up the next orch first, then the builder with the next block, then the judge, the audit and so on.

R0.95 - pin: L19 "The next orch spins up the next orch first. Then it spins up the next builder and hands him the next block, then spins up the next judge, the audit, and so on."

R0.96 - pin: L20 "The promoted orch starts the next turn based on the outcome of the last."

R4.6 **R4.6** The observer's hand-over: when it has watched a full section or 100k tokens and both orchs are alive, it hands off to the idle orch and dies; the idle orch spins up another observer and hands the handoff back.

R0.97 - pin: L32 "The only thing that has a weird schedule is the observer: it watches for a full section or 100k tokens."

R0.98 - pin: L33 "The observer only dies while both orchs are alive. It hands off to the idle orch, who spins up another observer as soon as the other dies and hands the handoff back."

R4.7 **R4.7** A flag: the observer tells the judge and the audit of a problem, and they check it out.

R0.99 - pin: L31 "It tells the judge and the audit that they have a problem here, it thinks. Then they check it out."

R0.100 ## R5 Authority and access

R5.1 **R5.1** Arch is where the state and the provenance of a build are handled; no LLM worker does that.

R0.101 - pin: L8 "Arch handles state and provenance for the build. The LLMs just do the cognition."

R0.102 - note: OWNER WORDS, chat 12-19 23:36 CST, to the builder seat (from the memory note of that seat): "you are read only in the arch stack".

R0.103 - **Open question for the owner. Gap: the prose does not say what each role may read and write in Arch. Arch today has a level for a builder, a judge and an audit; it has none for an orch or an observer. Checked: L8, L25. Options: (a) an orch and an observer read only, and only the judge and audit write; (b) you say what each may write. Blocked: the sign-in of each role.**

R5.2 **R5.2** The verdict written on a yes is the judge's own.

R0.104 - pin: L24 "The judge judges after the push, live: does it do its expected output, is it wired and working live?"

R0.105 - pin: L25 "write its verdict and provenance if any"

R0.106 - note: BOT WORDS: reads 'its' in L25 as the judge's.

R5.3 **R5.3** The builders reach a user's git only with the creds that user set up.

R0.107 - pin: L36 "A user can set up their creds so that the builders can get there to commit, push, roll back files and so on."

R0.108 - pin: L35 "Keel has a direct link to git: not my GitHub, but the user's GitHub, git or GitLab."

R5.4 **R5.4** Adding a handler is open to a user.

R0.109 - pin: L38 "a user can add agentic handlers they want to have"

R0.110 ## R6 Data that must exist

R6.1 **R6.1** A handler for each role.

R0.111 - pin: L5 "The handlers are for the audit, the judge, the builder and the rest, for Arch."

R0.112 - pin: L16 "The orch is the handler that spins up the correct headless judge, builder, audit and the rest."

R6.2 **R6.2** A hydration block for the stack, for each worker spun up.

R0.113 - pin: L18 "The orch's job is spinning up a headless, handing it its handler, and pointing it to its hydration block for the stack."

R0.114 - **Open question for the owner. Gap: the prose does not say who makes a worker's hydration block. Checked: L8, L18. Options: (a) it is what the Arch stack already holds for the block in hand, read from Arch; (b) the orch composes it. Blocked: where a worker is pointed.**

R6.3 **R6.3** The outcome of the last turn.

R0.115 - pin: L20 "The promoted orch starts the next turn based on the outcome of the last."

R6.4 **R6.4** The pin in Arch.

R0.116 - pin: L25 "the pin in the Arch"

R0.117 - pin: L26 "My builds use atomic pins, so a pushed build that fails live testing can just move the pin back and run the block again."

R6.5 **R6.5** The judge's verdict, and provenance if any.

R0.118 - pin: L25 "If yes: push the pin in the Arch and hand off to the other orch, write its verdict and provenance if any, and die."

R6.6 **R6.6** The observer's handoff.

R0.119 - pin: L33 "The observer only dies while both orchs are alive. It hands off to the idle orch, who spins up another observer as soon as the other dies and hands the handoff back."

R6.7 **R6.7** The user's creds for their git.

R0.120 - pin: L36 "A user can set up their creds so that the builders can get there to commit, push, roll back files and so on."

R6.8 **R6.8** The measure of what the observer has watched: the section and the tokens.

R0.121 - pin: L32 "The only thing that has a weird schedule is the observer: it watches for a full section or 100k tokens."

R0.122 ## R7 Gates, CI and oversight

R7.1 **R7.1** Nothing is pushed before the audit has audited it.

R0.123 - pin: L23 "The audit audits before the push, just to make sure it will pass the git."

R7.2 **R7.2** The pin is pushed in Arch only after the judge has judged the block live and said yes.

R0.124 - pin: L24 "The judge judges after the push, live: does it do its expected output, is it wired and working live?"

R0.125 - pin: L25 "If yes: push the pin in the Arch and hand off to the other orch, write its verdict and provenance if any, and die."

R7.3 **R7.3** A build that fails live testing does not keep its pin.

R0.126 - pin: L26 "My builds use atomic pins, so a pushed build that fails live testing can just move the pin back and run the block again."

R7.4 **R7.4** The observer is the oversight over the judge and the audit: it says what they did not catch.

R0.127 - pin: L30 "It watches the processes and says something when it sees something wrong that something didn't catch: a workaround, a passed turn that was wrong, anything that is cheated, not wired, or not observed live."

R0.128 - pin: L31 "It tells the judge and the audit that they have a problem here, it thinks. Then they check it out."

R0.129 - **Open question for the owner. Gap: the prose does not say how Keel itself is proven before it carries a real build, or whether it may be tried with a stand-in worker that costs no tokens. Checked: L6, L24. Options: (a) a small trial stack, live workers only; (b) stand-ins allowed for the hand-over, live workers for the rest. Blocked: the gates for building Keel itself.**

R0.130 ## R8 Operating rules

R8.1 **R8.1** Keel is hydration and blink done by LLM handlers.

R0.131 - pin: L7 "Keel is basically hydration and blink, just all LLM handlers."

R0.132 - **Open question for the owner. Gap: L7 says 'just all LLM handlers' and L12 says sys or daemons were used; the prose does not say what a program may do in Keel. Checked: L7, L12, L16. Options: (a) a program may only start a worker, hand it its handler and end it, and decides nothing; (b) no program at all, the orch starts workers with its own tooling. Blocked: the worker runner.**

R8.2 **R8.2** Workers never accumulate tokens as a group, as an IDE worker does.

R0.133 - pin: L11 "Basically we are spinning off workers. What we want is one-turn workers: a worker ends, and it does not accumulate tokens as a group, as an IDE worker does."

R8.3 **R8.3** The builder never builds an agent on a whim.

R0.134 - pin: L39 "The builder does not just build agents on a whim"

R8.4 **R8.4** The Nexus orch is the one part that never worked that great; Keel's orch is expected to be more of a fight than the whole rest of the build.

R0.135 - pin: L41 "The Nexus has an orch too, and it is the one part that just never worked that great. You will fight with that more than the whole rest of the build."

R0.136 - **Open question for the owner. Gap: the prose does not say what went wrong with the Nexus orch, so the outline cannot say what Keel's orch must not repeat. Checked: L41. Options: (a) you say what failed; (b) the seat reads the Nexus orch and reports what it finds, for your ruling. Blocked: nothing; the blueprint designs Keel's orch fresh.**
