# Keel · Outline

R1.1 Keel is a build stack for Arch: it has the handlers, the two orchs and the observer.  ← L74 L76 L77 L78 L8 L8 L8
→ B1.1 B3.6

R1.2 In a Keel build, Arch handles the state and the provenance, and the LLMs do only the cognition.  ← L81 L8
→ B1.3 B2.10 B3.5 B4.3 B9.3

R1.3 Keel could be a separate product.  ← L76 L8
→ B1.10

R1.4 Keel is to send its first build out once the owner's hand-done audit handlers are done with Pulse.  ← L79 L8
→ B2.4 B10.6

R2.1 The worker: a one-turn, headless instance of its own, not tied to an IDE.  ← L83 L84 L85 L10 L10 L10 L10 L10 L10
Context · BOT WORDS: the order of this section is the seat's build order, each piece needing only the pieces above it. The prose gives no build order.
→ B1.1 B1.2 B1.8 B3.5 B7.7

R2.2 The handlers: for the audit, the judge, the builder and the rest; the orch is itself a handler.  ← L78 L89 L80 L8 L8 L8
→ B1.2 B3.4 B7.7

R2.3 The hydration block: what a worker is pointed to, for the stack.  ← L91 L8
→ B2.10 B4.6 B7.7

R2.4 The link to the user's git.  ← L108 L10
→ B1.1 B2.7 B7.7

R2.5 The builder.  ← L89 L95 L8 L10
→ B3.1 B7.7

R2.6 The audit.  ← L89 L96 L8 L10
→ B3.1 B7.7

R2.7 The judge.  ← L89 L97 L8 L10 L10
→ B3.1 B7.7

R2.8 The atomic pin.  ← L99 L98 L10 L10
→ B2.8 B7.7

R2.9 The two orchs: one doing its job, one hydrated and waiting.  ← L88 L90 L8 L8 L8 L8
→ B1.1 B3.1 B7.7

R2.10 The observer, which is more like a watchdog.  ← L77 L102 L8 L10
→ B1.1 B3.1 B7.7

R2.11 The building of more handlers.  ← L111 L10
→ B2.9 B3.5 B7.7

R3.1 A worker ends after its one turn.  ← L84 L10 L10
→ B1.3 B1.8 B2.1 B6.4 B9.3 B10.5

R3.2 A worker is headless and is able to use tooling to build with.  ← L85 L10 L10 L10
→ B1.6 B2.1 B10.5

R3.3 The tool a worker runs on is not fixed: claude -p may be the wrong tool, sys or daemons were used before, and daemons were needed for a worker to use tooling while headless.  ← L85 L83 L10 L10 L10 L10
Context · BOT WORDS, seat 1's findings of 12-19, not tested by this seat: the installed claude has headless permission flags (--permission-mode, --allowedTools, --disallowedTools); a search of the systemd units on the hub, hp and hp2 found none that starts claude -p, so where the earlier daemon setup lived is not known.
→ B1.6

R3.4 A worker does not do a full blink.  ← L86 L10
→ B2.11

R3.5 An orch spins up the correct headless worker for each role, hands it its handler, and points it to its hydration block for the stack.  ← L89 L91 L8 L8
→ B1.2 B2.1 B2.2 B2.11 B5.1 B6.3 B7.1

R3.6 Two orchs are always alive inside the build stack.  ← L88 L8
→ B1.7 B6.1

R3.7 One orch does its job while the other, hydrated, waits a turn for its turn to do the same thing.  ← L90 L8 L8 L8
→ B3.2 B6.1 B7.5

R3.8 An orch taking its turn spins up the next orch first, then the next builder, to whom it hands the next block, then the next judge, the audit and so on.  ← L92 L10
→ B2.2 B6.3 B8.3

R3.9 The promoted orch starts the next turn based on the outcome of the last.  ← L93 L8
→ B2.2 B3.3 B4.1 B6.2 B7.4

R3.10 The builder builds the block it was handed and commits to git.  ← L95 L92 L10 L10
→ B2.3 B3.3 B6.4

R3.11 The builders reach the user's git with the creds the user set up, to commit, push, roll back files and so on.  ← L109 L10
→ B2.3 B2.7 B5.3 B6.6

R3.12 The audit audits before the push, to make sure the work will pass the git.  ← L96 L10
→ B2.4 B6.5

R3.13 The judge judges after the push, live: whether the block does its expected output, and whether it is wired and working live.  ← L97 L10 L10
→ B2.5 B5.4 B6.7

R3.14 On the judge's yes the pin is pushed in Arch, and the verdict and any provenance are written.  ← L98 L10
→ B2.5 B2.8 B4.2 B5.5

R3.15 A pushed build that fails live testing has its pin moved back and its block run again.  ← L99 L10
→ B2.8 B4.2 B5.5 B9.1 B10.5

R3.16 The observer watches the processes.  ← L103 L10
→ B2.6 B6.12

R3.17 The observer says something when it sees something wrong that was not caught: a workaround, a passed turn that was wrong, anything cheated, not wired, or not observed live.  ← L103 L10
→ B2.6 B4.5 B6.13

R3.18 The observer tells the judge and the audit that they have a problem, and they check it out.  ← L104 L10 L10
→ B4.4 B4.5 B5.8 B6.13 B9.4

R3.19 The observer watches for a full section or 100k tokens.  ← L105 L10
→ B2.6 B3.3 B6.12

R3.20 The observer dies only while both orchs are alive.  ← L106 L10
→ B6.14 B7.6

