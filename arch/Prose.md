# Keel · Prose

L74 # L1 Keel

L75 ## L2 What Keel is

L76 L3 Keel is a build stack, and it could be a separate product.

L77 L4 Keel has the handlers, the two orchs and the observer.

L78 L5 The handlers are for the audit, the judge, the builder and the rest, for Arch.

L79 L6 When my hand-done audit handlers are done with Pulse, we can send the first build out.

L80 L7 Keel is basically hydration and blink, just all LLM handlers.

L81 L8 Arch handles state and provenance for the build. The LLMs just do the cognition.

L82 ## L9 The workers

L83 L10 Each claude -p is its own instance, not tied to an IDE.

L84 L11 Basically we are spinning off workers. What we want is one-turn workers: a worker ends, and it does not accumulate tokens as a group, as an IDE worker does.

L85 L12 Maybe claude -p is the wrong tool. We used sys to do it before, or maybe daemons. If I remember correctly, we had to use daemons to get the workers to be able to use tooling to build with but still be headless.

L86 L13 The workers will not be doing a full blink.

L87 ## L14 The two orchs

L88 L15 There are always two claude -p alive inside the build stack.

L89 L16 The orch is the handler that spins up the correct headless judge, builder, audit and the rest.

L90 L17 Why two: one is doing its job, and the other is hydrated, waiting a turn for its turn to do the same thing.

L91 L18 The orch's job is spinning up a headless, handing it its handler, and pointing it to its hydration block for the stack.

L92 L19 The next orch spins up the next orch first. Then it spins up the next builder and hands him the next block, then spins up the next judge, the audit, and so on.

L93 L20 The promoted orch starts the next turn based on the outcome of the last.

L94 ## L21 The turn

L95 L22 The builder builds and commits to git.

L96 L23 The audit audits before the push, just to make sure it will pass the git.

L97 L24 The judge judges after the push, live: does it do its expected output, is it wired and working live?

L98 L25 If yes: push the pin in the Arch and hand off to the other orch, write its verdict and provenance if any, and die.

L99 L26 My builds use atomic pins, so a pushed build that fails live testing can just move the pin back and run the block again.

L100 L27 At the end of a turn the live orch dies and the other is promoted, a new orch spins up and hydrates, and everyone else dies.

L101 ## L28 The observer

L102 L29 It is called the observer, but it is more like a watchdog.

L103 L30 It watches the processes and says something when it sees something wrong that something didn't catch: a workaround, a passed turn that was wrong, anything that is cheated, not wired, or not observed live.

L104 L31 It tells the judge and the audit that they have a problem here, it thinks. Then they check it out.

L105 L32 The only thing that has a weird schedule is the observer: it watches for a full section or 100k tokens.

L106 L33 The observer only dies while both orchs are alive. It hands off to the idle orch, who spins up another observer as soon as the other dies and hands the handoff back.

L107 ## L34 The user's git

L108 L35 Keel has a direct link to git: not my GitHub, but the user's GitHub, git or GitLab.

L109 L36 A user can set up their creds so that the builders can get there to commit, push, roll back files and so on.

L110 ## L37 More handlers

L111 L38 Keel has the ability to build more handlers for larger agentic processes, and a user can add agentic handlers they want to have.

L112 L39 The builder does not just build agents on a whim. If a user wants his builder to build an agentic worker, he can use his worker to build it, or he can make an Arch stack to build the agentic worker.

L113 ## L40 What exists today

L114 L41 The Nexus has an orch too, and it is the one part that just never worked that great. You will fight with that more than the whole rest of the build.
