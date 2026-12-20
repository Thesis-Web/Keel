# Keel · Prose

L74 # L1 Keel
→ R1.1

L75 ## L2 What Keel is

L76 L3 Keel is a build stack, and it could be a separate product.
→ R1.1 R1.3

L77 L4 Keel has the handlers, the two orchs and the observer.
→ R1.1 R2.10

L78 L5 The handlers are for the audit, the judge, the builder and the rest, for Arch.
→ R1.1 R2.2 R6.1

L79 L6 When my hand-done audit handlers are done with Pulse, we can send the first build out.
→ R1.4

L80 L7 Keel is basically hydration and blink, just all LLM handlers.
→ R2.2 R8.1

L81 L8 Arch handles state and provenance for the build. The LLMs just do the cognition.
→ R1.2 R5.1

L82 ## L9 The workers

L83 L10 Each claude -p is its own instance, not tied to an IDE.
→ R2.1 R3.3

L84 L11 Basically we are spinning off workers. What we want is one-turn workers: a worker ends, and it does not accumulate tokens as a group, as an IDE worker does.
→ R2.1 R3.1 R8.2

L85 L12 Maybe claude -p is the wrong tool. We used sys to do it before, or maybe daemons. If I remember correctly, we had to use daemons to get the workers to be able to use tooling to build with but still be headless.
→ R2.1 R3.2 R3.3

L86 L13 The workers will not be doing a full blink.
→ R3.4

L87 ## L14 The two orchs

L88 L15 There are always two claude -p alive inside the build stack.
→ R2.9 R3.6

L89 L16 The orch is the handler that spins up the correct headless judge, builder, audit and the rest.
→ R2.2 R2.5 R2.6 R2.7 R3.5 R6.1

L90 L17 Why two: one is doing its job, and the other is hydrated, waiting a turn for its turn to do the same thing.
→ R2.9 R3.7

L91 L18 The orch's job is spinning up a headless, handing it its handler, and pointing it to its hydration block for the stack.
→ R2.3 R3.5 R6.2

L92 L19 The next orch spins up the next orch first. Then it spins up the next builder and hands him the next block, then spins up the next judge, the audit, and so on.
→ R3.8 R3.10 R4.5

L93 L20 The promoted orch starts the next turn based on the outcome of the last.
→ R3.9 R4.5 R6.3

L94 ## L21 The turn

L95 L22 The builder builds and commits to git.
→ R2.5 R3.10 R4.1

L96 L23 The audit audits before the push, just to make sure it will pass the git.
→ R2.6 R3.12 R4.1 R7.1

L97 L24 The judge judges after the push, live: does it do its expected output, is it wired and working live?
→ R2.7 R3.13 R4.1 R5.2 R7.2

L98 L25 If yes: push the pin in the Arch and hand off to the other orch, write its verdict and provenance if any, and die.
→ R2.8 R3.14 R4.2 R5.2 R6.4 R6.5 R7.2

L99 L26 My builds use atomic pins, so a pushed build that fails live testing can just move the pin back and run the block again.
→ R2.8 R3.15 R4.3 R6.4 R7.3

L100 L27 At the end of a turn the live orch dies and the other is promoted, a new orch spins up and hydrates, and everyone else dies.
→ R4.4

L101 ## L28 The observer

L102 L29 It is called the observer, but it is more like a watchdog.
→ R2.10

L103 L30 It watches the processes and says something when it sees something wrong that something didn't catch: a workaround, a passed turn that was wrong, anything that is cheated, not wired, or not observed live.
→ R3.16 R3.17 R7.4

L104 L31 It tells the judge and the audit that they have a problem here, it thinks. Then they check it out.
→ R3.18 R4.7 R7.4

L105 L32 The only thing that has a weird schedule is the observer: it watches for a full section or 100k tokens.
→ R3.19 R4.6 R6.8

L106 L33 The observer only dies while both orchs are alive. It hands off to the idle orch, who spins up another observer as soon as the other dies and hands the handoff back.
→ R3.20 R3.21 R4.6 R6.6

L107 ## L34 The user's git

L108 L35 Keel has a direct link to git: not my GitHub, but the user's GitHub, git or GitLab.
→ R2.4 R3.22 R5.3

L109 L36 A user can set up their creds so that the builders can get there to commit, push, roll back files and so on.
→ R3.11 R3.23 R5.3 R6.7

L110 ## L37 More handlers

L111 L38 Keel has the ability to build more handlers for larger agentic processes, and a user can add agentic handlers they want to have.
→ R2.11 R3.24 R3.25 R5.4

L112 L39 The builder does not just build agents on a whim. If a user wants his builder to build an agentic worker, he can use his worker to build it, or he can make an Arch stack to build the agentic worker.
→ R3.26 R8.3

L113 ## L40 What exists today

L114 L41 The Nexus has an orch too, and it is the one part that just never worked that great. You will fight with that more than the whole rest of the build.
→ R8.4

L115 Bot words are not trusted word until they are pinned to owners prose.
→ R8.5