R3.21 The observer hands off to the idle orch, which spins up another observer as soon as the old one dies and hands the handoff back.  ← L106 L10
→ B2.6 B3.2 B5.7

R3.22 The link goes to the user's own GitHub, git or GitLab, and not to the owner's GitHub.  ← L108 L10
→ B1.5 B2.7 B8.4

R3.23 A user sets up their own creds for their git.  ← L109 L10
→ B2.7

R3.24 Keel can build more handlers for larger agentic processes.  ← L111 L10
→ B2.9

R3.25 A user can add agentic handlers they want to have.  ← L111 L10
→ B2.9 B8.6

R3.26 A user who wants an agentic worker has his worker build it, or makes an Arch stack to build it.  ← L112 L10
→ B2.9 B8.5

R4.1 A turn: the builder builds the block and commits; the audit audits; the push; the judge judges live.  ← L95 L96 L97 L10 L10 L10 L10
Context · BOT WORDS: your words of 22:40 list 'a builder, then an judge, audit'; your later words put the audit before the push and the judge after it. This line follows the later words.
→ B6.6 B7.2 B8.3

R4.2 The judge says yes: the pin is pushed in Arch, the turn is handed off to the other orch, the verdict and any provenance are written, and the one that did so dies.  ← L98 L10
→ B4.1 B5.6 B6.8

R4.3 The build fails live testing: the pin is moved back and the block is run again.  ← L99 L10
→ B4.1 B6.9 B9.1

R4.4 The hand-over between orchs: the live orch dies, the other is promoted, a new orch spins up and hydrates, and everyone else dies.  ← L100 L8
Context · BOT WORDS: your words of 22:40 start this hand-over 'when the observer is spun up'; your later words give the observer a schedule of its own (L32) and hand off after the judge's yes (L25). The prose line L27 says 'at the end of a turn', which is the seat's wording of that; say so if it is wrong.
→ B3.2 B5.6 B6.10 B6.11 B7.5 B10.5

R4.5 The promoted orch's turn: it spins up the next orch first, then the builder with the next block, then the judge, the audit and so on.  ← L92 L93 L10 L8
→ B6.10

R4.6 The observer's hand-over: when it has watched a full section or 100k tokens and both orchs are alive, it hands off to the idle orch and dies; the idle orch spins up another observer and hands the handoff back.  ← L105 L106 L10 L10
→ B5.7 B6.14

R4.7 A flag: the observer tells the judge and the audit of a problem, and they check it out.  ← L104 L10 L10
→ B5.8 B6.13

R5.1 Arch is where the state and the provenance of a build are handled; no LLM worker does that.  ← L81 L8
Context · OWNER WORDS, chat 12-19 23:36 CST, to the builder seat (from the memory note of that seat): "you are read only in the arch stack".
→ B1.3 B1.4 B5.2 B8.1 B9.3

R5.2 The verdict written on a yes is the judge's own.  ← L97 L98 L10 L10 L10
Context · BOT WORDS: reads 'its' in L25 as the judge's.
→ B5.2 B8.2

R5.3 The builders reach a user's git only with the creds that user set up.  ← L109 L108 L10 L10
→ B1.5 B4.7 B8.4

R5.4 Adding a handler is open to a user.  ← L111 L10
→ B8.6

R6.1 A handler for each role.  ← L78 L89 L8 L8
→ B3.4 B3.5 B4.8 B7.1

R6.2 A hydration block for the stack, for each worker spun up.  ← L91 L8
→ B2.10 B4.6

R6.3 The outcome of the last turn.  ← L93 L8
→ B4.1

R6.4 The pin in Arch.  ← L98 L99 L10 L10
→ B4.2

R6.5 The judge's verdict, and provenance if any.  ← L98 L10
→ B4.3

R6.6 The observer's handoff.  ← L106 L10
→ B1.3 B4.4

R6.7 The user's creds for their git.  ← L109 L10
→ B4.7

R6.8 The measure of what the observer has watched: the section and the tokens.  ← L105 L10
→ B4.4

R7.1 Nothing is pushed before the audit has audited it.  ← L96 L10
→ B6.5 B7.2 B8.3 B9.2 B10.1

R7.2 The pin is pushed in Arch only after the judge has judged the block live and said yes.  ← L97 L98 L10 L10 L10
→ B6.8 B7.3 B10.2 B10.3

R7.3 A build that fails live testing does not keep its pin.  ← L99 L10
→ B6.9 B10.3

R7.4 The observer is the oversight over the judge and the audit: it says what they did not catch.  ← L103 L104 L10 L10 L10
→ B10.4 B10.5

R8.1 Keel is hydration and blink done by LLM handlers.  ← L80 L8
→ B1.2

R8.2 Workers never accumulate tokens as a group, as an IDE worker does.  ← L84 L10 L10
→ B1.8

R8.3 The builder never builds an agent on a whim.  ← L112 L10
→ B2.3 B8.5

R8.4 The Nexus orch is the one part that never worked that great; Keel's orch is expected to be more of a fight than the whole rest of the build.  ← L114 L10
→ B1.9

R8.5 Bot words are not trusted until they are pinned to the owner's prose.  ← L115
Context · BOT WORDS: how the seat applies this to the stack itself: every outline line is pinned to the owner's own words as he said them (the passages of L8 and L10), and not only to the seat's wording of them. A line whose note starts BOT WORDS holds something his prose does not say, and by this rule it is not trusted until he says it.
→ B8.7
